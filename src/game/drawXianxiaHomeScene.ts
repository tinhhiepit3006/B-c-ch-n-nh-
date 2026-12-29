import { drawCharacter } from './drawCharacter';
import { drawDad } from './drawEntities';
import type { HomeHotspotId } from './drawHomeScene';
import type { CharacterPhysics, DadState, HairStyle, OutfitPalette, TimeOfDay } from './types';

let xianxiaBackdropCanvas: HTMLCanvasElement | null = null;
let xianxiaBackdropKey = '';

function getXianxiaBackdrop(
  width: number,
  height: number,
  dpr: number,
  timeOfDay: TimeOfDay,
  floorY: number,
  scale: number
): HTMLCanvasElement {
  const key = `${width}x${height}@${dpr}|${timeOfDay}`;
  if (xianxiaBackdropCanvas && xianxiaBackdropKey === key) {
    return xianxiaBackdropCanvas;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  const c = canvas.getContext('2d');
  if (c) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const isNight = timeOfDay === 'sunset';

    // Wall backdrop: warm plum-paper lacquer in day/dusk, deep obsidian-indigo at night
    const wallGrad = c.createLinearGradient(0, 0, 0, floorY);
    if (isNight) {
      wallGrad.addColorStop(0, '#171225');
      wallGrad.addColorStop(0.55, '#251B35');
      wallGrad.addColorStop(1, '#1E1529');
    } else {
      wallGrad.addColorStop(0, '#3D2B3D');
      wallGrad.addColorStop(0.55, '#593A48');
      wallGrad.addColorStop(1, '#3B2631');
    }
    c.fillStyle = wallGrad;
    c.fillRect(0, 0, width, floorY);

    // Subtle shoji / lattice side panels
    c.strokeStyle = isNight ? 'rgba(217, 179, 108, 0.14)' : 'rgba(235, 196, 132, 0.18)';
    c.lineWidth = 1.2;
    const panelStep = Math.max(36, Math.round(64 * scale));
    for (let x = 0; x < width; x += panelStep) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, floorY);
      c.stroke();
    }
    for (let y = 0; y < floorY; y += Math.round(78 * scale)) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(width, y);
      c.stroke();
    }

    // Upper lacquered ceiling beam with gold inlay
    const beamH = Math.round(34 * scale);
    c.fillStyle = isNight ? '#110D1B' : '#26171F';
    c.fillRect(0, 0, width, beamH);
    c.fillStyle = 'rgba(217, 179, 108, 0.52)';
    c.fillRect(0, beamH - 2, width, 2);

    // Wainscot baseboard strip
    c.fillStyle = isNight ? '#160F20' : '#2B1A22';
    c.fillRect(0, floorY - 38 * scale, width, 38 * scale);
    c.fillStyle = 'rgba(217, 179, 108, 0.42)';
    c.fillRect(0, floorY - 38 * scale, width, 2);
    c.fillRect(0, floorY - 2, width, 2);

    // Flanking carved vermilion lacquered pillars
    const pillarW = Math.round(Math.max(18, 28 * scale));
    const pillarPositions = [width * 0.24, width * 0.76 - pillarW];
    if (width >= 680) {
      for (const px of pillarPositions) {
        const pGrad = c.createLinearGradient(px, 0, px + pillarW, 0);
        pGrad.addColorStop(0, '#3D131A');
        pGrad.addColorStop(0.42, '#7D222D');
        pGrad.addColorStop(0.75, '#591822');
        pGrad.addColorStop(1, '#2D0D13');
        c.fillStyle = pGrad;
        c.fillRect(px, 0, pillarW, floorY + 8);
        c.fillStyle = 'rgba(227, 187, 110, 0.65)';
        c.fillRect(px + 2, floorY - 46 * scale, pillarW - 4, 4);
        c.fillRect(px + 2, beamH + 4, pillarW - 4, 3);
      }
    }

    // Dark polished mahogany floor planks
    const floorGrad = c.createLinearGradient(0, floorY, 0, height);
    if (isNight) {
      floorGrad.addColorStop(0, '#1D1528');
      floorGrad.addColorStop(0.45, '#15101E');
      floorGrad.addColorStop(1, '#0F0A16');
    } else {
      floorGrad.addColorStop(0, '#3A252E');
      floorGrad.addColorStop(0.5, '#2A1A22');
      floorGrad.addColorStop(1, '#1E1218');
    }
    c.fillStyle = floorGrad;
    c.fillRect(0, floorY, width, height - floorY);

    // Perspective plank lines
    c.strokeStyle = isNight ? 'rgba(217, 179, 108, 0.08)' : 'rgba(235, 198, 145, 0.1)';
    c.lineWidth = 1.2;
    for (let i = -8; i <= 8; i++) {
      c.beginPath();
      c.moveTo(width * 0.5 + i * 72 * scale, floorY);
      c.lineTo(width * 0.5 + i * 175 * scale, height);
      c.stroke();
    }
    for (let py = floorY + 26 * scale; py < height; py += 34 * scale) {
      c.beginPath();
      c.moveTo(0, py);
      c.lineTo(width, py);
      c.stroke();
    }

    // Gold shimmer divider along floor edge
    c.fillStyle = 'rgba(217, 179, 108, 0.35)';
    c.fillRect(0, floorY, width, 2);
  }

  xianxiaBackdropCanvas = canvas;
  xianxiaBackdropKey = key;
  return canvas;
}

function drawMoonGateWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  time: number,
  isNight: boolean
): void {
  ctx.save();

  // Outer carved gold ring shadow & halo
  const outerGlow = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.48);
  outerGlow.addColorStop(0, isNight ? 'rgba(210, 195, 255, 0.24)' : 'rgba(255, 208, 198, 0.26)');
  outerGlow.addColorStop(1, 'rgba(255, 208, 198, 0)');
  ctx.fillStyle = outerGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.48, 0, Math.PI * 2);
  ctx.fill();

  // Clip inside moon gate circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Sky gradient inside moon gate
  const skyGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  if (isNight) {
    skyGrad.addColorStop(0, '#131633');
    skyGrad.addColorStop(0.55, '#2E2B57');
    skyGrad.addColorStop(1, '#61416B');
  } else {
    skyGrad.addColorStop(0, '#3D4873');
    skyGrad.addColorStop(0.52, '#A1687D');
    skyGrad.addColorStop(1, '#F2C0AF');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Subtle stars
  ctx.fillStyle = '#FFF9E8';
  for (let i = 0; i < 16; i++) {
    const sx = cx + Math.sin(i * 41.7) * r * 0.82;
    const sy = cy - r * 0.1 + Math.cos(i * 19.3) * r * 0.65;
    const twinkle = 0.25 + (Math.sin(time * 2.1 + i * 1.7) + 1) * 0.32;
    ctx.globalAlpha = isNight ? twinkle : twinkle * 0.45;
    ctx.beginPath();
    ctx.arc(sx, sy, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Radiant full moon
  const moonX = cx + r * 0.26;
  const moonY = cy - r * 0.22;
  const moonR = r * 0.34;
  const mGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.6, moonX, moonY, moonR * 2.2);
  mGlow.addColorStop(0, isNight ? 'rgba(255, 248, 224, 0.55)' : 'rgba(255, 242, 224, 0.5)');
  mGlow.addColorStop(1, 'rgba(255, 242, 224, 0)');
  ctx.fillStyle = mGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR * 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isNight ? '#FFF8E5' : '#FFF4DC';
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();

  // Layered misty ink-wash mountains
  ctx.fillStyle = isNight ? '#241F3E' : '#57435F';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy + r * 0.28);
  ctx.quadraticCurveTo(cx - r * 0.36, cy - r * 0.08, cx + r * 0.14, cy + r * 0.34);
  ctx.quadraticCurveTo(cx + r * 0.58, cy + r * 0.04, cx + r, cy + r * 0.38);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isNight ? '#19142B' : '#3C2B42';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy + r * 0.52);
  ctx.quadraticCurveTo(cx - r * 0.2, cy + r * 0.22, cx + r * 0.35, cy + r * 0.55);
  ctx.quadraticCurveTo(cx + r * 0.72, cy + r * 0.35, cx + r, cy + r * 0.62);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();

  // Swaying ink cherry blossom branch draping over the upper-left arc
  const sway = Math.sin(time * 1.1) * 0.035;
  ctx.save();
  ctx.translate(cx - r * 0.96, cy - r * 0.36);
  ctx.rotate(sway);
  ctx.strokeStyle = '#2A1822';
  ctx.lineWidth = Math.max(3, r * 0.045);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(r * 0.48, -r * 0.08, r * 0.86, r * 0.14);
  ctx.moveTo(r * 0.44, -r * 0.03);
  ctx.quadraticCurveTo(r * 0.56, -r * 0.28, r * 0.74, -r * 0.32);
  ctx.stroke();

  const blossoms: Array<[number, number, number]> = [
    [0.24, -0.02, 0.075],
    [0.42, -0.08, 0.085],
    [0.56, -0.22, 0.07],
    [0.69, -0.28, 0.065],
    [0.62, 0.04, 0.09],
    [0.82, 0.12, 0.075],
    [0.34, 0.07, 0.06],
  ];
  for (const [bx, by, br] of blossoms) {
    ctx.fillStyle = '#FFD3DE';
    ctx.beginPath();
    ctx.arc(r * bx, r * by, r * br, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F28BA4';
    ctx.beginPath();
    ctx.arc(r * bx + r * 0.015, r * by + r * 0.01, r * br * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Soft mist band at bottom of moon gate
  const mist = ctx.createLinearGradient(cx, cy + r * 0.4, cx, cy + r);
  mist.addColorStop(0, 'rgba(255, 224, 232, 0)');
  mist.addColorStop(1, isNight ? 'rgba(130, 95, 148, 0.34)' : 'rgba(255, 218, 212, 0.42)');
  ctx.fillStyle = mist;
  ctx.fillRect(cx - r, cy + r * 0.4, r * 2, r * 0.6);

  ctx.restore(); // end clip

  // Ornate carved wooden & antique gold moon gate frame
  ctx.strokeStyle = '#3B1921';
  ctx.lineWidth = Math.max(8, r * 0.09);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#D9B36C';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawSilkLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  scale: number,
  time: number,
  phaseOffset: number
): void {
  const sway = Math.sin(time * 1.45 + phaseOffset) * 0.085;
  ctx.save();
  ctx.translate(x, topY);
  ctx.rotate(sway);
  ctx.scale(scale, scale);

  // Cord
  ctx.strokeStyle = '#D9B36C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 28);
  ctx.stroke();

  // Warm ambient glow
  const flicker = 0.92 + Math.sin(time * 3.8 + phaseOffset) * 0.08;
  const glow = ctx.createRadialGradient(0, 48, 6, 0, 48, 68 * flicker);
  glow.addColorStop(0, 'rgba(255, 198, 128, 0.48)');
  glow.addColorStop(0.55, 'rgba(235, 92, 86, 0.16)');
  glow.addColorStop(1, 'rgba(235, 92, 86, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 48, 68 * flicker, 0, Math.PI * 2);
  ctx.fill();

  // Crimson lantern body
  const lGrad = ctx.createRadialGradient(-4, 44, 2, 0, 48, 24);
  lGrad.addColorStop(0, '#FFB87A');
  lGrad.addColorStop(0.55, '#D13B42');
  lGrad.addColorStop(1, '#7A1A22');
  ctx.fillStyle = lGrad;
  ctx.strokeStyle = '#3B1519';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 48, 18, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Top & bottom gold caps
  ctx.fillStyle = '#D9B36C';
  ctx.fillRect(-10, 25, 20, 6);
  ctx.fillRect(-9, 67, 18, 5);

  // Flowing golden tassel
  ctx.strokeStyle = '#D9B36C';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 72);
  ctx.lineTo(Math.sin(time * 2.2 + phaseOffset) * 4, 92);
  ctx.stroke();

  ctx.restore();
}

function drawLacquerTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  highlighted: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.font = `600 12px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(text).width;
  const bw = tw + 20;
  const bh = 25;

  ctx.fillStyle = highlighted ? '#B62E3A' : 'rgba(27, 22, 40, 0.88)';
  ctx.strokeStyle = highlighted ? '#F3D28B' : '#C9A462';
  ctx.lineWidth = highlighted ? 2 : 1.4;
  ctx.beginPath();
  ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FAF2E6';
  ctx.fillText(text, 0, 0.5);
  ctx.restore();
}

function drawLacquerWardrobe(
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
    const glow = ctx.createRadialGradient(0, -110, 18, 0, -110, 148);
    glow.addColorStop(0, 'rgba(235, 195, 118, 0.45)');
    glow.addColorStop(1, 'rgba(235, 195, 118, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -110, 148, 0, Math.PI * 2);
    ctx.fill();
  }

  // Contact shadow
  ctx.fillStyle = 'rgba(8, 6, 16, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 72, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark lacquered armoire body
  ctx.fillStyle = hovered ? '#4C2029' : '#3B1921';
  ctx.strokeStyle = '#D9B36C';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-62, -214, 124, 204, [12, 12, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Crown eave roof
  ctx.fillStyle = '#241016';
  ctx.beginPath();
  ctx.moveTo(-72, -210);
  ctx.lineTo(72, -210);
  ctx.lineTo(62, -228);
  ctx.lineTo(-62, -228);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner silk doors tinted subtly with active outfit color
  ctx.fillStyle = palette.capeShade;
  ctx.strokeStyle = 'rgba(217, 179, 108, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-52, -196, 48, 168);
  ctx.strokeRect(-52, -196, 48, 168);
  ctx.fillRect(4, -196, 48, 168);
  ctx.strokeRect(4, -196, 48, 168);

  // Brass medallion lock plate
  ctx.fillStyle = '#E6C27A';
  ctx.beginPath();
  ctx.arc(0, -112, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2D141A';
  ctx.beginPath();
  ctx.arc(0, -112, 4, 0, Math.PI * 2);
  ctx.fill();

  // Base feet
  ctx.fillStyle = '#1E0D12';
  ctx.fillRect(-56, -12, 16, 14);
  ctx.fillRect(40, -12, 16, 14);

  ctx.restore();
}

function drawScrollShelf(
  ctx: CanvasRenderingContext2D,
  x: number,
  floorY: number,
  scale: number,
  time: number,
  hovered: boolean
): void {
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(scale, scale);

  if (hovered) {
    const glow = ctx.createRadialGradient(0, -108, 18, 0, -108, 146);
    glow.addColorStop(0, 'rgba(235, 195, 118, 0.45)');
    glow.addColorStop(1, 'rgba(235, 195, 118, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -108, 146, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(8, 6, 16, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 72, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Antique carved wood bookcase
  ctx.fillStyle = hovered ? '#3C2733' : '#2C1D27';
  ctx.strokeStyle = '#D9B36C';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-62, -210, 124, 206, [10, 10, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Shelves
  const shelfYs = [-158, -108, -58];
  const scrollColors = ['#E5D2AA', '#C94B4B', '#5E9B84', '#7C6FB0', '#D9A74A'];
  shelfYs.forEach((sy, row) => {
    ctx.fillStyle = '#1B1118';
    ctx.fillRect(-54, sy - 40, 108, 40);
    ctx.strokeStyle = 'rgba(217, 179, 108, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-54, sy);
    ctx.lineTo(54, sy);
    ctx.stroke();

    // Vertical bamboo books & rolled scrolls
    for (let i = 0; i < 6; i++) {
      const bx = -46 + i * 16;
      const bh = 26 + ((i + row) % 3) * 4;
      ctx.fillStyle = scrollColors[(i + row * 2) % scrollColors.length];
      ctx.fillRect(bx, sy - bh - 2, 11, bh);
      ctx.fillStyle = 'rgba(255, 240, 205, 0.4)';
      ctx.fillRect(bx + 2, sy - bh + 2, 2, bh - 6);
    }
  });

  // Glowing jade incense wisp on bottom shelf
  ctx.fillStyle = '#4B8270';
  ctx.beginPath();
  ctx.ellipse(0, -14, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 224, 185, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(Math.sin(time * 2) * 8, -36, Math.cos(time * 1.4) * 6, -48);
  ctx.stroke();

  ctx.restore();
}

export function drawXianxiaHomeScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: OutfitPalette,
  hairStyle: HairStyle,
  timeOfDay: TimeOfDay,
  time: number,
  hoveredHotspot: HomeHotspotId | null = null
): void {
  const isNight = timeOfDay === 'sunset';
  const floorY = Math.round(height * 0.67);
  const scale = Math.max(0.55, Math.min(1.05, Math.min(width / 1080, height / 680)));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // 1. Cached static lacquer pavilion interior & mahogany floor
  const backdrop = getXianxiaBackdrop(width, height, dpr, timeOfDay, floorY, scale);
  ctx.drawImage(backdrop, 0, 0, width, height);

  // 2. Iconic circular Moon Gate window behind both characters
  const moonR = Math.round(Math.min(126 * scale, width * 0.2));
  const moonCX = width * 0.5;
  const moonCY = Math.max(moonR + 48 * scale, floorY - moonR - 54 * scale);
  drawMoonGateWindow(ctx, moonCX, moonCY, moonR, time, isNight);

  // Soft moonlight reflection pool sweeping gently onto the mahogany floor
  ctx.save();
  const poolGrad = ctx.createRadialGradient(
    moonCX,
    floorY + 52 * scale,
    18 * scale,
    moonCX,
    floorY + 58 * scale,
    240 * scale
  );
  poolGrad.addColorStop(0, isNight ? 'rgba(225, 212, 255, 0.20)' : 'rgba(255, 212, 200, 0.24)');
  poolGrad.addColorStop(1, 'rgba(255, 212, 200, 0)');
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(moonCX, floorY + 58 * scale, 240 * scale, 64 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Swaying crimson silk lanterns hanging gracefully
  if (width >= 520) {
    drawSilkLantern(ctx, width * 0.28, 30 * scale, scale * 0.85, time, 0);
    drawSilkLantern(ctx, width * 0.72, 30 * scale, scale * 0.85, time, 1.9);
  }

  // 4. Interactive Lacquered Wardrobe (left) & Scroll Shelf (right) matching identical hotspots
  if (width >= 600) {
    const wardrobeX = Math.max(92 * scale, width * 0.13);
    const shelfX = Math.min(width - 96 * scale, width * 0.87);

    drawLacquerWardrobe(ctx, wardrobeX, floorY + 6, scale * 0.92, palette, hoveredHotspot === 'wardrobe');
    drawScrollShelf(ctx, shelfX, floorY + 6, scale * 0.9, time, hoveredHotspot === 'bookshelf');

    drawLacquerTag(
      ctx,
      wardrobeX,
      floorY - 232 * scale * 0.92,
      'Phòng thay đồ',
      hoveredHotspot === 'wardrobe'
    );
    drawLacquerTag(
      ctx,
      shelfX,
      floorY - 224 * scale * 0.9,
      'Kệ sách',
      hoveredHotspot === 'bookshelf'
    );
  } else {
    drawLacquerWardrobe(ctx, width * 0.14, floorY + 6, scale * 0.66, palette, hoveredHotspot === 'wardrobe');
    drawScrollShelf(ctx, width * 0.86, floorY + 6, scale * 0.66, time, hoveredHotspot === 'bookshelf');
  }

  // 5. Ornate crimson-and-gold woven circular rug
  const rugX = width * 0.5;
  const rugY = floorY + 58 * scale;
  const rugRX = Math.min(238 * scale, width * 0.43);
  const rugRY = 46 * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 5, 16, 0.42)';
  ctx.beginPath();
  ctx.ellipse(rugX, rugY + 6, rugRX + 5, rugRY + 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isNight ? '#5C1E2B' : '#7A2633';
  ctx.strokeStyle = '#D9B36C';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(rugX, rugY, rugRX, rugRY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(235, 198, 128, 0.65)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.ellipse(rugX, rugY, rugRX - 14 * scale, rugRY - 8 * scale, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = isNight ? '#2B1726' : '#3E1B29';
  ctx.beginPath();
  ctx.ellipse(rugX, rugY, rugRX * 0.64, rugRY * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 6. Live rigged Tư Đồ Nam (Dad) & Heroine with paper umbrella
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
    drawDad(ctx, rugX - 88 * scale, charBaseY - 2 * scale, dadState, scale * 1.15, time, false, 'xianxia');
  }

  const girlState: CharacterPhysics = {
    gx: 0,
    gy: 0,
    facing: width >= 480 ? -1 : 1,
    moving: false,
    animState: 'idle',
    phase: 0,
    blinkTimer: 1,
    blinkDuration: 0,
    stepSoundCooldown: 0,
    pigtailAngle: 0,
    pigtailVel: 0,
    hopZ: 0,
    scared: false,
  };
  drawCharacter(
    ctx,
    rugX + (width >= 480 ? 44 * scale : 0),
    charBaseY,
    girlState,
    palette,
    hairStyle,
    scale * 0.96,
    time,
    'xianxia'
  );

  // 7. Drifting cherry blossom petals & warm golden spiritual motes
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const px =
      ((Math.sin(i * 63.17) * 0.5 + 0.5) * width + time * (16 + (i % 5) * 4) + Math.sin(time * 0.9 + i) * 34) %
      (width + 40) -
      20;
    const py =
      ((Math.cos(i * 29.83) * 0.5 + 0.5) * height + time * (22 + (i % 4) * 5)) % (height + 40) - 20;
    const rot = time * (1.2 + (i % 3) * 0.4) + i;
    const isPetal = i % 3 !== 0;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.globalAlpha = isPetal ? 0.72 : 0.42 + (Math.sin(time * 2.2 + i) + 1) * 0.25;
    if (isPetal) {
      ctx.fillStyle = i % 2 === 0 ? '#FFD1DC' : '#F49FB5';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 2.9, 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#FFE49E';
      ctx.beginPath();
      ctx.arc(0, 0, 2.2 + (i % 2) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
