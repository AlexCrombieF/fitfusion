"""
Clothing segmentation using Segment Anything Model (SAM).
Classifies clothing category using a fine-tuned ViT classifier.
"""

import io
import asyncio
import logging
from typing import Optional

import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)

# Lazy-load heavy models to avoid startup penalty
_sam_predictor = None
_classifier = None


def _load_sam():
    global _sam_predictor
    if _sam_predictor is not None:
        return _sam_predictor
    try:
        from segment_anything import sam_model_registry, SamPredictor
        from core.config import settings

        sam = sam_model_registry["vit_h"](checkpoint=settings.sam_checkpoint)
        sam.to("cuda" if _has_gpu() else "cpu")
        _sam_predictor = SamPredictor(sam)
        logger.info("SAM model loaded")
    except Exception as e:
        logger.warning(f"SAM not available: {e}. Using fallback segmentation.")
        _sam_predictor = None
    return _sam_predictor


def _has_gpu() -> bool:
    try:
        import torch
        return torch.cuda.is_available()
    except ImportError:
        return False


CLOTHING_LABELS = [
    "shirt", "t-shirt", "hoodie", "jacket", "coat", "blazer",
    "dress", "skirt", "pants", "jeans", "shorts",
    "sneakers", "boots", "heels", "sandals",
    "hat", "bag", "scarf", "belt", "watch",
]

CATEGORY_MAP = {
    "shirt": "Tops", "t-shirt": "Tops", "hoodie": "Tops",
    "jacket": "Outerwear", "coat": "Outerwear", "blazer": "Outerwear",
    "dress": "Dresses", "skirt": "Bottoms",
    "pants": "Bottoms", "jeans": "Bottoms", "shorts": "Bottoms",
    "sneakers": "Footwear", "boots": "Footwear", "heels": "Footwear", "sandals": "Footwear",
    "hat": "Accessories", "bag": "Accessories", "scarf": "Accessories",
    "belt": "Accessories", "watch": "Accessories",
}


async def segment_clothing(image_bytes: bytes) -> Optional[str]:
    """
    Use SAM to segment the main clothing item from background.
    Returns a Cloudinary URL of the PNG with transparent background.
    """
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, _segment_sync, image_bytes)


def _segment_sync(image_bytes: bytes) -> Optional[str]:
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img_array = np.array(image)

        predictor = _load_sam()
        if predictor is None:
            return _naive_background_removal(image_bytes)

        predictor.set_image(img_array)
        h, w = img_array.shape[:2]
        # Use center-point prompting — the clothing item is usually centred
        point = np.array([[w // 2, h // 2]])
        point_labels = np.array([1])

        masks, scores, _ = predictor.predict(
            point_coords=point,
            point_labels=point_labels,
            multimask_output=True,
        )
        best_mask = masks[scores.argmax()]

        # Apply mask → transparent background
        rgba = image.convert("RGBA")
        data = np.array(rgba)
        data[:, :, 3] = np.where(best_mask, 255, 0)
        segmented = Image.fromarray(data, "RGBA")

        buf = io.BytesIO()
        segmented.save(buf, format="PNG")
        buf.seek(0)

        # Upload segmented PNG
        from services.storage_service import upload_image_sync
        return upload_image_sync(buf.read(), folder="segmented", format="png")

    except Exception as e:
        logger.error(f"Segmentation failed: {e}")
        return None


def _naive_background_removal(image_bytes: bytes) -> Optional[str]:
    """Simple background removal via rembg (fallback when SAM unavailable)."""
    try:
        from rembg import remove
        result = remove(image_bytes)
        from services.storage_service import upload_image_sync
        return upload_image_sync(result, folder="segmented", format="png")
    except Exception as e:
        logger.error(f"Naive segmentation fallback failed: {e}")
        return None


async def classify_clothing(image_bytes: bytes) -> dict:
    """
    Classify clothing type and extract dominant colours.
    Returns {"category": str, "subcategory": str, "confidence": float, "colors": list[str]}
    """
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, _classify_sync, image_bytes)


def _classify_sync(image_bytes: bytes) -> dict:
    try:
        from transformers import pipeline
        classifier = pipeline(
            "zero-shot-image-classification",
            model="openai/clip-vit-base-patch32",
        )
        image = Image.open(io.BytesIO(image_bytes))
        result = classifier(image, candidate_labels=CLOTHING_LABELS)
        top = result[0]
        label = top["label"]
        confidence = top["score"]
        category = CATEGORY_MAP.get(label, "Tops")
        colors = _extract_colors(image)

        return {
            "category": category,
            "subcategory": label,
            "confidence": round(confidence, 4),
            "colors": colors,
        }
    except Exception as e:
        logger.warning(f"Classification failed: {e}. Using defaults.")
        return {"category": "Tops", "subcategory": "shirt", "confidence": 0.0, "colors": []}


def _extract_colors(image: Image.Image, n_colors: int = 5) -> list[str]:
    """Extract dominant hex colours using k-means."""
    try:
        from sklearn.cluster import KMeans
        img = image.convert("RGB").resize((100, 100))
        pixels = np.array(img).reshape(-1, 3).astype(float)
        km = KMeans(n_clusters=n_colors, n_init=5, random_state=42)
        km.fit(pixels)
        centers = km.cluster_centers_.astype(int)
        return [f"#{r:02x}{g:02x}{b:02x}" for r, g, b in centers]
    except Exception:
        return []
