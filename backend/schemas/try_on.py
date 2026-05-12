from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TryOnRequest(BaseModel):
    clothing_item_ids: list[str]
    fit_mode: str = "regular"
    bg_replacement: Optional[str] = None


class TryOnJobOut(BaseModel):
    id: str
    status: str
    result_url: Optional[str] = None
    error_message: Optional[str] = None
    processing_time_ms: Optional[int] = None
    model_used: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TryOnStatusOut(BaseModel):
    job_id: str
    status: str
    progress: int = 0
    result_url: Optional[str] = None
    eta_seconds: Optional[int] = None
    error: Optional[str] = None
