from datetime import datetime, timezone
from typing import Optional
import uuid

from sqlalchemy import (
    Column, String, Boolean, DateTime, ForeignKey,
    Integer, Float, Text, JSON, Enum as SAEnum,
)
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import DeclarativeBase, relationship


def now_utc():
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    avatar_url = Column(String(512))
    is_active = Column(Boolean, default=True)
    is_premium = Column(Boolean, default=False)
    style_preferences = Column(JSON, default=list)
    default_size = Column(String(10))
    created_at = Column(DateTime(timezone=True), default=now_utc)
    updated_at = Column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)

    # Relationships
    clothing_items = relationship("ClothingItem", back_populates="user", cascade="all, delete-orphan")
    outfits = relationship("Outfit", back_populates="user", cascade="all, delete-orphan")
    try_on_jobs = relationship("TryOnJob", back_populates="user", cascade="all, delete-orphan")
    avatar = relationship("UserAvatar", back_populates="user", uselist=False, cascade="all, delete-orphan")


class ClothingItem(Base):
    __tablename__ = "clothing_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    category = Column(String(100), nullable=False, index=True)
    subcategory = Column(String(100))
    image_url = Column(String(512), nullable=False)
    segmented_url = Column(String(512))  # PNG with transparent background
    thumbnail_url = Column(String(512))
    colors = Column(JSON, default=list)  # hex colour palette extracted by AI
    tags = Column(JSON, default=list)
    style = Column(String(100))
    brand = Column(String(255))
    size = Column(String(20))
    fit_type = Column(String(50))  # slim, regular, oversized
    is_favorite = Column(Boolean, default=False)
    ai_category = Column(String(100))   # AI-classified category
    ai_confidence = Column(Float)
    metadata = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=now_utc)
    updated_at = Column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)

    user = relationship("User", back_populates="clothing_items")
    outfit_items = relationship("OutfitItem", back_populates="clothing_item")


class Outfit(Base):
    __tablename__ = "outfits"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    preview_url = Column(String(512))
    tags = Column(JSON, default=list)
    season = Column(String(50))
    style = Column(String(100))
    is_saved = Column(Boolean, default=True)
    is_public = Column(Boolean, default=False)
    likes_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), default=now_utc)
    updated_at = Column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)

    user = relationship("User", back_populates="outfits")
    items = relationship("OutfitItem", back_populates="outfit", order_by="OutfitItem.layer_order", cascade="all, delete-orphan")


class OutfitItem(Base):
    __tablename__ = "outfit_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    outfit_id = Column(UUID(as_uuid=True), ForeignKey("outfits.id", ondelete="CASCADE"), nullable=False)
    clothing_item_id = Column(UUID(as_uuid=True), ForeignKey("clothing_items.id", ondelete="CASCADE"), nullable=False)
    layer_order = Column(Integer, nullable=False, default=0)

    outfit = relationship("Outfit", back_populates="items")
    clothing_item = relationship("ClothingItem", back_populates="outfit_items")


class TryOnJob(Base):
    __tablename__ = "try_on_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    user_photo_url = Column(String(512), nullable=False)
    clothing_item_ids = Column(JSON, default=list)
    fit_mode = Column(String(50), default="regular")
    bg_replacement = Column(String(100))
    status = Column(String(50), default="queued", index=True)
    result_url = Column(String(512))
    celery_task_id = Column(String(255))
    error_message = Column(Text)
    processing_time_ms = Column(Integer)
    model_used = Column(String(100))
    created_at = Column(DateTime(timezone=True), default=now_utc)
    completed_at = Column(DateTime(timezone=True))

    user = relationship("User", back_populates="try_on_jobs")


class UserAvatar(Base):
    __tablename__ = "user_avatars"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    source_photo_url = Column(String(512))
    avatar_3d_url = Column(String(512))
    body_measurements = Column(JSON, default=dict)  # DensePose keypoints
    skin_tone = Column(String(50))
    height_cm = Column(Float)
    weight_kg = Column(Float)
    created_at = Column(DateTime(timezone=True), default=now_utc)
    updated_at = Column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)

    user = relationship("User", back_populates="avatar")


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    outfit_item_ids = Column(JSON, default=list)
    match_score = Column(Float)
    reason = Column(Text)
    style = Column(String(100))
    season = Column(String(50))
    is_liked = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=now_utc)
