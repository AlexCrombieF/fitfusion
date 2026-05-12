"""
Cloud storage service — Cloudinary primary, S3 fallback.
"""

import io
import uuid
import logging
from typing import Optional

logger = logging.getLogger(__name__)

_cloudinary_configured = False


def _setup_cloudinary():
    global _cloudinary_configured
    if _cloudinary_configured:
        return
    try:
        import cloudinary
        from core.config import settings
        cloudinary.config(
            cloud_name=settings.cloudinary_cloud_name,
            api_key=settings.cloudinary_api_key,
            api_secret=settings.cloudinary_api_secret,
            secure=True,
        )
        _cloudinary_configured = bool(settings.cloudinary_cloud_name)
    except Exception as e:
        logger.warning(f"Cloudinary setup failed: {e}")


async def upload_image(image_bytes: bytes, folder: str = "uploads", format: str = "auto") -> str:
    """Upload image bytes and return public URL."""
    import asyncio
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, upload_image_sync, image_bytes, folder, format)


def upload_image_sync(image_bytes: bytes, folder: str = "uploads", format: str = "auto") -> str:
    """Synchronous image upload."""
    _setup_cloudinary()

    if _cloudinary_configured:
        return _cloudinary_upload(image_bytes, folder, format)
    else:
        return _local_fallback(image_bytes, folder, format)


def _cloudinary_upload(image_bytes: bytes, folder: str, format: str) -> str:
    import cloudinary.uploader
    result = cloudinary.uploader.upload(
        image_bytes,
        folder=f"fitfusion/{folder}",
        resource_type="image",
        format=format if format != "auto" else None,
        quality="auto:best",
        transformation=[
            {"width": 2048, "height": 2048, "crop": "limit"},
            {"quality": "auto"},
            {"fetch_format": "auto"},
        ],
    )
    return result["secure_url"]


def _s3_upload(image_bytes: bytes, folder: str, format: str) -> str:
    import boto3
    from core.config import settings

    s3 = boto3.client(
        "s3",
        region_name=settings.aws_region,
        aws_access_key_id=settings.aws_access_key_id,
        aws_secret_access_key=settings.aws_secret_access_key,
    )
    ext = "png" if format == "png" else "jpg"
    key = f"{folder}/{uuid.uuid4()}.{ext}"
    s3.put_object(
        Bucket=settings.s3_bucket,
        Key=key,
        Body=image_bytes,
        ContentType=f"image/{ext}",
        ACL="public-read",
    )
    return f"https://{settings.s3_bucket}.s3.{settings.aws_region}.amazonaws.com/{key}"


def _local_fallback(image_bytes: bytes, folder: str, format: str) -> str:
    """Dev fallback: return a data URI (not suitable for production)."""
    import base64
    mime = "image/png" if format == "png" else "image/jpeg"
    b64 = base64.b64encode(image_bytes).decode()
    return f"data:{mime};base64,{b64}"


async def delete_image(public_id: str) -> bool:
    """Delete an image from Cloudinary."""
    try:
        _setup_cloudinary()
        import cloudinary.uploader
        import asyncio
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, cloudinary.uploader.destroy, public_id)
        return True
    except Exception as e:
        logger.error(f"Delete failed: {e}")
        return False
