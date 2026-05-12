from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "FitFusion API"
    version: str = "1.0.0"
    debug: bool = False

    # Database
    database_url: str = "postgresql://postgres:password@localhost:5432/fitfusion"

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # Auth
    secret_key: str = "CHANGE_ME_IN_PRODUCTION_USE_STRONG_RANDOM_KEY"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    # Storage (Cloudinary)
    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""

    # AWS S3 (alternative)
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_region: str = "us-east-1"
    s3_bucket: str = "fitfusion-assets"

    # AI Model paths
    sam_checkpoint: str = "models/sam_vit_h.pth"
    tryon_model_path: str = "models/idm_vton"
    controlnet_path: str = "lllyasviel/ControlNet"

    # Celery
    celery_broker_url: str = "redis://localhost:6379/1"
    celery_result_backend: str = "redis://localhost:6379/2"

    # CORS
    allowed_origins: list[str] = [
        "http://localhost:3000",
        "http://localhost:8081",
        "https://fitfusion.app",
    ]

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
