"""Initial FitFusion schema

Revision ID: 0001
Revises:
Create Date: 2026-05-11 00:00:00.000000
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("email", sa.String(255), unique=True, nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("hashed_password", sa.String(255), nullable=False),
        sa.Column("avatar_url", sa.String(512)),
        sa.Column("is_active", sa.Boolean, default=True),
        sa.Column("is_premium", sa.Boolean, default=False),
        sa.Column("style_preferences", postgresql.JSON, default=list),
        sa.Column("default_size", sa.String(10)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()),
    )
    op.create_index("ix_users_email", "users", ["email"])

    op.create_table(
        "clothing_items",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("category", sa.String(100), nullable=False),
        sa.Column("subcategory", sa.String(100)),
        sa.Column("image_url", sa.String(512), nullable=False),
        sa.Column("segmented_url", sa.String(512)),
        sa.Column("thumbnail_url", sa.String(512)),
        sa.Column("colors", postgresql.JSON, default=list),
        sa.Column("tags", postgresql.JSON, default=list),
        sa.Column("style", sa.String(100)),
        sa.Column("brand", sa.String(255)),
        sa.Column("size", sa.String(20)),
        sa.Column("fit_type", sa.String(50)),
        sa.Column("is_favorite", sa.Boolean, default=False),
        sa.Column("ai_category", sa.String(100)),
        sa.Column("ai_confidence", sa.Float),
        sa.Column("metadata", postgresql.JSON, default=dict),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_clothing_items_user_id", "clothing_items", ["user_id"])
    op.create_index("ix_clothing_items_category", "clothing_items", ["category"])

    op.create_table(
        "outfits",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("description", sa.Text),
        sa.Column("preview_url", sa.String(512)),
        sa.Column("tags", postgresql.JSON, default=list),
        sa.Column("season", sa.String(50)),
        sa.Column("style", sa.String(100)),
        sa.Column("is_saved", sa.Boolean, default=True),
        sa.Column("is_public", sa.Boolean, default=False),
        sa.Column("likes_count", sa.Integer, default=0),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "outfit_items",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("outfit_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("outfits.id", ondelete="CASCADE"), nullable=False),
        sa.Column("clothing_item_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("clothing_items.id", ondelete="CASCADE"), nullable=False),
        sa.Column("layer_order", sa.Integer, nullable=False, default=0),
    )

    op.create_table(
        "try_on_jobs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_photo_url", sa.String(512), nullable=False),
        sa.Column("clothing_item_ids", postgresql.JSON, default=list),
        sa.Column("fit_mode", sa.String(50), default="regular"),
        sa.Column("bg_replacement", sa.String(100)),
        sa.Column("status", sa.String(50), default="queued"),
        sa.Column("result_url", sa.String(512)),
        sa.Column("celery_task_id", sa.String(255)),
        sa.Column("error_message", sa.Text),
        sa.Column("processing_time_ms", sa.Integer),
        sa.Column("model_used", sa.String(100)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("completed_at", sa.DateTime(timezone=True)),
    )
    op.create_index("ix_try_on_jobs_status", "try_on_jobs", ["status"])

    op.create_table(
        "user_avatars",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False),
        sa.Column("source_photo_url", sa.String(512)),
        sa.Column("avatar_3d_url", sa.String(512)),
        sa.Column("body_measurements", postgresql.JSON, default=dict),
        sa.Column("skin_tone", sa.String(50)),
        sa.Column("height_cm", sa.Float),
        sa.Column("weight_kg", sa.Float),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "recommendations",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("outfit_item_ids", postgresql.JSON, default=list),
        sa.Column("match_score", sa.Float),
        sa.Column("reason", sa.Text),
        sa.Column("style", sa.String(100)),
        sa.Column("season", sa.String(50)),
        sa.Column("is_liked", sa.Boolean, default=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )


def downgrade() -> None:
    op.drop_table("recommendations")
    op.drop_table("user_avatars")
    op.drop_table("try_on_jobs")
    op.drop_table("outfit_items")
    op.drop_table("outfits")
    op.drop_table("clothing_items")
    op.drop_table("users")
