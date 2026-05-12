"""
Celery workers for async AI processing.
Workers run on GPU instances; web process just enqueues tasks.
"""

import logging
from datetime import datetime, timezone

from celery import Celery
from core.config import settings

logger = logging.getLogger(__name__)

celery = Celery("fitfusion")
celery.conf.update(
    broker_url=settings.celery_broker_url,
    result_backend=settings.celery_result_backend,
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,  # Important for GPU tasks
    task_routes={
        "workers.celery_app.run_try_on_task": {"queue": "gpu"},
        "workers.celery_app.run_segmentation_task": {"queue": "gpu"},
        "workers.celery_app.run_recommendations_task": {"queue": "cpu"},
    },
)


@celery.task(
    bind=True,
    name="workers.celery_app.run_try_on_task",
    max_retries=2,
    soft_time_limit=180,
    time_limit=300,
)
def run_try_on_task(
    self,
    job_id: str,
    user_photo_url: str,
    clothing_item_ids: list[str],
    segmented_urls: list[str],
    fit_mode: str = "regular",
    bg_replacement: str | None = None,
):
    """GPU task: full virtual try-on pipeline."""
    import httpx
    import asyncio

    from database.session import SessionLocal
    from database.models import TryOnJob
    from services.ai.try_on_service import run_try_on
    from services.storage_service import upload_image_sync

    db = SessionLocal()
    try:
        job = db.query(TryOnJob).filter(TryOnJob.id == job_id).first()
        if not job:
            return

        job.status = "processing"
        db.commit()
        self.update_state(state="PROGRESS", meta={"progress": 10})

        start = datetime.now(timezone.utc)

        # Fetch images
        def fetch(url: str) -> bytes:
            resp = httpx.get(url, timeout=30)
            resp.raise_for_status()
            return resp.content

        user_photo_bytes = fetch(user_photo_url)
        self.update_state(state="PROGRESS", meta={"progress": 20})

        clothing_bytes = [fetch(url) for url in segmented_urls]
        self.update_state(state="PROGRESS", meta={"progress": 35})

        # Run try-on
        result_bytes = asyncio.run(
            run_try_on(user_photo_bytes, clothing_bytes, fit_mode, bg_replacement)
        )
        self.update_state(state="PROGRESS", meta={"progress": 80})

        # Upload result
        result_url = upload_image_sync(result_bytes, folder=f"try-on-results/{job.user_id}", format="png")
        self.update_state(state="PROGRESS", meta={"progress": 95})

        elapsed_ms = int((datetime.now(timezone.utc) - start).total_seconds() * 1000)
        job.status = "completed"
        job.result_url = result_url
        job.processing_time_ms = elapsed_ms
        job.completed_at = datetime.now(timezone.utc)
        job.model_used = "IDM-VTON"
        db.commit()

        logger.info(f"Try-on job {job_id} completed in {elapsed_ms}ms")
        return {"job_id": job_id, "result_url": result_url}

    except Exception as exc:
        logger.error(f"Try-on job {job_id} failed: {exc}")
        if db:
            job = db.query(TryOnJob).filter(TryOnJob.id == job_id).first()
            if job:
                job.status = "failed"
                job.error_message = str(exc)
                db.commit()
        raise self.retry(exc=exc, countdown=10)
    finally:
        db.close()


@celery.task(
    bind=True,
    name="workers.celery_app.run_segmentation_task",
    max_retries=1,
    soft_time_limit=60,
)
def run_segmentation_task(self, item_id: str, image_url: str, user_id: str):
    """GPU task: segment clothing from background, update DB record."""
    import httpx
    import asyncio

    from database.session import SessionLocal
    from database.models import ClothingItem
    from services.ai.segmentation_service import segment_clothing, classify_clothing

    db = SessionLocal()
    try:
        resp = httpx.get(image_url, timeout=30)
        image_bytes = resp.content

        segmented_url = asyncio.run(segment_clothing(image_bytes))
        ai_result = asyncio.run(classify_clothing(image_bytes))

        item = db.query(ClothingItem).filter(ClothingItem.id == item_id).first()
        if item:
            if segmented_url:
                item.segmented_url = segmented_url
            item.ai_category = ai_result.get("category", item.category)
            item.category = ai_result.get("category", item.category)
            item.ai_confidence = ai_result.get("confidence")
            item.colors = ai_result.get("colors", [])
            db.commit()
    finally:
        db.close()


@celery.task(name="workers.celery_app.run_recommendations_task")
def run_recommendations_task(user_id: str):
    """CPU task: regenerate recommendations for a user."""
    import asyncio
    from database.session import SessionLocal
    from database.models import User, ClothingItem, Recommendation
    from services.ai.recommendation_service import generate_recommendations
    import uuid

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return
        wardrobe = db.query(ClothingItem).filter(ClothingItem.user_id == user_id).all()
        wardrobe_data = [{"id": str(i.id), "name": i.name, "category": i.category, "colors": i.colors} for i in wardrobe]

        recs = asyncio.run(generate_recommendations(
            user_preferences=user.style_preferences or [],
            wardrobe_items=wardrobe_data,
            limit=12,
        ))

        # Clear old & save new
        db.query(Recommendation).filter(Recommendation.user_id == user_id).delete()
        for rec in recs:
            db.add(Recommendation(
                id=uuid.uuid4(),
                user_id=user_id,
                title=rec.get("title", "Outfit"),
                outfit_item_ids=rec.get("pieces", []),
                match_score=rec.get("match_score"),
                reason=rec.get("reason"),
                style=rec.get("style"),
                season=rec.get("season"),
            ))
        db.commit()
        logger.info(f"Generated {len(recs)} recommendations for user {user_id}")
    finally:
        db.close()
