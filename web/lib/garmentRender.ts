/**
 * Garment rendering engine — shared by live AR (ARCanvas) and photo try-on.
 *
 * Pipeline: wardrobe photo → white-key background removal (cached offscreen
 * canvas) → pose-anchored warp onto the body. Falls back to a soft colour
 * silhouette + emoji when an item has no photo or the sprite hasn't loaded.
 */

export type GarmentItem = {
  id: string;
  name: string;
  category: string;
  color: string;
  emoji: string;
  image_url?: string | null;
};

export type Landmark = { x: number; y: number; visibility?: number };

/* ── Sprite cache ─────────────────────────────────────────── */

const spriteCache = new Map<string, HTMLCanvasElement | "loading" | "failed">();

/**
 * Load a garment photo and key out its (near-white) background.
 * Product/wardrobe shots are typically garment-on-white, so a luminance +
 * saturation key with a feathered band gives a clean cutout without ML.
 */
export function ensureSprite(url: string): HTMLCanvasElement | null {
  const cached = spriteCache.get(url);
  if (cached instanceof HTMLCanvasElement) return cached;
  if (cached === "loading" || cached === "failed") return null;

  spriteCache.set(url, "loading");
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const c = document.createElement("canvas");
      const scale = Math.min(1, 512 / Math.max(img.width, img.height));
      c.width = Math.max(1, Math.round(img.width * scale));
      c.height = Math.max(1, Math.round(img.height * scale));
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, c.width, c.height);

      const data = ctx.getImageData(0, 0, c.width, c.height);
      const px = data.data;
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i], g = px[i + 1], b = px[i + 2];
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const sat = max - min;
        // Near-white and low saturation → background
        if (min > 232 && sat < 26) {
          px[i + 3] = 0;
        } else if (min > 208 && sat < 34) {
          // Feather band — partial transparency for soft edges
          px[i + 3] = Math.round(px[i + 3] * ((232 - min) / 24));
        }
      }
      ctx.putImageData(data, 0, 0);
      spriteCache.set(url, c);
    } catch {
      // Canvas tainted (no CORS) — remember the failure, fall back to shapes
      spriteCache.set(url, "failed");
    }
  };
  img.onerror = () => spriteCache.set(url, "failed");
  img.src = url;
  return null;
}

/** Kick off sprite loads ahead of time so they're ready when drawing starts. */
export function preloadSprites(items: GarmentItem[]) {
  for (const it of items) if (it.image_url) ensureSprite(it.image_url);
}

/** Resolve once every item's sprite has loaded (or failed), up to timeoutMs. */
export async function waitForSprites(items: GarmentItem[], timeoutMs = 3500) {
  preloadSprites(items);
  const ready = () => items.every(it => {
    if (!it.image_url) return true;
    const s = spriteCache.get(it.image_url);
    return s instanceof HTMLCanvasElement || s === "failed";
  });
  const start = Date.now();
  while (!ready() && Date.now() - start < timeoutMs) {
    await new Promise(r => setTimeout(r, 100));
  }
}

/* ── Pose-anchored drawing ────────────────────────────────── */

// MediaPipe Pose landmark indices
const L_SHOULDER = 11, R_SHOULDER = 12, L_HIP = 23, R_HIP = 24;
const L_KNEE = 25, R_KNEE = 26, L_ANKLE = 27, R_ANKLE = 28;

type Pt = { x: number; y: number; vis: number };

function drawSpriteAnchored(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  cx: number, cy: number,
  targetW: number, targetH: number,
  angleRad: number,
  alpha = 0.96,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, -targetW / 2, -targetH / 2, targetW, targetH);
  ctx.restore();
}

/**
 * Draw all selected garments onto ctx using pose landmarks.
 * `mirror: true` for the mirrored live-camera view; false for still photos.
 */
export function drawGarments(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  landmarks: Landmark[],
  items: GarmentItem[],
  opts: { mirror?: boolean } = {},
) {
  const mirror = opts.mirror ?? false;
  const lm = (i: number): Pt => ({
    x: (mirror ? 1 - landmarks[i].x : landmarks[i].x) * w,
    y: landmarks[i].y * h,
    vis: landmarks[i].visibility ?? 1,
  });

  const ls = lm(L_SHOULDER), rs = lm(R_SHOULDER);
  const lh = lm(L_HIP), rh = lm(R_HIP);
  const lk = lm(L_KNEE), rk = lm(R_KNEE);
  const la = lm(L_ANKLE), ra = lm(R_ANKLE);

  const torsoOk = ls.vis > 0.4 && rs.vis > 0.4 && lh.vis > 0.4 && rh.vis > 0.4;
  const hipOk = lh.vis > 0.4 && rh.vis > 0.4;

  const shoulderMid = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 };
  const hipMid = { x: (lh.x + rh.x) / 2, y: (lh.y + rh.y) / 2 };
  const shoulderW = Math.hypot(ls.x - rs.x, ls.y - rs.y);
  const hipW = Math.hypot(lh.x - rh.x, lh.y - rh.y);
  const torsoLen = Math.hypot(hipMid.x - shoulderMid.x, hipMid.y - shoulderMid.y);
  const shoulderAngle = Math.atan2(ls.y - rs.y, ls.x - rs.x) + (ls.x < rs.x ? Math.PI : 0);

  for (const item of items) {
    const sprite = item.image_url ? ensureSprite(item.image_url) : null;
    ctx.save();

    if ((item.category === "Tops" || item.category === "Outerwear") && torsoOk) {
      const cx = (shoulderMid.x + hipMid.x) / 2;
      const cy = (shoulderMid.y + hipMid.y) / 2 + torsoLen * 0.04;
      const gw = shoulderW * (item.category === "Outerwear" ? 2.5 : 2.25);
      const gh = torsoLen * 1.5;
      if (sprite) {
        drawSpriteAnchored(ctx, sprite, cx, cy, gw, gh, shoulderAngle);
      } else {
        fallbackShape(ctx, item, cx - gw / 2 + gw * 0.1, shoulderMid.y - torsoLen * 0.12, gw * 0.8, torsoLen * 1.25);
      }

    } else if (item.category === "Dresses" && torsoOk) {
      const kneeY = lk.vis > 0.3 && rk.vis > 0.3 ? (lk.y + rk.y) / 2 : hipMid.y + torsoLen;
      const cx = (shoulderMid.x + hipMid.x) / 2;
      const cy = (shoulderMid.y + kneeY) / 2;
      const gh = (kneeY - shoulderMid.y) * 1.2;
      const gw = shoulderW * 2.4;
      if (sprite) {
        drawSpriteAnchored(ctx, sprite, cx, cy, gw, gh, shoulderAngle);
      } else {
        fallbackShape(ctx, item, cx - gw * 0.4, shoulderMid.y, gw * 0.8, gh * 0.9);
      }

    } else if (item.category === "Bottoms" && hipOk) {
      const ankleY = la.vis > 0.3 && ra.vis > 0.3 ? (la.y + ra.y) / 2
        : lk.vis > 0.3 && rk.vis > 0.3 ? (lk.y + rk.y) / 2 + torsoLen * 0.8
        : hipMid.y + torsoLen * 1.6;
      const cy = (hipMid.y + ankleY) / 2;
      const gh = (ankleY - hipMid.y) * 1.15;
      const gw = hipW * 2.1;
      if (sprite) {
        drawSpriteAnchored(ctx, sprite, hipMid.x, cy, gw, gh, 0);
      } else {
        fallbackShape(ctx, item, hipMid.x - gw * 0.4, hipMid.y, gw * 0.8, gh * 0.9);
      }

    } else if (item.category === "Footwear") {
      for (const ankle of [la, ra]) {
        if (ankle.vis > 0.35) {
          const size = Math.max(shoulderW * 0.55, 30);
          if (sprite) {
            drawSpriteAnchored(ctx, sprite, ankle.x, ankle.y + size * 0.3, size, size * (sprite.height / sprite.width), 0);
          } else {
            ctx.globalAlpha = 0.9;
            ctx.font = `${Math.round(size * 0.6)}px sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillText(item.emoji || "👟", ankle.x, ankle.y);
          }
        }
      }

    } else if (item.category === "Accessories" && hipOk) {
      const size = Math.max(shoulderW * 0.5, 26);
      if (sprite) {
        drawSpriteAnchored(ctx, sprite, hipMid.x, hipMid.y - size * 0.2, size, size * (sprite.height / sprite.width), 0, 0.92);
      } else {
        ctx.globalAlpha = 0.9;
        ctx.font = `${Math.round(size * 0.55)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.emoji || "⌚", hipMid.x, hipMid.y - 8);
      }
    }

    ctx.restore();
  }
}

/** Soft rounded silhouette + emoji — used while a sprite loads or if keying failed. */
function fallbackShape(ctx: CanvasRenderingContext2D, item: GarmentItem, x: number, y: number, w: number, h: number) {
  const r = Math.min(14, w * 0.15);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = item.color || "#8B5CF6";
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.font = `${Math.max(20, Math.min(w * 0.25, 34))}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(item.emoji || "👕", x + w / 2, y + h / 2);
}
