export interface ProcessedSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  footAnchorX: number; // 0..1 relative to trimmed width
}

/**
 * Keys out a flat chroma-key green (#00FF00) background with anti-aliased
 * edge feathering and green spill suppression, then auto-trims transparent
 * margins and measures the exact horizontal center of the character's boots.
 */
export function buildTransparentSprite(img: HTMLImageElement, maxDim = 760): ProcessedSprite | null {
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  if (!srcW || !srcH) return null;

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

  // Pass 1: Remove bright chroma-key green pixels (including enclosed gaps)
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
      data[i + 1] = Math.min(g, maxRB + 6);
    } else if (greenExcess > 4 && g > 50) {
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
      if (alphaCopy[idx] === 0) continue;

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

export function createSpriteLoader(src: string, maxDim = 760) {
  let raw: HTMLImageElement | null = null;
  let started = false;
  let processed: ProcessedSprite | null = null;
  const tintedCache = new Map<string, ProcessedSprite>();

  const start = (): void => {
    if (started) return;
    started = true;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      processed = buildTransparentSprite(img, maxDim);
      tintedCache.clear();
    };
    img.src = src;
    raw = img;
  };

  const get = (cacheKey = 'default', filter = 'none'): ProcessedSprite | null => {
    start();
    if (!processed) {
      if (raw && raw.complete && raw.naturalWidth > 0) {
        processed = buildTransparentSprite(raw, maxDim);
      }
      if (!processed) return null;
    }

    if (filter === 'none') return processed;

    const existing = tintedCache.get(cacheKey);
    if (existing) return existing;

    const tinted = document.createElement('canvas');
    tinted.width = processed.width;
    tinted.height = processed.height;
    const ctx = tinted.getContext('2d');
    if (!ctx) return processed;

    ctx.filter = filter;
    ctx.drawImage(processed.canvas, 0, 0);
    ctx.filter = 'none';

    const entry: ProcessedSprite = {
      canvas: tinted,
      width: processed.width,
      height: processed.height,
      footAnchorX: processed.footAnchorX,
    };
    tintedCache.set(cacheKey, entry);
    return entry;
  };

  start();
  return { get };
}
