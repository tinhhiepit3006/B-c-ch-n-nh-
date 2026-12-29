import type { ProcessedSprite } from './spriteKey';

export interface RigOptions {
  /** Destination foot center X in canvas coordinates */
  x: number;
  /** Destination foot baseline Y in canvas coordinates */
  y: number;
  /** Desired rendered height of the sprite */
  drawH: number;
  /** Horizontal facing (1 = right, -1 = left) */
  facing: number;
  /** Overall animation time in seconds */
  time: number;
  /** Walk cycle phase in radians */
  phase: number;
  /** Whether the character is actively walking */
  walking: boolean;
  /** Whether the character is frightened (tremble + fast flutter) */
  scared?: boolean;
  /** Optional whole-body squash/stretch multipliers */
  squashX?: number;
  squashY?: number;
  /** Optional whole-body rotation tilt in radians */
  tilt?: number;
}

interface MeshMeta {
  cols: number;
  rows: number;
  /** 1 if the cell (plus a tiny bleed) contains visible non-transparent pixels */
  cellOpaque: Uint8Array;
}

const meshMetaCache = new WeakMap<HTMLCanvasElement, MeshMeta>();

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const gauss = (x: number, center: number, sigma: number): number => {
  const d = (x - center) / sigma;
  return Math.exp(-d * d);
};

/** Rotate point offset (du, dv) around pivot (pu, pv) in aspect-corrected space. */
function rotateAroundPivot(
  u: number,
  v: number,
  pu: number,
  pv: number,
  angle: number,
  weight: number,
  aspect: number
): [number, number] {
  if (weight <= 0.0005 || Math.abs(angle) <= 0.0002) return [0, 0];
  const dx = (u - pu) * aspect;
  const dy = v - pv;
  const cos = Math.cos(angle * weight);
  const sin = Math.sin(angle * weight);
  const rx = dx * cos - dy * sin;
  const ry = dx * sin + dy * cos;
  return [(rx - dx) / aspect, ry - dy];
}

function getMeshMeta(canvas: HTMLCanvasElement, cols: number, rows: number): MeshMeta {
  const existing = meshMetaCache.get(canvas);
  if (existing && existing.cols === cols && existing.rows === rows) return existing;

  const cellOpaque = new Uint8Array(cols * rows);
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx || w === 0 || h === 0) {
    cellOpaque.fill(1);
    const meta = { cols, rows, cellOpaque };
    meshMetaCache.set(canvas, meta);
    return meta;
  }

  const data = ctx.getImageData(0, 0, w, h).data;
  for (let cy = 0; cy < rows; cy++) {
    const y0 = Math.max(0, Math.floor((cy / rows) * h) - 2);
    const y1 = Math.min(h - 1, Math.ceil(((cy + 1) / rows) * h) + 2);
    for (let cx = 0; cx < cols; cx++) {
      const x0 = Math.max(0, Math.floor((cx / cols) * w) - 2);
      const x1 = Math.min(w - 1, Math.ceil(((cx + 1) / cols) * w) + 2);
      let opaque = 0;
      outer: for (let y = y0; y <= y1; y += 2) {
        const rowOff = y * w;
        for (let x = x0; x <= x1; x += 2) {
          if (data[(rowOff + x) * 4 + 3] > 10) {
            opaque = 1;
            break outer;
          }
        }
      }
      cellOpaque[cy * cols + cx] = opaque;
    }
  }

  const meta = { cols, rows, cellOpaque };
  meshMetaCache.set(canvas, meta);
  return meta;
}

/**
 * Draws a textured triangle using a tight source-rect drawImage call and a tiny
 * centroid bleed (~0.85px) so neighboring mesh triangles never show hairline seams.
 */
function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: HTMLCanvasElement,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  dx0: number,
  dy0: number,
  dx1: number,
  dy1: number,
  dx2: number,
  dy2: number
): void {
  const s1x = sx1 - sx0;
  const s1y = sy1 - sy0;
  const s2x = sx2 - sx0;
  const s2y = sy2 - sy0;
  const denom = s1x * s2y - s2x * s1y;
  if (Math.abs(denom) < 1e-4) return;

  const inv = 1 / denom;
  const d1x = dx1 - dx0;
  const d1y = dy1 - dy0;
  const d2x = dx2 - dx0;
  const d2y = dy2 - dy0;

  const a = (d1x * s2y - d2x * s1y) * inv;
  const b = (d1y * s2y - d2y * s1y) * inv;
  const c = (d2x * s1x - d1x * s2x) * inv;
  const d = (d2y * s1x - d1y * s2x) * inv;
  const e = dx0 - a * sx0 - c * sy0;
  const f = dy0 - b * sx0 - d * sy0;

  // Slightly expand the destination clip triangle outward from its centroid to eliminate AA cracks
  const cx = (dx0 + dx1 + dx2) / 3;
  const cy = (dy0 + dy1 + dy2) / 3;
  const pad = 0.85;
  const ex = (px: number, py: number): [number, number] => {
    const vx = px - cx;
    const vy = py - cy;
    const len = Math.hypot(vx, vy);
    if (len < 1e-3) return [px, py];
    return [px + (vx / len) * pad, py + (vy / len) * pad];
  };
  const [p0x, p0y] = ex(dx0, dy0);
  const [p1x, p1y] = ex(dx1, dy1);
  const [p2x, p2y] = ex(dx2, dy2);

  // Tight source bounding box cuts Canvas 2D rasterization cost dramatically
  const minSX = Math.max(0, Math.floor(Math.min(sx0, sx1, sx2)) - 2);
  const minSY = Math.max(0, Math.floor(Math.min(sy0, sy1, sy2)) - 2);
  const maxSX = Math.min(img.width, Math.ceil(Math.max(sx0, sx1, sx2)) + 2);
  const maxSY = Math.min(img.height, Math.ceil(Math.max(sy0, sy1, sy2)) + 2);
  const sw = maxSX - minSX;
  const sh = maxSY - minSY;
  if (sw <= 0 || sh <= 0) return;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p0x, p0y);
  ctx.lineTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.closePath();
  ctx.clip();

  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, minSX, minSY, sw, sh, minSX, minSY, sw, sh);
  ctx.restore();
}

type VertexOffsetFn = (
  u: number,
  v: number,
  aspect: number,
  opts: RigOptions
) => [number, number];

function renderRiggedMesh(
  ctx: CanvasRenderingContext2D,
  sprite: ProcessedSprite,
  opts: RigOptions,
  cols: number,
  rows: number,
  offsetFn: VertexOffsetFn
): void {
  const aspect = sprite.width / sprite.height;
  const drawW = opts.drawH * aspect;
  const drawH = opts.drawH;
  const srcW = sprite.width;
  const srcH = sprite.height;
  const meta = getMeshMeta(sprite.canvas, cols, rows);

  const stride = cols + 1;
  const destX = new Float32Array((rows + 1) * stride);
  const destY = new Float32Array((rows + 1) * stride);

  const anchorX = sprite.footAnchorX;

  for (let iy = 0; iy <= rows; iy++) {
    const v = iy / rows;
    for (let ix = 0; ix <= cols; ix++) {
      const u = ix / cols;
      const [du, dv] = offsetFn(u, v, aspect, opts);
      const idx = iy * stride + ix;
      destX[idx] = (u + du - anchorX) * drawW;
      destY[idx] = (v + dv - 1) * drawH;
    }
  }

  ctx.save();
  ctx.translate(opts.x, opts.y);
  ctx.scale(opts.facing * (opts.squashX ?? 1), opts.squashY ?? 1);
  if (opts.tilt) ctx.rotate(opts.tilt);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  for (let cy = 0; cy < rows; cy++) {
    const sy0 = (cy / rows) * srcH;
    const sy1 = ((cy + 1) / rows) * srcH;
    for (let cx = 0; cx < cols; cx++) {
      if (!meta.cellOpaque[cy * cols + cx]) continue;

      const sx0 = (cx / cols) * srcW;
      const sx1 = ((cx + 1) / cols) * srcW;

      const i00 = cy * stride + cx;
      const i10 = i00 + 1;
      const i01 = i00 + stride;
      const i11 = i01 + 1;

      drawTexturedTriangle(
        ctx,
        sprite.canvas,
        sx0,
        sy0,
        sx1,
        sy0,
        sx0,
        sy1,
        destX[i00],
        destY[i00],
        destX[i10],
        destY[i10],
        destX[i01],
        destY[i01]
      );
      drawTexturedTriangle(
        ctx,
        sprite.canvas,
        sx1,
        sy0,
        sx1,
        sy1,
        sx0,
        sy1,
        destX[i10],
        destY[i10],
        destX[i11],
        destY[i11],
        destX[i01],
        destY[i01]
      );
    }
  }

  ctx.restore();
}

/**
 * Heroine vertex rig — breathes gently, nods/tilts head, waves outstretched right arm,
 * rocks paper umbrella, billows long silver hair & cloak ribbons, and strides alternating legs.
 */
const animateHeroineVertex: VertexOffsetFn = (u, v, aspect, opts) => {
  const { time: t, phase, walking, scared } = opts;
  const walkSin = walking ? Math.sin(phase) : 0;
  const walkCos = walking ? Math.cos(phase) : 0;
  const breath = Math.sin(t * 2.15);
  const breeze = walking ? 1.55 : scared ? 1.45 : 1.0;

  let du = 0;
  let dv = 0;

  // 1. Breathing — soft vertical rise & ribcage expansion around upper torso
  const breathW = smoothstep(0.56, 0.28, v) * smoothstep(0.10, 0.30, v);
  const torsoFocus = gauss(u, 0.56, 0.22);
  dv -= breath * 0.0085 * breathW * (0.45 + 0.55 * torsoFocus);
  du += (u - 0.56) * breath * 0.015 * gauss(v, 0.34, 0.11) * torsoFocus;

  // 2. Head & bangs subtle tilt + nod around neck pivot
  const headW = smoothstep(0.30, 0.18, v) * gauss(u, 0.56, 0.18);
  const headAngle = walking
    ? Math.sin(phase * 0.5) * 0.05 + walkCos * 0.035
    : scared
      ? Math.sin(t * 28) * 0.04
      : Math.sin(t * 1.45 + 0.5) * 0.045;
  const [hdu, hdv] = rotateAroundPivot(u, v, 0.56, 0.26, headAngle, headW, aspect);
  du += hdu;
  dv += hdv;
  dv += (walking ? Math.abs(walkSin) * -0.007 : Math.sin(t * 2.15 - 0.4) * 0.004) * headW;

  // 3. Paper umbrella & left hand gently bobbing/swaying around the grip pivot
  const umbrellaMask =
    smoothstep(0.28, 0.17, v) * smoothstep(0.18, 0.32, u) +
    smoothstep(0.62, 0.72, u) * smoothstep(0.42, 0.26, v) * 0.65;
  const umbW = clamp01(umbrellaMask);
  const umbAngle = walking
    ? walkSin * 0.065 + Math.sin(t * 2.8) * 0.025
    : Math.sin(t * 1.65 - 0.4) * 0.048;
  const [udu, udv] = rotateAroundPivot(u, v, 0.75, 0.37, umbAngle, umbW, aspect);
  du += udu;
  dv += udv;
  dv += Math.sin(t * 2.15 - 0.8) * 0.006 * umbW;

  // 4. Outstretched right arm & sleeve waving gracefully from her right shoulder
  const armW = smoothstep(0.50, 0.24, u) * smoothstep(0.18, 0.27, v) * smoothstep(0.46, 0.36, v);
  const armAngle = walking
    ? -walkSin * 0.15 + Math.sin(t * 3.1) * 0.04
    : scared
      ? Math.sin(t * 30) * 0.09 - 0.08
      : Math.sin(t * 2.05) * 0.095 + Math.sin(t * 0.9) * 0.035;
  const [adu, adv] = rotateAroundPivot(u, v, 0.49, 0.28, armAngle, armW, aspect);
  du += adu;
  dv += adv;

  // 5. Long silver hair locks & flowing red/black cloak ribbons (traveling wind wave)
  const hairSideLeft = smoothstep(0.44, 0.12, u) * smoothstep(0.32, 0.56, v);
  const cloakSideRight = smoothstep(0.66, 0.95, u) * smoothstep(0.32, 0.56, v);
  const bangsFlutter = gauss(v, 0.24, 0.08) * (gauss(u, 0.44, 0.07) + gauss(u, 0.67, 0.07));
  const ribbonMask = clamp01(hairSideLeft + cloakSideRight + bangsFlutter * 0.55);

  const windWave =
    Math.sin(t * (2.6 * breeze) - v * 5.6 + u * 2.8) * 0.022 +
    Math.sin(t * (4.1 * breeze) - v * 9.2 - u * 1.4) * 0.009;
  const windLift = Math.cos(t * (2.3 * breeze) - v * 4.4 + u * 2.1) * 0.011;
  const drag = walking ? -0.026 * smoothstep(0.34, 0.85, v) * (0.4 + 0.6 * Math.abs(u - 0.56)) : 0;

  du += (windWave * breeze + drag) * ribbonMask;
  dv += windLift * breeze * ribbonMask;

  // 6. Alternating legs & boots stride when walking (planted cleanly when idle!)
  if (walking) {
    const legBand = smoothstep(0.46, 0.60, v);
    const leftLegW = legBand * gauss(u, 0.50, 0.085);
    const rightLegW = legBand * gauss(u, 0.61, 0.085);
    const stride = smoothstep(0.46, 0.95, v);

    // Front leg swings opposite back leg with a crisp vertical lift on forward swing
    du += walkSin * 0.052 * stride * leftLegW;
    dv -= Math.max(0, walkCos) * 0.045 * stride * leftLegW;

    du -= walkSin * 0.052 * stride * rightLegW;
    dv -= Math.max(0, -walkCos) * 0.045 * stride * rightLegW;
  } else if (scared) {
    const shake = Math.sin(t * 36) * 0.008 * smoothstep(0.95, 0.25, v);
    du += shake;
    dv += 0.012 * smoothstep(0.92, 0.35, v);
  } else {
    // Keep boots anchored solidly at floor line in idle
    const floorPin = smoothstep(0.99, 0.84, v);
    const centerHip = gauss(u, 0.56, 0.14);
    du += Math.sin(t * 1.15) * 0.006 * smoothstep(0.88, 0.42, v) * centerHip * floorPin;
  }

  return [du, dv];
};

/**
 * Dad (Tư Đồ Nam) vertex rig — dignified breathing, subtle head nod, fluttering dark hair,
 * gently shifting crossed arms & hanging white sleeves, cinematic billowing xianxia robes,
 * and confident alternating stride when walking.
 */
const animateDadVertex: VertexOffsetFn = (u, v, aspect, opts) => {
  const { time: t, phase, walking } = opts;
  const walkSin = walking ? Math.sin(phase) : 0;
  const walkCos = walking ? Math.cos(phase) : 0;
  const breath = Math.sin(t * 1.65);
  const breeze = walking ? 1.55 : 1.0;

  let du = 0;
  let dv = 0;

  // 1. Dignified chest breathing & shoulder heave
  const upperBody = smoothstep(0.50, 0.22, v) * smoothstep(0.06, 0.20, v);
  const torsoFocus = gauss(u, 0.56, 0.24);
  dv -= breath * 0.010 * upperBody * (0.45 + 0.55 * torsoFocus);
  du += (u - 0.56) * breath * 0.016 * gauss(v, 0.28, 0.12) * torsoFocus;

  // 2. Head & crown tilt/nod around neck pivot
  const headW = smoothstep(0.24, 0.12, v) * gauss(u, 0.56, 0.18);
  const headAngle = walking
    ? Math.sin(phase * 0.5) * 0.042
    : Math.sin(t * 1.15 + 0.7) * 0.032;
  const [hdu, hdv] = rotateAroundPivot(u, v, 0.56, 0.17, headAngle, headW, aspect);
  du += hdu;
  dv += hdv;
  dv += (walking ? Math.abs(walkSin) * -0.006 : Math.sin(t * 1.65 - 0.5) * 0.004) * headW;

  // 3. Long dark hair locks flanking his face and shoulders
  const hairLeft = smoothstep(0.47, 0.26, u) * smoothstep(0.06, 0.20, v) * smoothstep(0.44, 0.28, v);
  const hairRight = smoothstep(0.62, 0.76, u) * smoothstep(0.06, 0.18, v) * smoothstep(0.32, 0.20, v);
  const hairW = clamp01(hairLeft + hairRight);
  const hairWave =
    Math.sin(t * (2.8 * breeze) - v * 7.2 + u * 3.0) * 0.017 +
    Math.sin(t * (4.6 * breeze) - v * 11.0) * 0.006;
  du += hairWave * breeze * hairW;
  dv += Math.cos(t * (2.4 * breeze) - v * 6.0) * 0.005 * hairW;

  // 4. Crossed arms + hanging wide white sleeves sway softly
  const crossedW = gauss(v, 0.28, 0.085) * gauss(u, 0.58, 0.18);
  dv += (walking ? walkSin * 0.011 : Math.sin(t * 1.65 + 0.3) * 0.007) * crossedW;
  du += (walking ? walkCos * 0.010 : Math.sin(t * 1.15) * 0.005) * crossedW;

  const leftSleeve = gauss(u, 0.34, 0.11) * smoothstep(0.24, 0.44, v) * smoothstep(0.56, 0.45, v);
  const rightSleeve = gauss(u, 0.76, 0.10) * smoothstep(0.24, 0.42, v) * smoothstep(0.54, 0.44, v);
  const sleeveW = clamp01(leftSleeve + rightSleeve);
  du += (Math.sin(t * (2.1 * breeze) - v * 5.0) * 0.019 + (walking ? -walkSin * 0.016 : 0)) * sleeveW;
  dv += Math.cos(t * (1.9 * breeze) - v * 4.5) * 0.009 * sleeveW;

  // 5. Signature xianxia fluttering outer crimson robe & billowing white inner hem
  const outerLeftRobe = smoothstep(0.42, 0.05, u) * smoothstep(0.28, 0.56, v) * smoothstep(0.92, 0.72, v);
  const outerRightRobe = smoothstep(0.69, 0.96, u) * smoothstep(0.28, 0.56, v) * smoothstep(0.92, 0.75, v);
  const innerHemFlare = smoothstep(0.48, 0.78, v) * smoothstep(0.92, 0.76, v) * smoothstep(0.56, 0.16, u);
  const robeW = clamp01(outerLeftRobe + outerRightRobe + innerHemFlare * 0.85);

  const robeWave =
    Math.sin(t * (2.25 * breeze) - v * 4.9 + u * 2.5) * 0.024 +
    Math.sin(t * (3.7 * breeze) - v * 8.2 - u * 1.8) * 0.009;
  const robeLift = Math.cos(t * (2.0 * breeze) - v * 4.2 + u * 2.2) * 0.012;
  const robeDrag = walking ? -0.024 * smoothstep(0.32, 0.82, v) * (0.35 + 0.65 * Math.abs(u - 0.56)) : 0;

  du += (robeWave * breeze + robeDrag) * robeW;
  dv += robeLift * breeze * robeW;

  // 6. Boots / legs — confident stride when walking, planted solidly when idle
  if (walking) {
    const legBand = smoothstep(0.62, 0.78, v);
    const leftBootW = legBand * gauss(u, 0.39, 0.11);
    const rightBootW = legBand * gauss(u, 0.68, 0.11);
    const stride = smoothstep(0.62, 0.96, v);

    du += walkSin * 0.048 * stride * leftBootW;
    dv -= Math.max(0, walkCos) * 0.040 * stride * leftBootW;

    du -= walkSin * 0.048 * stride * rightBootW;
    dv -= Math.max(0, -walkCos) * 0.040 * stride * rightBootW;
  } else {
    // Keep boots planted cleanly on the floor
    const floorPin = smoothstep(0.99, 0.86, v);
    du += Math.sin(t * 0.95) * 0.004 * smoothstep(0.84, 0.35, v) * gauss(u, 0.56, 0.18) * floorPin;
  }

  return [du, dv];
};

export function drawAnimatedHeroine(
  ctx: CanvasRenderingContext2D,
  sprite: ProcessedSprite,
  opts: RigOptions
): void {
  renderRiggedMesh(ctx, sprite, opts, 10, 14, animateHeroineVertex);
}

export function drawAnimatedDad(
  ctx: CanvasRenderingContext2D,
  sprite: ProcessedSprite,
  opts: RigOptions
): void {
  renderRiggedMesh(ctx, sprite, opts, 10, 14, animateDadVertex);
}
