import { drawCharacter } from './drawCharacter';
import { drawDad } from './drawEntities';
import { drawXianxiaHomeScene } from './drawXianxiaHomeScene';
import type { CharacterPhysics, DadState, HairStyle, OutfitPalette, TimeOfDay, UiTheme } from './types';

const INK = '#3B251B';

export type HomeHotspotId = 'wardrobe' | 'bookshelf';

export interface HomeHotspotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function getHomeHotspots(
  width: number,
  height: number
): Record<HomeHotspotId, HomeHotspotRect> {
  const floorY = Math.round(height * 0.67);
  const scale = Math.max(0.55, Math.min(1.05, Math.min(width / 1080, height / 680)));

  const wardrobeX = width >= 600 ? Math.max(92 * scale, width * 0.13) : width * 0.14;
  const wardrobeScale = width >= 600 ? scale * 0.92 : scale * 0.66;
  const wardrobeRect: HomeHotspotRect = {
    x: wardrobeX - 72 * wardrobeScale,
    y: floorY + 6 - 232 * wardrobeScale,
    w: 144 * wardrobeScale,
    h: 232 * wardrobeScale,
  };

  const shelfX = width >= 600 ? Math.min(width - 96 * scale, width * 0.87) : width * 0.86;
  const shelfScale = width >= 600 ? scale * 0.9 : scale * 0.66;
  const bookshelfRect: HomeHotspotRect = {
    x: shelfX - 72 * shelfScale,
    y: floorY + 6 - 228 * shelfScale,
    w: 144 * shelfScale,
    h: 228 * shelfScale,
  };

  return { wardrobe: wardrobeRect, bookshelf: bookshelfRect };
}

function drawFurnitureTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  highlighted: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.font = `700 12px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(text).width;
  const bw = tw + 18;
  const bh = 24;

  ctx.fillStyle = highlighted ? '#C85E54' : 'rgba(255, 252, 245, 0.9)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = highlighted ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = highlighted ? '#FFFDF8' : INK;
  ctx.fillText(text, 0, 0.5);
  ctx.restore();
}

function drawWardrobe(
  ctx: CanvasRenderingContext2D,
  x: number,
  floorY: number,
  scale: number,
  palette: OutfitPalette,
  hovered: boolean
): void {
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(scale, scale);

  if (hovered) {
    const glow = ctx.createRadialGradient(0, -110, 20, 0, -110, 145);
    glow.addColorStop(0, 'rgba(255, 232, 165, 0.55)');
    glow.addColorStop(1, 'rgba(255, 232, 165, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -110, 145, 0, Math.PI * 2);
    ctx.fill();
  }

  // Contact shadow
  ctx.fillStyle = 'rgba(48, 28, 16, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 72, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Feet
  ctx.fillStyle = '#5E3A23';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-56, -12, 18, 14, 4);
  ctx.roundRect(38, -12, 18, 14, 4);
  ctx.fill();
  ctx.stroke();

  // Main wooden armoire body
  ctx.fillStyle = hovered ? '#A87049' : '#94613F';
  ctx.beginPath();
  ctx.roundRect(-62, -214, 124, 204, [14, 14, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Crown molding top
  ctx.fillStyle = '#7C4E30';
  ctx.beginPath();
  ctx.roundRect(-70, -228, 140, 20, [10, 10, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Recessed interior doors
  ctx.fillStyle = '#B8835C';
  ctx.beginPath();
  ctx.roundRect(-50, -196, 46, 170, 6);
  ctx.roundRect(4, -196, 46, 170, 6);
  ctx.fill();
  ctx.stroke();

  // Oval vanity mirror on left door
  ctx.fillStyle = '#DCECF5';
  ctx.beginPath();
  ctx.ellipse(-27, -124, 14, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-31, -134, 4, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Cute outfit peek hanging from a little side hook
  ctx.fillStyle = palette.cape;
  ctx.beginPath();
  ctx.moveTo(27, -158);
  ctx.lineTo(14, -122);
  ctx.quadraticCurveTo(27, -114, 40, -122);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette.ribbon;
  ctx.beginPath();
  ctx.arc(27, -152, 4, 0, Math.PI * 2);
  ctx.fill();

  // Brass knobs
  ctx.fillStyle = '#F6C65B';
  ctx.beginPath();
  ctx.arc(-10, -110, 3.6, 0, Math.PI * 2);
  ctx.arc(10, -110, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bottom drawer
  ctx.fillStyle = '#855436';
  ctx.beginPath();
  ctx.roundRect(-50, -48, 100, 26, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F6C65B';
  ctx.beginPath();
  ctx.arc(0, -35, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

interface InteriorTheme {
  wallTop: string;
  wallBottom: string;
  beam: string;
  beamShade: string;
  floorTop: string;
  floorBottom: string;
  plankLine: string;
  skyTop: string;
  skyBottom: string;
  hillBack: string;
  hillFront: string;
  sunBeam: string;
  rugOuter: string;
  rugInner: string;
  rugTrim: string;
  moteColor: string;
}

const INTERIOR_THEMES: Record<TimeOfDay, InteriorTheme> = {
  day: {
    wallTop: '#F7EBD5',
    wallBottom: '#ECD7B7',
    beam: '#8A5B3C',
    beamShade: '#69432B',
    floorTop: '#C99667',
    floorBottom: '#AE7A4D',
    plankLine: 'rgba(84, 51, 29, 0.25)',
    skyTop: '#9CD2F2',
    skyBottom: '#E6F5FA',
    hillBack: '#8AC282',
    hillFront: '#6FAD64',
    sunBeam: 'rgba(255, 245, 198, 0.22)',
    rugOuter: '#C85E54',
    rugInner: '#F4DFBD',
    rugTrim: '#E2B45B',
    moteColor: '#FFF9DE',
  },
  sunset: {
    wallTop: '#DEC2AA',
    wallBottom: '#C79F84',
    beam: '#6E452E',
    beamShade: '#4E2F1E',
    floorTop: '#9E6E47',
    floorBottom: '#7E5334',
    plankLine: 'rgba(54, 30, 18, 0.3)',
    skyTop: '#6C699A',
    skyBottom: '#F5B88E',
    hillBack: '#7A8C64',
    hillFront: '#5D724B',
    sunBeam: 'rgba(255, 196, 128, 0.2)',
    rugOuter: '#A44842',
    rugInner: '#E9CDA6',
    rugTrim: '#E0A44B',
    moteColor: '#FFE4B5',
  },
};

function drawArchedWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: InteriorTheme,
  time: number,
  isSunset: boolean
): void {
  const r = w * 0.5;
  ctx.save();

  // Soft outer frame shadow
  ctx.fillStyle = 'rgba(66, 38, 22, 0.14)';
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 8, w + 20, h + 22, [r + 10, r + 10, 6, 6]);
  ctx.fill();

  // Clip exterior meadow scene inside arched window
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();

  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Sun or warm low sunset glow
  ctx.fillStyle = isSunset ? '#FFD282' : '#FFF7C8';
  ctx.beginPath();
  ctx.arc(x + w * 0.68, y + h * (isSunset ? 0.56 : 0.34), w * 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Drifting fluffy clouds
  const drift = (time * 8) % (w + 60);
  ctx.fillStyle = isSunset ? 'rgba(255, 228, 206, 0.72)' : 'rgba(255, 255, 255, 0.88)';
  for (let i = 0; i < 2; i++) {
    const cx = x - 30 + ((drift + i * w * 0.62) % (w + 60));
    const cy = y + h * (0.26 + i * 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy - 4, 16, 0, Math.PI * 2);
    ctx.arc(cx + 26, cy + 1, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling distant meadow hills
  ctx.fillStyle = theme.hillBack;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h);
  ctx.quadraticCurveTo(x + w * 0.32, y + h * 0.52, x + w * 0.78, y + h * 0.74);
  ctx.quadraticCurveTo(x + w * 0.94, y + h * 0.82, x + w + 10, y + h * 0.66);
  ctx.lineTo(x + w + 10, y + h + 10);
  ctx.lineTo(x - 10, y + h + 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = theme.hillFront;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h);
  ctx.quadraticCurveTo(x + w * 0.56, y + h * 0.62, x + w + 10, y + h * 0.8);
  ctx.lineTo(x + w + 10, y + h + 10);
  ctx.lineTo(x - 10, y + h + 10);
  ctx.closePath();
  ctx.fill();

  // Soft tiny river ribbon outside
  ctx.fillStyle = isSunset ? '#608FA8' : '#6CB7D9';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.18, y + h);
  ctx.quadraticCurveTo(x + w * 0.45, y + h * 0.82, x + w * 0.58, y + h * 0.72);
  ctx.quadraticCurveTo(x + w * 0.65, y + h * 0.82, x + w * 0.46, y + h);
  ctx.closePath();
  ctx.fill();

  // Swaying leafy treetop peeking at left corner
  const sway = Math.sin(time * 1.4) * 3;
  ctx.fillStyle = isSunset ? '#4D6B42' : '#538E4C';
  ctx.beginPath();
  ctx.arc(x + 16 + sway, y + h * 0.82, 22, 0, Math.PI * 2);
  ctx.arc(x + 34 + sway * 0.7, y + h * 0.9, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Wooden window muntin crossbars
  ctx.strokeStyle = theme.beam;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y + 2);
  ctx.lineTo(x + w * 0.5, y + h);
  ctx.moveTo(x + 2, y + h * 0.56);
  ctx.lineTo(x + w - 2, y + h * 0.56);
  ctx.stroke();

  // Window frame arch
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = theme.beam;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Cozy wooden window sill with a tiny potted flower
  ctx.fillStyle = '#9C6843';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x - 14, y + h - 4, w + 28, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Little terracotta pot on sill
  const px = x + w * 0.76;
  const py = y + h - 4;
  ctx.fillStyle = '#C96B4B';
  ctx.beginPath();
  ctx.moveTo(px - 10, py - 14);
  ctx.lineTo(px + 10, py - 14);
  ctx.lineTo(px + 8, py);
  ctx.lineTo(px - 8, py);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Sprout leaves & daisy
  ctx.fillStyle = '#5C9B4E';
  ctx.beginPath();
  ctx.ellipse(px - 5, py - 20, 7, 4, -0.5, 0, Math.PI * 2);
  ctx.ellipse(px + 5, py - 20, 7, 4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF7DE';
  ctx.beginPath();
  ctx.arc(px, py - 28, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F5B935';
  ctx.beginPath();
  ctx.arc(px, py - 28, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Soft tied fabric curtains on both sides
  ctx.fillStyle = isSunset ? '#E9B99F' : '#FCECD8';
  ctx.strokeStyle = '#B89578';
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    const edge = side < 0 ? x - 2 : x + w + 2;
    ctx.beginPath();
    ctx.moveTo(edge, y + r * 0.6);
    ctx.quadraticCurveTo(edge - side * 26, y + h * 0.45, edge - side * 12, y + h * 0.62);
    ctx.quadraticCurveTo(edge - side * 28, y + h * 0.85, edge - side * 6, y + h + 4);
    ctx.lineTo(edge + side * 20, y + h + 4);
    ctx.quadraticCurveTo(edge + side * 16, y + h * 0.5, edge + side * 16, y + r * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawFireplace(
  ctx: CanvasRenderingContext2D,
  x: number,
  floorY: number,
  scale: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(scale, scale);

  // Soft floor firelight pool
  const flicker = 0.92 + Math.sin(time * 9.5) * 0.05 + Math.sin(time * 17) * 0.03;
  const floorGlow = ctx.createRadialGradient(0, 10, 10, 0, 10, 160 * flicker);
  floorGlow.addColorStop(0, 'rgba(255, 164, 72, 0.34)');
  floorGlow.addColorStop(1, 'rgba(255, 164, 72, 0)');
  ctx.fillStyle = floorGlow;
  ctx.beginPath();
  ctx.ellipse(0, 16, 160 * flicker, 46 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chimney column above mantel
  ctx.fillStyle = '#C9BBA8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-62, -260, 124, 150, 6);
  ctx.fill();
  ctx.stroke();

  // Stone hearth base body
  ctx.fillStyle = '#B8A895';
  ctx.beginPath();
  ctx.roundRect(-84, -124, 168, 124, [12, 12, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Cozy brick texture blocks
  ctx.fillStyle = '#A69581';
  for (const [bx, by, bw, bh] of [
    [-70, -106, 30, 16],
    [40, -96, 32, 16],
    [-68, -62, 26, 18],
    [42, -52, 28, 18],
    [-46, -24, 24, 14],
    [22, -22, 26, 14],
  ]) {
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 4);
    ctx.fill();
  }

  // Dark arched firebox opening
  ctx.fillStyle = '#33241F';
  ctx.beginPath();
  ctx.moveTo(-48, 0);
  ctx.lineTo(-48, -56);
  ctx.arc(0, -56, 48, Math.PI, 0, false);
  ctx.lineTo(48, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm inner glow inside firebox
  const inner = ctx.createRadialGradient(0, -24, 6, 0, -34, 52 * flicker);
  inner.addColorStop(0, 'rgba(255, 200, 92, 0.72)');
  inner.addColorStop(1, 'rgba(255, 110, 42, 0)');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.arc(0, -34, 52 * flicker, 0, Math.PI * 2);
  ctx.fill();

  // Little stacked wooden logs
  ctx.fillStyle = '#6E452A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-28, -14, 56, 12, 6);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.rotate(-0.22);
  ctx.beginPath();
  ctx.roundRect(-20, -22, 46, 11, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Dancing stylized flames
  const f1 = Math.sin(time * 8.2) * 4;
  const f2 = Math.cos(time * 11.4) * 3.5;
  ctx.fillStyle = '#F26B2E';
  ctx.beginPath();
  ctx.moveTo(-22, -12);
  ctx.quadraticCurveTo(-18, -56 + f1, 0, -68 + f2);
  ctx.quadraticCurveTo(22, -52 - f1, 22, -12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFB636';
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.quadraticCurveTo(-10, -40 - f2, 0, -50 + f1);
  ctx.quadraticCurveTo(12, -38 + f2, 14, -12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFF2A6';
  ctx.beginPath();
  ctx.ellipse(0, -20, 7.5, 12 + f1 * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden mantel shelf
  ctx.fillStyle = '#8F5F3D';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-96, -138, 192, 18, 6);
  ctx.fill();
  ctx.stroke();

  // Warm lantern on mantel
  ctx.fillStyle = '#FFE278';
  ctx.beginPath();
  ctx.roundRect(-72, -168, 22, 28, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5C4332';
  ctx.beginPath();
  ctx.roundRect(-75, -173, 28, 7, 3);
  ctx.fill();
  ctx.stroke();

  // Small framed forest drawing on mantel
  ctx.fillStyle = '#FFF8E8';
  ctx.strokeStyle = '#734B30';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, -184, 52, 44, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8CC278';
  ctx.fillRect(18, -162, 44, 18);
  ctx.fillStyle = '#D96452';
  ctx.beginPath();
  ctx.moveTo(32, -158);
  ctx.lineTo(42, -170);
  ctx.lineTo(52, -158);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawBookshelfAndTeaTable(
  ctx: CanvasRenderingContext2D,
  rightX: number,
  floorY: number,
  scale: number,
  time: number,
  hovered: boolean,
  showTable: boolean
): void {
  // Cute wooden bookshelf behind right side
  ctx.save();
  ctx.translate(rightX, floorY);
  ctx.scale(scale, scale);

  if (hovered) {
    const glow = ctx.createRadialGradient(0, -110, 20, 0, -110, 145);
    glow.addColorStop(0, 'rgba(255, 232, 165, 0.55)');
    glow.addColorStop(1, 'rgba(255, 232, 165, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -110, 145, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = hovered ? '#9E6B46' : '#8A5B3A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-64, -220, 128, 220, [10, 10, 3, 3]);
  ctx.fill();
  ctx.stroke();

  const colors = ['#D96452', '#5A92A8', '#E5A92E', '#679964', '#8F6FA8', '#D98E54'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = -196 + shelf * 66;
    ctx.fillStyle = '#593A25';
    ctx.beginPath();
    ctx.roundRect(-52, sy, 104, 52, 4);
    ctx.fill();

    // Row of cozy pastel books
    let bx = -46;
    for (let i = 0; i < 6; i++) {
      const bw = 12 + ((i + shelf) % 2) * 3;
      const bh = 32 + ((i * 5 + shelf * 3) % 13);
      ctx.fillStyle = colors[(i + shelf * 2) % colors.length];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx, sy + 50 - bh, bw, bh, 2);
      ctx.fill();
      ctx.stroke();
      bx += bw + 3;
    }
  }
  ctx.restore();

  if (!showTable) return;

  // Small round tea table beside bookshelf
  ctx.save();
  ctx.translate(rightX - 118 * scale, floorY + 8 * scale);
  ctx.scale(scale, scale);

  // Legs
  ctx.strokeStyle = '#6E4529';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -42);
  ctx.lineTo(-34, 4);
  ctx.moveTo(26, -42);
  ctx.lineTo(34, 4);
  ctx.stroke();

  // Table top
  ctx.fillStyle = '#A66E45';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, -44, 46, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute steaming teacup
  ctx.fillStyle = '#FFF9EE';
  ctx.beginPath();
  ctx.roundRect(-22, -62, 18, 16, [2, 2, 7, 7]);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#FFF9EE';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-4, -55, 4, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Rising warm steam curl
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.72)';
  ctx.lineWidth = 2;
  const steam = Math.sin(time * 2.5) * 4;
  ctx.beginPath();
  ctx.moveTo(-13, -68);
  ctx.quadraticCurveTo(-18 + steam, -78, -11 - steam * 0.5, -88);
  ctx.stroke();

  // Red berry plate
  ctx.fillStyle = '#FFF8EC';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(16, -45, 14, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const [bx, by] of [[11, -48], [18, -50], [22, -47]]) {
    ctx.fillStyle = '#E04D5E';
    ctx.beginPath();
    ctx.arc(bx, by, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

interface HomeBackdropCache {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  dpr: number;
  timeOfDay: TimeOfDay;
}

let homeBackdropCache: HomeBackdropCache | null = null;

function getHomeBackdrop(
  width: number,
  height: number,
  dpr: number,
  timeOfDay: TimeOfDay,
  theme: InteriorTheme,
  floorY: number,
  scale: number
): HTMLCanvasElement {
  if (
    homeBackdropCache &&
    homeBackdropCache.width === width &&
    homeBackdropCache.height === height &&
    homeBackdropCache.dpr === dpr &&
    homeBackdropCache.timeOfDay === timeOfDay
  ) {
    return homeBackdropCache.canvas;
  }

  const canvas = homeBackdropCache?.canvas ?? document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  const c = canvas.getContext('2d');
  if (!c) return canvas;

  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const isSunset = timeOfDay === 'sunset';

  // 1. Cozy plaster cottage wall
  const wallGrad = c.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, theme.wallTop);
  wallGrad.addColorStop(1, theme.wallBottom);
  c.fillStyle = wallGrad;
  c.fillRect(0, 0, width, floorY);

  // Subtle vertical wood wainscoting along lower wall
  const wainscotY = floorY - Math.round(92 * scale);
  c.fillStyle = isSunset ? 'rgba(92, 56, 36, 0.12)' : 'rgba(138, 91, 60, 0.1)';
  c.fillRect(0, wainscotY, width, floorY - wainscotY);
  c.strokeStyle = 'rgba(92, 58, 36, 0.14)';
  c.lineWidth = 1.5;
  for (let wx = 0; wx < width; wx += 42 * scale) {
    c.beginPath();
    c.moveTo(wx, wainscotY);
    c.lineTo(wx, floorY);
    c.stroke();
  }
  c.fillStyle = theme.beam;
  c.fillRect(0, wainscotY - 5, width, 7);

  // Top ceiling timber beam
  c.fillStyle = theme.beam;
  c.fillRect(0, 0, width, Math.round(18 * scale));
  c.fillStyle = theme.beamShade;
  c.fillRect(0, Math.round(14 * scale), width, 4);

  // 2. Warm wooden plank floor
  const floorGrad = c.createLinearGradient(0, floorY, 0, height);
  floorGrad.addColorStop(0, theme.floorTop);
  floorGrad.addColorStop(1, theme.floorBottom);
  c.fillStyle = floorGrad;
  c.fillRect(0, floorY, width, height - floorY);

  // Baseboard molding
  c.fillStyle = theme.beam;
  c.fillRect(0, floorY - 6, width, 12);
  c.fillStyle = INK;
  c.fillRect(0, floorY - 7, width, 2);

  // Perspective plank lines
  c.strokeStyle = theme.plankLine;
  c.lineWidth = 1.5;
  for (let py = floorY + 28 * scale; py < height; py += 34 * scale) {
    c.beginPath();
    c.moveTo(0, py);
    c.lineTo(width, py);
    c.stroke();
  }
  for (let i = -6; i <= 6; i++) {
    c.beginPath();
    c.moveTo(width * 0.5 + i * 95 * scale, floorY + 6);
    c.lineTo(width * 0.5 + i * 175 * scale, height);
    c.stroke();
  }

  homeBackdropCache = { canvas, width, height, dpr, timeOfDay };
  return canvas;
}

export function drawHomeScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: OutfitPalette,
  hairStyle: HairStyle,
  timeOfDay: TimeOfDay,
  time: number,
  hoveredHotspot: HomeHotspotId | null = null,
  uiTheme: UiTheme = 'xianxia'
): void {
  if (uiTheme === 'xianxia') {
    drawXianxiaHomeScene(ctx, width, height, palette, hairStyle, timeOfDay, time, hoveredHotspot);
    return;
  }

  const isSunset = timeOfDay === 'sunset';
  const theme = INTERIOR_THEMES[timeOfDay];
  const floorY = Math.round(height * 0.67);
  const scale = Math.max(0.55, Math.min(1.05, Math.min(width / 1080, height / 680)));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // 1-2. Blit cached static walls, wainscot, ceiling beam, and wooden floor
  const backdrop = getHomeBackdrop(width, height, dpr, timeOfDay, theme, floorY, scale);
  ctx.drawImage(backdrop, 0, 0, width, height);



  // 3. Arched cottage window centered behind the girl
  const winW = Math.round(Math.min(220 * scale, width * 0.34));
  const winH = Math.round(winW * 1.08);
  const winX = width * 0.5 - winW * 0.5;
  const winY = Math.max(46 * scale, floorY - winH - 78 * scale);
  drawArchedWindow(ctx, winX, winY, winW, winH, theme, time, isSunset);

  // Diagonal sunlit window beam streaming softly across the room
  ctx.save();
  ctx.fillStyle = theme.sunBeam;
  ctx.beginPath();
  ctx.moveTo(winX + 12, winY + 28);
  ctx.lineTo(winX + winW - 8, winY + 28);
  ctx.lineTo(winX + winW + 170 * scale, height);
  ctx.lineTo(winX - 40 * scale, height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Interactive Wardrobe (left), cozy Fireplace (wide screens), and Bookshelf (right)
  if (width >= 600) {
    const wardrobeX = Math.max(92 * scale, width * 0.13);
    const shelfX = Math.min(width - 96 * scale, width * 0.87);

    if (width >= 980) {
      drawFireplace(ctx, width * 0.305, floorY + 6, scale * 0.82, time);
    }

    drawWardrobe(ctx, wardrobeX, floorY + 6, scale * 0.92, palette, hoveredHotspot === 'wardrobe');
    drawBookshelfAndTeaTable(
      ctx,
      shelfX,
      floorY + 6,
      scale * 0.9,
      time,
      hoveredHotspot === 'bookshelf',
      width >= 820
    );

    drawFurnitureTag(
      ctx,
      wardrobeX,
      floorY - 232 * scale * 0.92,
      'Phòng thay đồ',
      hoveredHotspot === 'wardrobe'
    );
    drawFurnitureTag(
      ctx,
      shelfX,
      floorY - 224 * scale * 0.9,
      'Kệ sách',
      hoveredHotspot === 'bookshelf'
    );
  } else {
    const wardrobeX = width * 0.14;
    const shelfX = width * 0.86;
    drawWardrobe(ctx, wardrobeX, floorY + 6, scale * 0.66, palette, hoveredHotspot === 'wardrobe');
    drawBookshelfAndTeaTable(
      ctx,
      shelfX,
      floorY + 6,
      scale * 0.66,
      time,
      hoveredHotspot === 'bookshelf',
      false
    );
  }

  // 5. Braided oval cozy rug anchoring the center living room
  const rugX = width * 0.5;
  const rugY = floorY + 58 * scale;
  const rugRX = Math.min(230 * scale, width * 0.42);
  const rugRY = 46 * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(48, 28, 16, 0.2)';
  ctx.beginPath();
  ctx.ellipse(rugX, rugY + 5, rugRX + 4, rugRY + 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.rugOuter;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(rugX, rugY, rugRX, rugRY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = theme.rugTrim;
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.ellipse(rugX, rugY, rugRX - 14 * scale, rugRY - 8 * scale, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = theme.rugInner;
  ctx.beginPath();
  ctx.ellipse(rugX, rugY, rugRX * 0.68, rugRY * 0.66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 6. Live Dad standing warmly beside the girl waving gently!
  const dadState: DadState = {
    active: true,
    walking: false,
    gx: 0,
    gy: 0,
    targetGX: 0,
    targetGY: 0,
    path: [],
    stepFrom: { gx: 0, gy: 0 },
    stepTo: { gx: 0, gy: 0 },
    stepTimer: 0,
    facing: 1,
    phase: 0,
  };
  const charBaseY = rugY + 8 * scale;
  if (width >= 480) {
    drawDad(ctx, rugX - 88 * scale, charBaseY - 2 * scale, dadState, scale * 1.15, time, false, 'cute');
  }

  // 7. Live Chibi little girl standing peacefully inside her cozy cottage
  const blinkCycle = time % 3.6;
  const girlState: CharacterPhysics = {
    gx: 0,
    gy: 0,
    facing: width >= 480 ? -1 : 1,
    moving: false,
    animState: 'idle',
    phase: 0,
    blinkTimer: 1,
    blinkDuration: blinkCycle > 3.46 ? 0.13 : 0,
    stepSoundCooldown: 0,
    pigtailAngle: 0,
    pigtailVel: 0,
    hopZ: 0,
    scared: false,
  };
  drawCharacter(ctx, rugX + (width >= 480 ? 44 * scale : 0), charBaseY, girlState, palette, hairStyle, scale * 0.96, time, 'cute');

  // 8. Soft floating dust motes catching sunlight in the cozy room
  ctx.save();
  ctx.fillStyle = theme.moteColor;
  for (let i = 0; i < 16; i++) {
    const mx =
      ((Math.sin(i * 78.233) * 0.5 + 0.5) * width + Math.sin(time * 0.45 + i * 1.7) * 28) % width;
    const my =
      (winY + ((Math.cos(i * 19.13) * 0.5 + 0.5) * (height - winY - 40)) + time * (6 + (i % 4) * 2)) %
      height;
    const alpha = 0.25 + (Math.sin(time * 1.8 + i * 2.1) + 1) * 0.28;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 + (i % 3) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
