"""
Virtual try-on pipeline using IDM-VTON / CatVTON.

Pipeline stages:
  1. Pose estimation (OpenPose / DensePose) → body keypoints
  2. Clothing segmentation (SAM) → garment mask
  3. Warping (TPS / CVTON) → align garment to body
  4. Diffusion refinement (IDM-VTON / Stable Diffusion + ControlNet + IP-Adapter)
  5. Background replacement (optional)
  6. Upscaling + enhancement (Real-ESRGAN)
"""

import io
import asyncio
import logging
from typing import Optional

import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)

# ── Configuration ──────────────────────────────────────────
FIT_SCALE = {"slim": 0.92, "regular": 1.0, "oversized": 1.12}


class TryOnPipeline:
    """Lazy-initialised try-on pipeline. GPU only; CPU fallback produces lower quality."""

    _instance: Optional["TryOnPipeline"] = None

    def __init__(self):
        self.pipe = None
        self.controlnet = None
        self.ip_adapter = None
        self.pose_estimator = None
        self._ready = False

    @classmethod
    def get(cls) -> "TryOnPipeline":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def load(self):
        if self._ready:
            return
        try:
            self._load_models()
            self._ready = True
        except Exception as e:
            logger.error(f"Failed to load try-on models: {e}")

    def _load_models(self):
        import torch
        from diffusers import StableDiffusionControlNetPipeline, ControlNetModel, UniPCMultistepScheduler
        from core.config import settings

        device = "cuda" if torch.cuda.is_available() else "cpu"
        dtype = torch.float16 if device == "cuda" else torch.float32

        logger.info(f"Loading ControlNet on {device}...")
        self.controlnet = ControlNetModel.from_pretrained(
            settings.controlnet_path, torch_dtype=dtype
        )

        logger.info("Loading Stable Diffusion pipeline...")
        self.pipe = StableDiffusionControlNetPipeline.from_pretrained(
            "runwayml/stable-diffusion-v1-5",
            controlnet=self.controlnet,
            torch_dtype=dtype,
            safety_checker=None,
        ).to(device)
        self.pipe.scheduler = UniPCMultistepScheduler.from_config(self.pipe.scheduler.config)
        self.pipe.enable_xformers_memory_efficient_attention()

        # IP-Adapter for clothing preservation
        self.pipe.load_ip_adapter("h94/IP-Adapter", subfolder="models", weight_name="ip-adapter_sd15.bin")
        self.pipe.set_ip_adapter_scale(0.8)

        # Pose estimator
        try:
            from controlnet_aux import OpenposeDetector
            self.pose_estimator = OpenposeDetector.from_pretrained("lllyasviel/Annotators")
        except Exception:
            self.pose_estimator = None

        logger.info("Try-on pipeline ready.")


def _estimate_pose(image: Image.Image, pipeline: TryOnPipeline) -> Optional[Image.Image]:
    if pipeline.pose_estimator is None:
        return None
    try:
        return pipeline.pose_estimator(image, include_body=True, include_hand=True)
    except Exception as e:
        logger.warning(f"Pose estimation failed: {e}")
        return None


def _warp_clothing(
    person_image: Image.Image,
    clothing_image: Image.Image,
    pose_map: Optional[Image.Image],
    fit_scale: float = 1.0,
) -> Image.Image:
    """
    Simple affine warp to align clothing onto body region.
    Production: use CVTON / CP-VTON TPS transformation.
    """
    try:
        pw, ph = person_image.size
        cw, ch = clothing_image.size

        # Scale clothing to body width (upper-body heuristic: ~40% of image width)
        target_w = int(pw * 0.4 * fit_scale)
        scale = target_w / cw
        target_h = int(ch * scale)
        clothing_resized = clothing_image.resize((target_w, target_h), Image.LANCZOS)

        # Position: center-x, ~25% from top
        paste_x = (pw - target_w) // 2
        paste_y = int(ph * 0.18)

        composite = person_image.copy().convert("RGBA")
        if clothing_resized.mode != "RGBA":
            clothing_resized = clothing_resized.convert("RGBA")
        composite.paste(clothing_resized, (paste_x, paste_y), clothing_resized)
        return composite.convert("RGB")
    except Exception as e:
        logger.error(f"Warping failed: {e}")
        return person_image


async def run_try_on(
    person_image_bytes: bytes,
    clothing_images_bytes: list[bytes],
    fit_mode: str = "regular",
    bg_replacement: Optional[str] = None,
) -> bytes:
    """
    Execute the full virtual try-on pipeline.
    Returns PNG bytes of the rendered result.
    """
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(
        None, _run_try_on_sync, person_image_bytes, clothing_images_bytes, fit_mode, bg_replacement
    )


def _run_try_on_sync(
    person_image_bytes: bytes,
    clothing_images_bytes: list[bytes],
    fit_mode: str,
    bg_replacement: Optional[str],
) -> bytes:
    import torch

    person = Image.open(io.BytesIO(person_image_bytes)).convert("RGB")
    person = person.resize((512, 768), Image.LANCZOS)
    fit_scale = FIT_SCALE.get(fit_mode, 1.0)

    pipeline = TryOnPipeline.get()
    pipeline.load()

    pose_map = _estimate_pose(person, pipeline)

    # Apply each clothing item in layer order
    result = person
    for clothing_bytes in clothing_images_bytes:
        clothing = Image.open(io.BytesIO(clothing_bytes)).convert("RGBA")
        result = _warp_clothing(result, clothing, pose_map, fit_scale)

    # Diffusion refinement pass (if pipeline is ready)
    if pipeline._ready and pipeline.pipe is not None:
        result = _diffusion_refine(result, clothing_images_bytes, pose_map, pipeline)

    # Background replacement
    if bg_replacement:
        result = _replace_background(result, bg_replacement)

    # Upscale
    result = _upscale(result)

    buf = io.BytesIO()
    result.save(buf, format="PNG", quality=95)
    return buf.getvalue()


def _diffusion_refine(
    warped: Image.Image,
    clothing_bytes_list: list[bytes],
    pose_map: Optional[Image.Image],
    pipeline: TryOnPipeline,
) -> Image.Image:
    """Stable Diffusion inpainting pass for photorealism."""
    try:
        import torch

        control_image = pose_map if pose_map else warped
        ip_images = [Image.open(io.BytesIO(b)).convert("RGB") for b in clothing_bytes_list[:1]]

        prompt = (
            "photorealistic fashion model wearing clothing, studio lighting, "
            "high resolution, detailed fabric texture, professional photography"
        )
        negative = (
            "cartoon, anime, low quality, blurry, distorted, deformed, "
            "extra limbs, bad anatomy"
        )

        with torch.inference_mode():
            output = pipeline.pipe(
                prompt=prompt,
                negative_prompt=negative,
                image=warped,
                control_image=control_image,
                ip_adapter_image=ip_images,
                num_inference_steps=30,
                guidance_scale=7.5,
                controlnet_conditioning_scale=0.8,
                generator=torch.Generator().manual_seed(42),
            )
        return output.images[0]
    except Exception as e:
        logger.warning(f"Diffusion refinement skipped: {e}")
        return warped


def _replace_background(image: Image.Image, bg_style: str) -> Image.Image:
    """Replace background with studio/environment preset."""
    BG_COLORS = {
        "studio": (245, 245, 240),
        "dark": (15, 15, 20),
        "gradient": None,
        "beach": (135, 206, 235),
    }
    try:
        from rembg import remove
        no_bg = remove(image)  # returns RGBA

        bg_color = BG_COLORS.get(bg_style, (245, 245, 240))
        if bg_color:
            bg = Image.new("RGBA", image.size, (*bg_color, 255))
        else:
            import numpy as np
            arr = np.zeros((*image.size[::-1], 4), dtype=np.uint8)
            for i in range(arr.shape[0]):
                t = i / arr.shape[0]
                arr[i, :] = [int(20 + 200 * t), int(15 + 150 * t), int(30 + 180 * t), 255]
            bg = Image.fromarray(arr, "RGBA")

        bg.paste(no_bg, mask=no_bg.split()[3])
        return bg.convert("RGB")
    except Exception as e:
        logger.warning(f"Background replacement failed: {e}")
        return image


def _upscale(image: Image.Image) -> Image.Image:
    """2× upscale using Real-ESRGAN if available, else Lanczos."""
    try:
        from basicsr.archs.rrdbnet_arch import RRDBNet
        from realesrgan import RealESRGANer

        model = RRDBNet(num_in_ch=3, num_out_ch=3, num_feat=64, num_block=23, num_grow_ch=32, scale=2)
        upsampler = RealESRGANer(scale=2, model_path="models/RealESRGAN_x2plus.pth", model=model)
        arr = np.array(image)
        out, _ = upsampler.enhance(arr[:, :, ::-1], outscale=2)
        return Image.fromarray(out[:, :, ::-1])
    except Exception:
        w, h = image.size
        return image.resize((w * 2, h * 2), Image.LANCZOS)
