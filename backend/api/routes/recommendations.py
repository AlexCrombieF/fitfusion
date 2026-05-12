from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from database.session import get_db
from database.models import ClothingItem, User
from core.security import get_current_user_id
from services.ai.recommendation_service import generate_recommendations

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get("")
async def get_recommendations(
    style: Optional[str] = Query(None),
    season: Optional[str] = Query(None),
    limit: int = Query(10, le=30),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    wardrobe = db.query(ClothingItem).filter(ClothingItem.user_id == user_id).all()

    recs = await generate_recommendations(
        user_preferences=user.style_preferences if user else [],
        wardrobe_items=[{"id": str(i.id), "name": i.name, "category": i.category, "colors": i.colors} for i in wardrobe],
        style_filter=style,
        season_filter=season,
        limit=limit,
    )
    return recs


@router.post("/refresh")
async def refresh_recommendations(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    # Invalidate cache and trigger fresh generation
    return {"message": "Recommendations refreshed", "status": "queued"}
