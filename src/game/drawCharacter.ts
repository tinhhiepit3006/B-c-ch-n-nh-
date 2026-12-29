import heroineSpriteUrl from '../assets/images/heroine_sprite_1798508128808.jpg';
import type { CharacterPhysics, HairStyle, OutfitPalette } from './types';

interface ProcessedSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  footAnchorX: number; // 0..1 relative to trimmed width
}

let rawImage: HTMLImageElement | null = null;
let loadStarted = false;
let baseSprite: ProcessedSprite | null = null;
const tintedCache = new Map<string, ProcessedSprite>();

const PALETTE_FILTERS: Record<string, string> = {
  berry: 'none',
  sky: 'hue-rotate(192deg) saturate(0.95)',
  buttercup: 'hue-rotate(34deg) saturate(1.08)',
  lavender: 'hue-rotate(-70deg) saturate(0.95)',
};

/**
 * Keys out the flat chroma-key green (#00FF00) background with anti-aliased
 * edge feathering and green spill suppression, then auto-trims transparent
 * margins and calculates the exact horizontal center of the character's feet.
 */
function buildTransparentSprite(img: HTMLImageElement): ProcessedSprite | null {
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  if (!srcW || !srcH) return null;

  // Cap processing size for crisp retina output with fast startup decode
  const maxDim = 760;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  if (!wctx) return null;

  wctx.drawImage(img, 0, 0, w, h);
  const imageData = wctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Pass 1: Remove chroma-key green pixels (including enclosed gaps in hair/parasol)
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const maxRB = r > b ? r : b;
    const greenExcess = g - maxRB;

    if (greenExcess > 56 && g > 110) {
      data[i + 3] = 0;
    } else if (greenExcess > 16 && g > 68) {
      const alpha = Math.round(255 * Math.max(0, Math.min(1, (56 - greenExcess) / 40)));
      data[i + 3] = alpha;
      // Suppress bright green JPEG fringe spill along white hair/parasol edges
      data[i + 1] = Math.min(g, maxRB + 6);
    } else if (greenExcess > 4 && g > 50) {
      // Gentle despill on near-edge pixels reflected by the green screen
      data[i + 1] = Math.min(g, maxRB + 8);
    }
  }

  // Pass 2: One-pixel edge cleanup — suppress residual green tint bordering alpha=0
  const alphaCopy = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) {
    alphaCopy[p] = data[p * 4 + 3];
  }

  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const a = alphaCopy[idx];
      if (a === 0) continue;

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const touchesTransparent =
        (x > 0 && alphaCopy[idx - 1] < 40) ||
        (x < w - 1 && alphaCopy[idx + 1] < 40) ||
        (y > 0 && alphaCopy[idx - w] < 40) ||
        (y < h - 1 && alphaCopy[idx + w] < 40);

      if (touchesTransparent) {
        const pi = idx * 4;
        const maxRB = Math.max(data[pi], data[pi + 2]);
        if (data[pi + 1] > maxRB) {
          data[pi + 1] = maxRB;
        }
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return null;

  wctx.putImageData(imageData, 0, 0);

  // Measure horizontal center of the boots (bottom 7% of visible silhouette)
  const trimW = maxX - minX + 1;
  const trimH = maxY - minY + 1;
  const footBandStart = Math.max(minY, maxY - Math.round(trimH * 0.07));
  let sumX = 0;
  let count = 0;
  for (let y = footBandStart; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (alphaCopy[y * w + x] > 128) {
        sumX += x;
        count += 1;
      }
    }
  }
  const footCenterX = count > 0 ? sumX / count : (minX + maxX) * 0.5;
  const footAnchorX = (footCenterX - minX) / trimW;

  const trimmed = document.createElement('canvas');
  trimmed.width = trimW;
  trimmed.height = trimH;
  const tctx = trimmed.getContext('2d');
  if (!tctx) return null;
  tctx.drawImage(work, minX, minY, trimW, trimH, 0, 0, trimW, trimH);

  return {
    canvas: trimmed,
    width: trimW,
    height: trimH,
    footAnchorX,
  };
}

function ensureSpriteLoaded(): void {
  if (loadStarted) return;
  loadStarted = true;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    baseSprite = buildTransparentSprite(img);
    tintedCache.clear();
  };
  img.src = heroineSpriteUrl;
  rawImage = img;
}

function getSpriteForPalette(paletteId: string): ProcessedSprite | null {
  ensureSpriteLoaded();
  if (!baseSprite) {
    if (rawImage && rawImage.complete && rawImage.naturalWidth > 0) {
      baseSprite = buildTransparentSprite(rawImage);
    }
    if (!baseSprite) return null;
  }

  const filter = PALETTE_FILTERS[paletteId] ?? 'none';
  if (filter === 'none') {
    return baseSprite;
  }

  const existing = tintedCache.get(paletteId);
  if (existing) return existing;

  const tinted = document.createElement('canvas');
  tinted.width = baseSprite.width;
  tinted.height = baseSprite.height;
  const ctx = tinted.getContext('2d');
  if (!ctx) return baseSprite;

  ctx.filter = filter;
  ctx.drawImage(baseSprite.canvas, 0, 0);
  ctx.filter = 'none';

  const entry: ProcessedSprite = {
    canvas: tinted,
    width: baseSprite.width,
    height: baseSprite.height,
    footAnchorX: baseSprite.footAnchorX,
  };
  tintedCache.set(paletteId, entry);
  return entry;
}

// Kick off image decode eagerly on module load so the sprite is ready immediately
ensureSpriteLoaded();

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  char: CharacterPhysics,
  palette: OutfitPalette,
  hairStyle: HairStyle,
  scale = 0.56
): void {
  const sprite = getSpriteForPalette(palette.id);
  const walking = char.moving && char.animState !== 'idle';
  const walkSin = walking ? Math.sin(char.phase) : 0;
  const bobY = walking ? -Math.abs(walkSin) * 6.5 : 0;
  const tilt = walking ? walkSin * 0.065 : char.scared ? Math.sin(performance.now() * 0.05) * 0.045 : 0;
  const squashX = walking ? 1 + Math.abs(walkSin) * 0.035 : 1;
  const squashY = walking ? 1 - Math.abs(walkSin) * 0.025 : 1;
  const drawY = screenY - char.hopZ;

  // Grounded soft contact shadow aligned right beneath her boots
  const shadowScale = Math.max(0.72, 1 - char.hopZ / 80);
  ctx.save();
  ctx.fillStyle = 'rgba(26, 36, 32, 0.30)';
  ctx.beginPath();
  ctx.ellipse(
    screenX,
    screenY + 2,
    26 * scale * shadowScale,
    9.5 * scale * shadowScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  if (!sprite) {
    // Lightweight soft placeholder while image decodes for the first frame
    ctx.save();
    ctx.fillStyle = palette.hair;
    ctx.beginPath();
    ctx.arc(screenX, drawY - 46 * scale, 16 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Height tuned so the full anime heroine + parasol read clearly in gameplay,
  // stand gracefully beside Dad in the cottage, and fit cleanly inside the mirror.
  const targetHeight = (hairStyle === 'bob' ? 146 : 156) * scale;
  const aspect = sprite.width / sprite.height;
  const drawW = targetHeight * aspect;
  const drawH = targetHeight;

  ctx.save();
  ctx.translate(screenX, drawY + bobY * scale);
  ctx.scale(char.facing * squashX, squashY);
  ctx.rotate(tilt);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sprite.canvas, -drawW * sprite.footAnchorX, -drawH, drawW, drawH);

  ctx.restore();
}
