from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ClothingItemOut(BaseModel):
    id: str
    user_id: str
    name: str
    category: str
    subcategory: Optional[str] = None
    image_url: str
    segmented_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    colors: list[str] = []
    tags: list[str] = []
    style: Optional[str] = None
    brand: Optional[str] = None
    size: Optional[str] = None
    fit_type: Optional[str] = None
    is_favorite: bool
    ai_category: Optional[str] = None
    ai_confidence: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ClothingItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    brand: Optional[str] = None
    size: Optional[str] = None
    tags: Optional[list[str]] = None
    style: Optional[str] = None
    fit_type: Optional[str] = None
    is_favorite: Optional[bool] = None


class WardrobeListOut(BaseModel):
    items: list[ClothingItemOut]
    total: int
    categories: dict[str, int]
