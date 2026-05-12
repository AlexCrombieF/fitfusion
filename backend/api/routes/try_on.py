from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
import uuid
from datetime import datetime, timezone

from database.session import get_db
from database.models import TryOnJob, ClothingItem
from schemas.try_on import TryOnJobOut, TryOnStatusOut
from core.security import get_current_user_id
from services.storage_service import upload_image
from workers.celery_app import run_try_on_task

router = APIRouter(prefix="/try-on", tags=["try-on"])


@router.post("/submit", response_model=TryOnJobOut, status_code=202)
async def submit_try_on(
    user_photo: UploadFile = File(...),
    clothing_ids: str = Form(...),          # comma-separated UUIDs
    fit_mode: str = Form("regular"),
    bg_replacement: Optional[str] = Form(None),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    if not user_photo.content_type.startswith("image/"):
        raise HTTPException(status_code=422, detail="User photo must be an image")

    item_ids = [i.strip() for i in clothing_ids.split(",") if i.strip()]
    if not item_ids:
        raise HTTPException(status_code=422, detail="At least one clothing item required")

    # Verify items belong to user
    items = db.query(ClothingItem).filter(
        ClothingItem.id.in_(item_ids),
        ClothingItem.user_id == user_id,
    ).all()
    if len(items) != len(item_ids):
        raise HTTPException(status_code=404, detail="One or more clothing items not found")

    photo_contents = await user_photo.read()
    photo_url = await upload_image(photo_contents, folder=f"try-on-inputs/{user_id}")

    job = TryOnJob(
        id=uuid.uuid4(),
        user_id=user_id,
        user_photo_url=photo_url,
        clothing_item_ids=item_ids,
        fit_mode=fit_mode,
        bg_replacement=bg_replacement,
        status="queued",
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    # Enqueue Celery task
    task = run_try_on_task.delay(
        job_id=str(job.id),
        user_photo_url=photo_url,
        clothing_item_ids=item_ids,
        segmented_urls=[i.segmented_url or i.image_url for i in items],
        fit_mode=fit_mode,
        bg_replacement=bg_replacement,
    )
    job.celery_task_id = task.id
    db.commit()

    return TryOnJobOut.model_validate(job)


@router.get("/status/{job_id}", response_model=TryOnStatusOut)
async def job_status(
    job_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    job = db.query(TryOnJob).filter(TryOnJob.id == job_id, TryOnJob.user_id == user_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    progress_map = {"queued": 0, "processing": 50, "completed": 100, "failed": 0}

    return TryOnStatusOut(
        job_id=str(job.id),
        status=job.status,
        progress=progress_map.get(job.status, 0),
        result_url=job.result_url,
        eta_seconds=30 if job.status == "queued" else None,
        error=job.error_message,
    )


@router.get("/history", response_model=list[TryOnJobOut])
async def try_on_history(
    limit: int = 20,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    jobs = (
        db.query(TryOnJob)
        .filter(TryOnJob.user_id == user_id, TryOnJob.status == "completed")
        .order_by(TryOnJob.created_at.desc())
        .limit(limit)
        .all()
    )
    return [TryOnJobOut.model_validate(j) for j in jobs]
