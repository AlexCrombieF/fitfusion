from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import uuid

from database.session import get_db
from database.models import Outfit, OutfitItem, ClothingItem
from core.security import get_current_user_id

router = APIRouter(prefix="/outfits", tags=["outfits"])


class OutfitCreate(BaseModel):
    name: str
    item_ids: list[str]
    tags: list[str] = []
    season: Optional[str] = None
    style: Optional[str] = None
    is_public: bool = False


class OutfitOut(BaseModel):
    id: str
    name: str
    tags: list[str]
    season: Optional[str]
    style: Optional[str]
    is_saved: bool
    is_public: bool
    likes_count: int
    item_count: int

    class Config:
        from_attributes = True


@router.get("", response_model=list[OutfitOut])
async def list_outfits(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    outfits = db.query(Outfit).filter(Outfit.user_id == user_id).order_by(Outfit.created_at.desc()).all()
    result = []
    for o in outfits:
        result.append(OutfitOut(
            id=str(o.id), name=o.name, tags=o.tags or [], season=o.season,
            style=o.style, is_saved=o.is_saved, is_public=o.is_public,
            likes_count=o.likes_count, item_count=len(o.items),
        ))
    return result


@router.post("", response_model=OutfitOut, status_code=201)
async def create_outfit(
    data: OutfitCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    # Verify items
    items = db.query(ClothingItem).filter(
        ClothingItem.id.in_(data.item_ids), ClothingItem.user_id == user_id
    ).all()

    outfit = Outfit(
        id=uuid.uuid4(), user_id=user_id, name=data.name,
        tags=data.tags, season=data.season, style=data.style,
        is_public=data.is_public,
    )
    db.add(outfit)
    db.flush()

    for order, item in enumerate(items):
        oi = OutfitItem(outfit_id=outfit.id, clothing_item_id=item.id, layer_order=order)
        db.add(oi)

    db.commit()
    db.refresh(outfit)

    return OutfitOut(
        id=str(outfit.id), name=outfit.name, tags=outfit.tags or [],
        season=outfit.season, style=outfit.style, is_saved=outfit.is_saved,
        is_public=outfit.is_public, likes_count=outfit.likes_count, item_count=len(items),
    )


@router.delete("/{outfit_id}", status_code=204)
async def delete_outfit(
    outfit_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    outfit = db.query(Outfit).filter(Outfit.id == outfit_id, Outfit.user_id == user_id).first()
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found")
    db.delete(outfit)
    db.commit()
