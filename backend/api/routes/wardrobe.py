from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from sqlalchemy.orm import Session
from typing import Optional
import uuid

from database.session import get_db
from database.models import ClothingItem
from schemas.wardrobe import ClothingItemOut, ClothingItemUpdate, WardrobeListOut
from core.security import get_current_user_id
from services.storage_service import upload_image
from services.ai.segmentation_service import segment_clothing, classify_clothing

router = APIRouter(prefix="/wardrobe", tags=["wardrobe"])


@router.get("", response_model=WardrobeListOut)
async def list_wardrobe(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    tags: Optional[str] = Query(None),
    favorite: Optional[bool] = Query(None),
    limit: int = Query(50, le=200),
    offset: int = Query(0),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    q = db.query(ClothingItem).filter(ClothingItem.user_id == user_id)

    if category:
        q = q.filter(ClothingItem.category == category)
    if search:
        q = q.filter(
            ClothingItem.name.ilike(f"%{search}%")
            | ClothingItem.brand.ilike(f"%{search}%")
        )
    if favorite is not None:
        q = q.filter(ClothingItem.is_favorite == favorite)

    total = q.count()
    items = q.order_by(ClothingItem.created_at.desc()).offset(offset).limit(limit).all()

    # Category counts
    all_items = db.query(ClothingItem).filter(ClothingItem.user_id == user_id).all()
    categories: dict[str, int] = {}
    for item in all_items:
        categories[item.category] = categories.get(item.category, 0) + 1

    return WardrobeListOut(
        items=[ClothingItemOut.model_validate(i) for i in items],
        total=total,
        categories=categories,
    )


@router.post("/upload", response_model=ClothingItemOut, status_code=201)
async def upload_clothing(
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=422, detail="File must be an image")
    if file.size and file.size > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image too large (max 20 MB)")

    contents = await file.read()

    # Upload original to cloud storage
    image_url = await upload_image(contents, folder=f"wardrobe/{user_id}")

    # AI segmentation & classification (async via Celery in production)
    try:
        segmented_url = await segment_clothing(contents)
        ai_result = await classify_clothing(contents)
        category = ai_result.get("category", "Tops")
        ai_confidence = ai_result.get("confidence", 0.0)
        colors = ai_result.get("colors", [])
    except Exception:
        segmented_url = None
        category = "Tops"
        ai_confidence = None
        colors = []

    item = ClothingItem(
        id=uuid.uuid4(),
        user_id=user_id,
        name=file.filename.rsplit(".", 1)[0].replace("_", " ").title(),
        category=category,
        image_url=image_url,
        segmented_url=segmented_url,
        colors=colors,
        tags=[],
        ai_category=category,
        ai_confidence=ai_confidence,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return ClothingItemOut.model_validate(item)


@router.get("/{item_id}", response_model=ClothingItemOut)
async def get_item(
    item_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    item = db.query(ClothingItem).filter(
        ClothingItem.id == item_id, ClothingItem.user_id == user_id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return ClothingItemOut.model_validate(item)


@router.patch("/{item_id}", response_model=ClothingItemOut)
async def update_item(
    item_id: str,
    data: ClothingItemUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    item = db.query(ClothingItem).filter(
        ClothingItem.id == item_id, ClothingItem.user_id == user_id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    return ClothingItemOut.model_validate(item)


@router.delete("/{item_id}", status_code=204)
async def delete_item(
    item_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    item = db.query(ClothingItem).filter(
        ClothingItem.id == item_id, ClothingItem.user_id == user_id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()


@router.post("/{item_id}/favorite", response_model=ClothingItemOut)
async def toggle_favorite(
    item_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    item = db.query(ClothingItem).filter(
        ClothingItem.id == item_id, ClothingItem.user_id == user_id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    item.is_favorite = not item.is_favorite
    db.commit()
    db.refresh(item)
    return ClothingItemOut.model_validate(item)
