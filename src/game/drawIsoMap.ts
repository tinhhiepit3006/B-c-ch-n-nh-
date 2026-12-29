import { drawCharacter } from './drawCharacter';
import {
  drawDad,
  drawDadLabel,
  drawDisguiseBush,
  drawGiftProp,
  drawHomeCottage,
  drawHomeLabel,
  drawHunterWolf,
  drawKeyLabel,
  drawKeyProp,
  drawMeatBait,
  drawPatrolWolf,
  drawSafePoint,
  drawSafePointLabel,
  drawStealthRing,
  drawWolf,
  drawWolfPeekEyes,
} from './drawEntities';
import {
  drawBoardFormationCircle,
  drawXianxiaBackdrop,
  drawXianxiaForegroundFx,
} from './drawXianxiaMapFx';
import type {
  CharacterPhysics,
  DadState,
  DustParticle,
  FloatingText,
  GamePhase,
  GridPoint,
  HairStyle,
  HunterWolfData,
  MapTile,
  MeatBaitState,
  OutfitPalette,
  PatrolWolfData,
  TileMapData,
  TimeOfDay,
  UiTheme,
  WolfState,
} from './types';

export interface IsoMetrics {
  originX: number;
  originY: number;
  halfW: number;
  halfH: number;
  gap: number;
  cornerRadius: number;
  tileDepth: number;
  charScale: number;
}

interface BoardTheme {
  bgTop: string;
  bgBottom: string;
  boardShadow: string;
  grassA: string;
  grassB: string;
  grassSideLeft: string;
  grassSideRight: string;
  grassRim: string;
  riverTop: string;
  riverDeep: string;
  riverFoam: string;
  stoneTop: string;
  stoneSideLeft: string;
  stoneSideRight: string;
  mountainLight: string;
  mountainMid: string;
  mountainDark: string;
  snowCap: string;
  treeTrunk: string;
  treeDark: string;
  treeLight: string;
  bushDark: string;
  bushLight: string;
  berry: string;
  wood: string;
  woodDark: string;
}

const THEMES: Record<TimeOfDay, BoardTheme> = {
  day: {
    bgTop: '#CBE6F5',
    bgBottom: '#EFF3E4',
    boardShadow: 'rgba(38, 62, 54, 0.22)',
    grassA: '#8EC16C',
    grassB: '#83B862',
    grassSideLeft: '#649249',
    grassSideRight: '#517A3B',
    grassRim: '#A5D485',
    riverTop: '#4EA5C9',
    riverDeep: '#3681A3',
    riverFoam: 'rgba(232, 249, 255, 0.72)',
    stoneTop: '#A4A79E',
    stoneSideLeft: '#7C8078',
    stoneSideRight: '#626660',
    mountainLight: '#B4B9B3',
    mountainMid: '#8C9490',
    mountainDark: '#697270',
    snowCap: '#F5F7F5',
    treeTrunk: '#7B5439',
    treeDark: '#427241',
    treeLight: '#639C52',
    bushDark: '#4B823F',
    bushLight: '#6EA857',
    berry: '#E76F6B',
    wood: '#C19063',
    woodDark: '#8A603B',
  },
  sunset: {
    bgTop: '#646894',
    bgBottom: '#F0C09B',
    boardShadow: 'rgba(38, 28, 42, 0.34)',
    grassA: '#8DA65E',
    grassB: '#819A54',
    grassSideLeft: '#5E743D',
    grassSideRight: '#4B5E31',
    grassRim: '#A7BD74',
    riverTop: '#4E8FB2',
    riverDeep: '#356C8C',
    riverFoam: 'rgba(255, 232, 204, 0.65)',
    stoneTop: '#9D9793',
    stoneSideLeft: '#77716E',
    stoneSideRight: '#5F5957',
    mountainLight: '#B8A69E',
    mountainMid: '#8C7E7B',
    mountainDark: '#675B5C',
    snowCap: '#F8EBE2',
    treeTrunk: '#6A4732',
    treeDark: '#3E5E38',
    treeLight: '#5D8045',
    bushDark: '#446A34',
    bushLight: '#678C4A',
    berry: '#F08374',
    wood: '#AE7A53',
    woodDark: '#784E32',
  },
};

export function computeIsoMetrics(
  width: number,
  height: number,
  mapSize: number
): IsoMetrics {
  const usableW = width * 0.88;
  // Reserve comfortable vertical room at bottom for the 3-item dock
  const usableH = Math.max(240, height - 200);
  const ratio = 0.56;
  const maxHalfWByW = usableW / (2 * mapSize);
  const maxHalfWByH = usableH / (2 * mapSize * ratio + 1.4);
  const halfW = Math.max(19, Math.min(52, Math.min(maxHalfWByW, maxHalfWByH)));
  const halfH = halfW * ratio;

  const boardHeight = mapSize * 2 * halfH;
  const originX = width * 0.5;
  // Shift slightly upward so the bottom corner clears the 3-item bar cleanly
  const originY = Math.max(92, (height - 88) * 0.5 - boardHeight * 0.5 + halfH + 22);

  const gap = Math.max(1.5, halfW * 0.068);
  const cornerRadius = Math.max(4, halfH * 0.28);
  const tileDepth = Math.max(8, halfH * 0.42);
  const charScale = Math.max(0.4, Math.min(0.68, halfW / 70));

  return {
    originX,
    originY,
    halfW,
    halfH,
    gap,
    cornerRadius,
    tileDepth,
    charScale,
  };
}

export function gridToScreen(gx: number, gy: number, m: IsoMetrics): { x: number; y: number } {
  return {
    x: m.originX + (gx - gy) * m.halfW,
    y: m.originY + (gx + gy) * m.halfH,
  };
}

export function screenToGrid(sx: number, sy: number, m: IsoMetrics): { gx: number; gy: number } {
  const dx = (sx - m.originX) / m.halfW;
  const dy = (sy - m.originY) / m.halfH;
  return {
    gx: (dy + dx) * 0.5,
    gy: (dy - dx) * 0.5,
  };
}

function diamondPoints(cx: number, cy: number, halfW: number, halfH: number) {
  return [
    { x: cx, y: cy - halfH },
    { x: cx + halfW, y: cy },
    { x: cx, y: cy + halfH },
    { x: cx - halfW, y: cy },
  ];
}

function traceRoundedPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  radius: number
): void {
  const n = pts.length;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const l1 = Math.hypot(v1x, v1y) || 1;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const r = Math.min(radius, l1 * 0.36, l2 * 0.36);

    const p1x = curr.x + (v1x / l1) * r;
    const p1y = curr.y + (v1y / l1) * r;
    const p2x = curr.x + (v2x / l2) * r;
    const p2y = curr.y + (v2y / l2) * r;

    if (i === 0) ctx.moveTo(p1x, p1y);
    else ctx.lineTo(p1x, p1y);
    ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
  }
  ctx.closePath();
}

function drawRoundedDiamondBlock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  hw: number,
  hh: number,
  depth: number,
  radius: number,
  topFill: string,
  sideLeft: string,
  sideRight: string,
  rimStroke?: string
): void {
  const topPts = diamondPoints(cx, cy, hw, hh);

  // Extrude smooth rounded vertical skirt (zero corner spikes!)
  const steps = Math.max(4, Math.ceil(depth / 1.8));
  for (let i = steps; i >= 1; i--) {
    const sy = cy + (i / steps) * depth;
    const pts = diamondPoints(cx, sy, hw, hh);
    traceRoundedPolygon(ctx, pts, radius);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = sideLeft;
    ctx.fillRect(cx - hw - 2, sy - hh - 2, hw + 2, hh * 2 + 4);
    ctx.fillStyle = sideRight;
    ctx.fillRect(cx, sy - hh - 2, hw + 2, hh * 2 + 4);
    ctx.restore();
  }

  traceRoundedPolygon(ctx, topPts, radius);
  ctx.fillStyle = topFill;
  ctx.fill();

  if (rimStroke) {
    ctx.strokeStyle = rimStroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function drawRiverConnectors(
  ctx: CanvasRenderingContext2D,
  map: TileMapData,
  tile: MapTile,
  m: IsoMetrics,
  theme: BoardTheme,
  waterYOffset: number
): void {
  const { gx, gy } = tile;
  const center = gridToScreen(gx, gy, m);
  const cy = center.y + waterYOffset;
  const dirs = [
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
  ];

  for (const { dx, dy } of dirs) {
    const nb = map.tiles[gy + dy]?.[gx + dx];
    if (!nb || nb.terrain !== 'river') continue;
    const nc = gridToScreen(gx + dx, gy + dy, m);
    const ncy = nc.y + waterYOffset;
    const mx = (center.x + nc.x) * 0.5;
    const my = (cy + ncy) * 0.5;

    ctx.fillStyle = theme.riverTop;
    traceRoundedPolygon(
      ctx,
      diamondPoints(mx, my, m.halfW * 0.48, m.halfH * 0.48),
      m.cornerRadius * 0.55
    );
    ctx.fill();
  }
}

function drawRiverRipples(
  ctx: CanvasRenderingContext2D,
  tile: MapTile,
  cx: number,
  cy: number,
  m: IsoMetrics,
  theme: BoardTheme,
  time: number
): void {
  const fdx = tile.riverDirX - tile.riverDirY;
  const fdy = (tile.riverDirX + tile.riverDirY) * (m.halfH / m.halfW);
  const flen = Math.hypot(fdx, fdy) || 1;
  const ux = fdx / flen;
  const uy = fdy / flen;
  const px = -uy;
  const py = ux;

  ctx.save();
  ctx.strokeStyle = theme.riverFoam;
  ctx.lineWidth = Math.max(1.2, m.halfW * 0.042);
  ctx.lineCap = 'round';

  for (let i = 0; i < 3; i++) {
    const phase = (time * 0.55 + i * 0.37 + tile.variant * 0.19) % 1;
    const along = (phase - 0.5) * m.halfW * 0.92;
    const side = (i - 1) * m.halfH * 0.34;
    const sx = cx + ux * along + px * side;
    const sy = cy + uy * along + py * side;
    ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.75;
    ctx.beginPath();
    ctx.moveTo(sx - ux * 6, sy - uy * 6);
    ctx.lineTo(sx + ux * 6, sy + uy * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBridge(
  ctx: CanvasRenderingContext2D,
  map: TileMapData,
  tile: MapTile,
  m: IsoMetrics,
  theme: BoardTheme,
  uiTheme: UiTheme = 'xianxia'
): void {
  const { gx, gy } = tile;
  const n = map.tiles[gy - 1]?.[gx]?.terrain === 'river';
  const s = map.tiles[gy + 1]?.[gx]?.terrain === 'river';
  const crossAlongX = n || s;

  const c = gridToScreen(gx, gy, m);
  const hw = m.halfW * 0.96;
  const hh = m.halfH * 0.96;

  const alongX = crossAlongX ? hw * 0.52 : -hw * 0.52;
  const alongY = crossAlongX ? hh * 0.52 : hh * 0.52;
  const wideX = crossAlongX ? -hw * 0.36 : hw * 0.36;
  const wideY = crossAlongX ? hh * 0.36 : hh * 0.36;

  ctx.save();
  ctx.translate(c.x, c.y - 2);

  // If fragile bridge already collapsed, draw snapped plank stubs in the river!
  if (tile.bridgeBroken) {
    ctx.fillStyle = '#9C734B';
    ctx.strokeStyle = '#523820';
    ctx.lineWidth = 1.1;
    for (const side of [-0.72, 0.72]) {
      ctx.save();
      ctx.translate(alongX * side, alongY * side + 5);
      ctx.rotate(side > 0 ? 0.16 : -0.18);
      ctx.beginPath();
      ctx.roundRect(-hw * 0.2, -hh * 0.14, hw * 0.4, hh * 0.28, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  ctx.fillStyle = 'rgba(20, 48, 66, 0.25)';
  ctx.beginPath();
  ctx.moveTo(-alongX - wideX, -alongY - wideY + 6);
  ctx.lineTo(alongX - wideX, alongY - wideY + 6);
  ctx.lineTo(alongX + wideX, alongY + wideY + 6);
  ctx.lineTo(-alongX + wideX, -alongY + wideY + 6);
  ctx.closePath();
  ctx.fill();

  const isFragile = tile.fragileBridge;
  const plankCount = 6;
  for (let i = 0; i < plankCount; i++) {
    const t0 = -1 + (i / plankCount) * 2 + (isFragile ? 0.08 : 0.04);
    const t1 = -1 + ((i + 1) / plankCount) * 2 - (isFragile ? 0.08 : 0.04);
    if (isFragile && i === 3) continue; // visible missing/cracked plank gap!
    ctx.fillStyle = isFragile
      ? i % 2 === 0
        ? '#D9B68A'
        : '#C8A072'
      : i % 2 === 0
      ? theme.wood
      : '#B48256';
    ctx.strokeStyle = isFragile ? '#80522A' : theme.woodDark;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(alongX * t0 - wideX, alongY * t0 - wideY);
    ctx.lineTo(alongX * t1 - wideX, alongY * t1 - wideY);
    ctx.lineTo(alongX * t1 + wideX, alongY * t1 + wideY);
    ctx.lineTo(alongX * t0 + wideX, alongY * t0 + wideY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const isXianxia = uiTheme === 'xianxia';
  for (const side of [-1, 1]) {
    const rx = wideX * side;
    const ry = wideY * side;
    ctx.strokeStyle = isFragile ? '#A86220' : isXianxia ? '#A62C38' : theme.woodDark;
    ctx.lineWidth = isFragile ? 1.8 : isXianxia ? 2.4 : 2.0;
    if (isFragile) ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(-alongX * 0.92 + rx, -alongY * 0.92 + ry - 8);
    ctx.lineTo(alongX * 0.92 + rx, alongY * 0.92 + ry - 8);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const t of [-0.9, 0, 0.9]) {
      ctx.fillStyle = isFragile ? '#C47727' : isXianxia ? '#941E32' : theme.woodDark;
      ctx.fillRect(alongX * t + rx - 2, alongY * t + ry - 11, 4, 12);
      if (isXianxia && !isFragile) {
        ctx.fillStyle = '#F7D27E';
        ctx.fillRect(alongX * t + rx - 2.6, alongY * t + ry - 13, 5.2, 2.8);
        if (t !== 0) {
          // Tiny glowing red shrine lantern orb on each corner post
          ctx.fillStyle = 'rgba(255, 110, 96, 0.55)';
          ctx.beginPath();
          ctx.arc(alongX * t + rx, alongY * t + ry - 15.5, 4.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFE4A0';
          ctx.beginPath();
          ctx.arc(alongX * t + rx, alongY * t + ry - 15.5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Tiny "1×" durability marker on fragile bridge
  if (isFragile) {
    ctx.fillStyle = '#FFF7E0';
    ctx.strokeStyle = '#B86A14';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-10, -8, 20, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8F4D07';
    ctx.fillText('1×', 0, 0);
  }

  ctx.restore();
}

function drawMountainProp(
  ctx: CanvasRenderingContext2D,
  map: TileMapData,
  tile: MapTile,
  m: IsoMetrics,
  theme: BoardTheme,
  uiTheme: UiTheme = 'xianxia',
  isQuick = false
): void {
  const { gx, gy } = tile;
  const c = gridToScreen(gx, gy, m);
  let adj = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (map.tiles[gy + dy]?.[gx + dx]?.terrain === 'mountain') adj++;
  }

  const peakH = m.halfW * (1.0 + adj * 0.14 + (tile.variant % 2) * 0.12);
  const spreadW = m.halfW * (0.94 + Math.min(2, adj) * 0.08);
  const spreadH = m.halfH * 0.85;

  ctx.save();
  ctx.translate(c.x, c.y + 2);

  ctx.fillStyle = 'rgba(32, 38, 36, 0.22)';
  ctx.beginPath();
  ctx.ellipse(6, 3, spreadW * 0.78, spreadH * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  const apexX = ((tile.variant % 3) - 1) * 4;
  const apexY = -peakH;

  ctx.fillStyle = theme.mountainLight;
  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(-spreadW * 0.88, spreadH * 0.18);
  ctx.lineTo(-spreadW * 0.12, spreadH * 0.72);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = theme.mountainMid;
  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(-spreadW * 0.12, spreadH * 0.72);
  ctx.lineTo(spreadW * 0.55, spreadH * 0.45);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = theme.mountainDark;
  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(spreadW * 0.55, spreadH * 0.45);
  ctx.lineTo(spreadW * 0.9, spreadH * 0.12);
  ctx.closePath();
  ctx.fill();

  if (adj >= 1 || peakH > m.halfW * 1.1) {
    const capFrac = 0.34;
    const lx = apexX + (-spreadW * 0.88 - apexX) * capFrac;
    const ly = apexY + (spreadH * 0.18 - apexY) * capFrac;
    const mx = apexX + (-spreadW * 0.12 - apexX) * (capFrac + 0.06);
    const my = apexY + (spreadH * 0.72 - apexY) * (capFrac + 0.06);
    const rx = apexX + (spreadW * 0.9 - apexX) * capFrac;
    const ry = apexY + (spreadH * 0.12 - apexY) * capFrac;
    const mrx = apexX + (spreadW * 0.55 - apexX) * (capFrac - 0.02);
    const mry = apexY + (spreadH * 0.45 - apexY) * (capFrac - 0.02);

    ctx.fillStyle = theme.snowCap;
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(lx, ly);
    ctx.lineTo(mx, my);
    ctx.lineTo(mrx, mry);
    ctx.lineTo(rx, ry);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = uiTheme === 'xianxia' ? 'rgba(92, 76, 134, 0.36)' : 'rgba(130, 148, 160, 0.28)';
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(mx, my);
    ctx.lineTo(mrx, mry);
    ctx.lineTo(rx, ry);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing anime spirit crystal / magma energy veins along Xianxia cliff faces
  if (uiTheme === 'xianxia') {
    ctx.strokeStyle = isQuick ? 'rgba(255, 102, 86, 0.78)' : 'rgba(138, 232, 255, 0.72)';
    ctx.lineWidth = Math.max(1.1, m.halfW * 0.032);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(apexX - spreadW * 0.22, apexY + peakH * 0.45);
    ctx.lineTo(apexX - spreadW * 0.36, apexY + peakH * 0.68);
    ctx.lineTo(apexX - spreadW * 0.2, apexY + peakH * 0.85);
    ctx.stroke();

    // Sharp cel-shaded moonlight rim edge on peak
    ctx.strokeStyle = isQuick ? 'rgba(255, 168, 128, 0.65)' : 'rgba(235, 224, 255, 0.68)';
    ctx.lineWidth = Math.max(1.2, m.halfW * 0.032);
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(-spreadW * 0.88, spreadH * 0.18);
    ctx.stroke();
  }

  ctx.restore();
}

function drawTreeProp(
  ctx: CanvasRenderingContext2D,
  tile: MapTile,
  m: IsoMetrics,
  theme: BoardTheme,
  time: number,
  uiTheme: UiTheme = 'xianxia'
): void {
  const c = gridToScreen(tile.gx, tile.gy, m);
  const s = m.halfW / 46;
  const sway = Math.sin(time * 1.6 + tile.gx * 1.3 + tile.gy * 0.9) * 1.6 * s;
  const isXianxia = uiTheme === 'xianxia';

  ctx.save();
  ctx.translate(c.x, c.y + 2);

  ctx.fillStyle = isXianxia ? 'rgba(20, 14, 30, 0.28)' : 'rgba(28, 48, 28, 0.24)';
  ctx.beginPath();
  ctx.ellipse(5 * s, 2 * s, 19 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  if (tile.variant % 2 === 0) {
    ctx.fillStyle = theme.treeTrunk;
    ctx.beginPath();
    ctx.roundRect(-4 * s, -22 * s, 8 * s, 25 * s, 3 * s);
    ctx.fill();

    ctx.translate(sway, 0);
    if (isXianxia) {
      // Dramatic anime cel-shaded weeping Sakura tree with glowing rim light!
      const glow = ctx.createRadialGradient(0, -37 * s, 4 * s, 0, -37 * s, 28 * s);
      glow.addColorStop(0, 'rgba(255, 152, 198, 0.36)');
      glow.addColorStop(1, 'rgba(255, 152, 198, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -37 * s, 28 * s, 0, Math.PI * 2);
      ctx.fill();

      // Deep magenta-plum shadow crown
      ctx.fillStyle = '#9C2D5B';
      ctx.strokeStyle = '#3B1028';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.arc(-11 * s, -29 * s, 14 * s, 0, Math.PI * 2);
      ctx.arc(11 * s, -28 * s, 13 * s, 0, Math.PI * 2);
      ctx.arc(0, -41 * s, 17 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Mid anime sakura pink cel layer
      ctx.fillStyle = '#FF8DB8';
      ctx.beginPath();
      ctx.arc(-7 * s, -34 * s, 12.2 * s, 0, Math.PI * 2);
      ctx.arc(8 * s, -33 * s, 10.6 * s, 0, Math.PI * 2);
      ctx.arc(0, -44 * s, 13.8 * s, 0, Math.PI * 2);
      ctx.fill();

      // Crisp luminous moonlit blossom highlights
      ctx.fillStyle = '#FFEAF2';
      ctx.beginPath();
      ctx.arc(-5 * s, -47 * s, 6.8 * s, 0, Math.PI * 2);
      ctx.arc(6.5 * s, -39 * s, 5.2 * s, 0, Math.PI * 2);
      ctx.arc(-12 * s, -34 * s, 4.2 * s, 0, Math.PI * 2);
      ctx.fill();

      // Hanging willow-like blossom wisps swaying gracefully
      ctx.strokeStyle = 'rgba(255, 198, 222, 0.85)';
      ctx.lineWidth = 1.6 * s;
      for (const wx of [-14, -7, 9, 15]) {
        ctx.beginPath();
        ctx.moveTo(wx * s, -26 * s);
        ctx.quadraticCurveTo((wx + sway * 1.4) * s, -16 * s, (wx + sway * 2.2) * s, -8 * s);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = theme.treeDark;
      ctx.beginPath();
      ctx.arc(-9 * s, -30 * s, 14 * s, 0, Math.PI * 2);
      ctx.arc(10 * s, -29 * s, 13 * s, 0, Math.PI * 2);
      ctx.arc(0, -40 * s, 16 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.treeLight;
      ctx.beginPath();
      ctx.arc(-6 * s, -35 * s, 12 * s, 0, Math.PI * 2);
      ctx.arc(8 * s, -34 * s, 10 * s, 0, Math.PI * 2);
      ctx.arc(0, -44 * s, 13 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = theme.treeTrunk;
    ctx.fillRect(-3.5 * s, -15 * s, 7 * s, 17 * s);

    ctx.translate(sway * 0.7, 0);
    ctx.fillStyle = theme.treeDark;
    ctx.beginPath();
    ctx.moveTo(0, -34 * s);
    ctx.lineTo(-19 * s, -10 * s);
    ctx.lineTo(19 * s, -10 * s);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = theme.treeLight;
    ctx.beginPath();
    ctx.moveTo(0, -48 * s);
    ctx.lineTo(-15 * s, -24 * s);
    ctx.lineTo(15 * s, -24 * s);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -61 * s);
    ctx.lineTo(-11 * s, -39 * s);
    ctx.lineTo(11 * s, -39 * s);
    ctx.closePath();
    ctx.fill();

    if (isXianxia) {
      // Subtle pale frost/blossom tip on pine crest
      ctx.fillStyle = 'rgba(255, 232, 240, 0.52)';
      ctx.beginPath();
      ctx.moveTo(0, -61 * s);
      ctx.lineTo(-5 * s, -51 * s);
      ctx.lineTo(5 * s, -51 * s);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawBushProp(
  ctx: CanvasRenderingContext2D,
  tile: MapTile,
  m: IsoMetrics,
  theme: BoardTheme,
  time: number,
  uiTheme: UiTheme = 'xianxia'
): void {
  const c = gridToScreen(tile.gx, tile.gy, m);
  const s = m.halfW / 46;
  const sway = Math.sin(time * 2.1 + tile.gx * 2 + tile.gy) * 0.9 * s + tile.rustle * 6 * s;
  const isXianxia = uiTheme === 'xianxia';

  ctx.save();
  ctx.translate(c.x + sway, c.y + 3);

  ctx.fillStyle = 'rgba(28, 48, 28, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 2 * s, 16 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.bushDark;
  ctx.beginPath();
  ctx.arc(-9 * s, -4 * s, 8 * s, 0, Math.PI * 2);
  ctx.arc(8 * s, -3 * s, 7.5 * s, 0, Math.PI * 2);
  ctx.arc(0, -8 * s, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.bushLight;
  ctx.beginPath();
  ctx.arc(-7 * s, -7 * s, 6.2 * s, 0, Math.PI * 2);
  ctx.arc(6 * s, -6 * s, 5.8 * s, 0, Math.PI * 2);
  ctx.arc(0, -10.5 * s, 7 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isXianxia
    ? tile.variant % 2 === 0
      ? '#FFD1DF'
      : '#F59BB5'
    : tile.variant % 2 === 0
      ? theme.berry
      : '#FFF9E8';
  ctx.beginPath();
  ctx.arc(-5 * s, -9 * s, 2.1 * s, 0, Math.PI * 2);
  ctx.arc(6 * s, -7 * s, 1.9 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

interface TerrainCache {
  canvas: HTMLCanvasElement;
  mapRef: TileMapData | null;
  width: number;
  height: number;
  dpr: number;
  timeOfDay: string;
  collectedMask: string;
}

const terrainCache: TerrainCache = {
  canvas: typeof document !== 'undefined' ? document.createElement('canvas') : (null as unknown as HTMLCanvasElement),
  mapRef: null,
  width: 0,
  height: 0,
  dpr: 1,
  timeOfDay: 'day',
  collectedMask: '',
};

function buildCollectedMask(map: TileMapData): string {
  let mask = '';
  for (let i = 0; i < map.safePoints.length; i++) {
    const sp = map.safePoints[i];
    mask += map.tiles[sp.gy]?.[sp.gx]?.safePoint?.collected ? '1' : '0';
  }
  return mask;
}

function getOrBuildTerrainCanvas(
  map: TileMapData,
  m: IsoMetrics,
  theme: BoardTheme,
  themeCacheKey: string,
  width: number,
  height: number,
  dpr: number,
  uiTheme: UiTheme = 'xianxia',
  isQuick = false
): HTMLCanvasElement {
  const mask = buildCollectedMask(map);
  if (
    terrainCache.mapRef === map &&
    terrainCache.width === width &&
    terrainCache.height === height &&
    terrainCache.dpr === dpr &&
    terrainCache.timeOfDay === themeCacheKey &&
    terrainCache.collectedMask === mask
  ) {
    return terrainCache.canvas;
  }

  const cCanvas = terrainCache.canvas;
  cCanvas.width = Math.max(1, Math.round(width * dpr));
  cCanvas.height = Math.max(1, Math.round(height * dpr));
  const tctx = cCanvas.getContext('2d');
  if (!tctx) return cCanvas;

  tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  tctx.clearRect(0, 0, width, height);

  // Soft drop-shadow under floating 10x10 board
  const topCorner = gridToScreen(-0.5, -0.5, m);
  const rightCorner = gridToScreen(map.size - 0.5, -0.5, m);
  const botCorner = gridToScreen(map.size - 0.5, map.size - 0.5, m);
  const leftCorner = gridToScreen(-0.5, map.size - 0.5, m);
  tctx.fillStyle = theme.boardShadow;
  tctx.beginPath();
  tctx.moveTo(topCorner.x, topCorner.y + m.tileDepth + 16);
  tctx.lineTo(rightCorner.x + 8, rightCorner.y + m.tileDepth + 20);
  tctx.lineTo(botCorner.x, botCorner.y + m.tileDepth + 26);
  tctx.lineTo(leftCorner.x - 8, leftCorner.y + m.tileDepth + 20);
  tctx.closePath();
  tctx.fill();

  const innerHW = m.halfW - m.gap;
  const innerHH = m.halfH - m.gap * (m.halfH / m.halfW);

  // Render all 100 rounded diamond blocks once into the offscreen cache
  for (let sum = 0; sum <= (map.size - 1) * 2; sum++) {
    for (let gx = 0; gx < map.size; gx++) {
      const gy = sum - gx;
      if (gy < 0 || gy >= map.size) continue;

      const tile = map.tiles[gy][gx];
      const c = gridToScreen(gx, gy, m);
      const isAlt = (gx + gy) % 2 === 0;

      if (tile.terrain === 'river') {
        const waterOffset = 4;
        drawRoundedDiamondBlock(
          tctx,
          c.x,
          c.y + waterOffset,
          innerHW,
          innerHH,
          Math.max(5, m.tileDepth - waterOffset),
          m.cornerRadius,
          theme.riverTop,
          theme.riverDeep,
          '#27617C'
        );
        drawRiverConnectors(tctx, map, tile, m, theme, waterOffset);
      } else if (tile.terrain === 'mountain') {
        drawRoundedDiamondBlock(
          tctx,
          c.x,
          c.y,
          innerHW,
          innerHH,
          m.tileDepth,
          m.cornerRadius,
          theme.stoneTop,
          theme.stoneSideLeft,
          theme.stoneSideRight,
          'rgba(255,255,255,0.2)'
        );
      } else if (tile.terrain === 'mud') {
        drawRoundedDiamondBlock(
          tctx,
          c.x,
          c.y + 1,
          innerHW,
          innerHH,
          Math.max(6, m.tileDepth - 1),
          m.cornerRadius,
          isAlt ? '#946F4B' : '#856241',
          '#694B30',
          '#543B24',
          '#B08962'
        );
        tctx.fillStyle = 'rgba(72, 48, 28, 0.42)';
        tctx.beginPath();
        tctx.ellipse(c.x - m.halfW * 0.24, c.y + 2, m.halfW * 0.18, m.halfH * 0.16, 0.2, 0, Math.PI * 2);
        tctx.ellipse(c.x + m.halfW * 0.22, c.y - 2, m.halfW * 0.14, m.halfH * 0.12, -0.3, 0, Math.PI * 2);
        tctx.fill();
        tctx.fillStyle = 'rgba(255, 245, 224, 0.88)';
        tctx.font = `700 ${Math.max(9, Math.round(m.halfW * 0.26))}px "Be Vietnam Pro", system-ui, sans-serif`;
        tctx.textAlign = 'center';
        tctx.textBaseline = 'middle';
        tctx.fillText('2', c.x, c.y + 1);
      } else {
        const isXianxia = uiTheme === 'xianxia';
        drawRoundedDiamondBlock(
          tctx,
          c.x,
          c.y,
          innerHW,
          innerHH,
          m.tileDepth,
          m.cornerRadius,
          tile.isHome
            ? isXianxia
              ? isQuick
                ? '#783B4A'
                : '#4E3F6E'
              : '#DFCF9E'
            : tile.safePoint && !tile.safePoint.collected
            ? isXianxia
              ? isQuick
                ? '#5E3852'
                : '#3D5F6E'
              : '#DCE2A2'
            : isAlt
            ? theme.grassA
            : theme.grassB,
          theme.grassSideLeft,
          theme.grassSideRight,
          tile.isHome
            ? isXianxia
              ? '#F7D27E'
              : '#F7E7BE'
            : tile.safePoint && !tile.safePoint.collected && isXianxia
            ? '#88ECFF'
            : theme.grassRim
        );

        if (tile.isStart) {
          if (isXianxia) {
            // Carved glowing lotus/Taiji spirit medallion start tile
            tctx.fillStyle = 'rgba(20, 14, 34, 0.56)';
            tctx.strokeStyle = isQuick ? '#FF9888' : '#8CEEFF';
            tctx.lineWidth = 1.6;
            tctx.beginPath();
            tctx.ellipse(c.x, c.y, m.halfW * 0.42, m.halfH * 0.42, 0, 0, Math.PI * 2);
            tctx.fill();
            tctx.stroke();
            tctx.strokeStyle = 'rgba(248, 212, 130, 0.72)';
            tctx.lineWidth = 1.1;
            tctx.beginPath();
            tctx.ellipse(c.x, c.y, m.halfW * 0.24, m.halfH * 0.24, 0, 0, Math.PI * 2);
            tctx.stroke();
          } else {
            tctx.fillStyle = 'rgba(240, 232, 210, 0.72)';
            tctx.strokeStyle = 'rgba(136, 120, 96, 0.55)';
            tctx.lineWidth = 1.4;
            tctx.beginPath();
            tctx.ellipse(c.x, c.y, m.halfW * 0.34, m.halfH * 0.34, 0, 0, Math.PI * 2);
            tctx.fill();
            tctx.stroke();
          }
        }
      }
    }
  }

  terrainCache.mapRef = map;
  terrainCache.width = width;
  terrainCache.height = height;
  terrainCache.dpr = dpr;
  terrainCache.timeOfDay = themeCacheKey;
  terrainCache.collectedMask = mask;
  return cCanvas;
}

export function drawIsoWorld(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  map: TileMapData,
  m: IsoMetrics,
  char: CharacterPhysics,
  dad: DadState,
  palette: OutfitPalette,
  hairStyle: HairStyle,
  timeOfDay: TimeOfDay,
  phase: GamePhase,
  stepsRemaining: number,
  hoveredTile: GridPoint | null,
  previewPath: Array<{ gx: number; gy: number; safe: boolean }>,
  activePath: GridPoint[],
  wolf: WolfState,
  patrolWolves: PatrolWolfData[],
  keyCollected: boolean,
  particles: DustParticle[],
  floatingTexts: FloatingText[],
  time: number,
  quickState?: {
    isQuickMode: boolean;
    hunterWolves: HunterWolfData[];
    meatBait: MeatBaitState;
    disguisePos: GridPoint | null;
  },
  uiTheme: UiTheme = 'xianxia'
): void {
  const xianxiaThemes: Record<TimeOfDay, BoardTheme> = {
    day: {
      bgTop: '#1B1A42',
      bgBottom: '#9A5478',
      boardShadow: 'rgba(14, 8, 30, 0.55)',
      grassA: '#3D6E6B',
      grassB: '#335E5E',
      grassSideLeft: '#203647',
      grassSideRight: '#152536',
      grassRim: '#78C8BE',
      riverTop: '#3EA8C9',
      riverDeep: '#1E5B88',
      riverFoam: 'rgba(218, 248, 255, 0.85)',
      stoneTop: '#5E5378',
      stoneSideLeft: '#3E3654',
      stoneSideRight: '#2B243D',
      mountainLight: '#8E82AB',
      mountainMid: '#594E78',
      mountainDark: '#362D52',
      snowCap: '#FFEAF4',
      treeTrunk: '#3B1E2E',
      treeDark: '#264F54',
      treeLight: '#498A87',
      bushDark: '#2B5754',
      bushLight: '#4E8F85',
      berry: '#FF8AB8',
      wood: '#94433B',
      woodDark: '#4D1A22',
    },
    sunset: {
      bgTop: '#0B0920',
      bgBottom: '#4F2862',
      boardShadow: 'rgba(6, 4, 16, 0.65)',
      grassA: '#2D5259',
      grassB: '#25444D',
      grassSideLeft: '#18283A',
      grassSideRight: '#101B29',
      grassRim: '#68B4C4',
      riverTop: '#3282B8',
      riverDeep: '#183F6B',
      riverFoam: 'rgba(178, 232, 255, 0.82)',
      stoneTop: '#4B4468',
      stoneSideLeft: '#302B48',
      stoneSideRight: '#211C33',
      mountainLight: '#7A709E',
      mountainMid: '#4A416A',
      mountainDark: '#2A2342',
      snowCap: '#E6E0FF',
      treeTrunk: '#291524',
      treeDark: '#1E3C47',
      treeLight: '#386A73',
      bushDark: '#1E4247',
      bushLight: '#3B6F73',
      berry: '#FF6B94',
      wood: '#7D2F3A',
      woodDark: '#3D141F',
    },
  };
  const isQuick = !!quickState?.isQuickMode;
  const baseTheme = uiTheme === 'xianxia' ? xianxiaThemes[timeOfDay] : THEMES[timeOfDay];
  const theme: BoardTheme = isQuick
    ? uiTheme === 'xianxia'
      ? {
          ...baseTheme,
          bgTop: '#0D0514',
          bgBottom: '#7A1A2E',
          boardShadow: 'rgba(20, 4, 12, 0.72)',
          grassA: '#4B364A',
          grassB: '#3F2C40',
          grassSideLeft: '#261729',
          grassSideRight: '#1A0E1D',
          grassRim: '#D96678',
          riverTop: '#8C2F4C',
          riverDeep: '#4F162C',
          riverFoam: 'rgba(255, 198, 168, 0.78)',
        }
      : {
          ...baseTheme,
          bgTop: '#574252',
          bgBottom: '#C98A74',
          boardShadow: 'rgba(28, 10, 18, 0.44)',
        }
    : baseTheme;
  const themeCacheKey = `${uiTheme}|${timeOfDay}|${isQuick ? 'q' : 'n'}`;

  if (uiTheme === 'xianxia') {
    // Full dramatic anime Xianxia celestial sky, astral moon/eclipse, peaks & crystal shards!
    drawXianxiaBackdrop(ctx, width, height, time, timeOfDay, isQuick);
  } else {
    // Classic Cute storybook sky backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    const orbX = width * 0.82;
    const orbY = height * 0.16;
    const orbR = Math.min(54, Math.max(30, width * 0.045));
    const orbGlow = ctx.createRadialGradient(orbX, orbY, orbR * 0.5, orbX, orbY, orbR * 2.8);
    if (isQuick) {
      orbGlow.addColorStop(0, 'rgba(255, 160, 96, 0.42)');
      orbGlow.addColorStop(1, 'rgba(255, 160, 96, 0)');
    } else {
      orbGlow.addColorStop(0, timeOfDay === 'sunset' ? 'rgba(255, 214, 150, 0.42)' : 'rgba(255, 252, 220, 0.35)');
      orbGlow.addColorStop(1, 'rgba(255, 252, 220, 0)');
    }
    ctx.fillStyle = orbGlow;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isQuick ? '#FFB46E' : timeOfDay === 'sunset' ? '#FFE0A3' : '#FFFBE0';
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  // Brief screen shake during wolf ambush!
  if (wolf.screenShake > 0) {
    const sx = (Math.random() - 0.5) * wolf.screenShake * 14;
    const sy = (Math.random() - 0.5) * wolf.screenShake * 12;
    ctx.translate(sx, sy);
  }

  // Grand rotating cultivation magic circle floating beneath the Xianxia island board!
  if (uiTheme === 'xianxia') {
    const centerBoard = gridToScreen((map.size - 1) * 0.5, (map.size - 1) * 0.5, m);
    drawBoardFormationCircle(
      ctx,
      centerBoard.x,
      centerBoard.y + m.tileDepth + 14,
      map.size * m.halfW * 0.78,
      map.size * m.halfH * 0.78,
      time,
      isQuick,
      timeOfDay === 'sunset'
    );
  }

  // Blit cached static 10x10 terrain board in ONE fast drawImage call!
  const currentTransform = ctx.getTransform();
  const dpr = Math.max(1, Math.min(2, currentTransform.a || 1));
  const cachedBoard = getOrBuildTerrainCanvas(map, m, theme, themeCacheKey, width, height, dpr, uiTheme, isQuick);
  ctx.drawImage(cachedBoard, 0, 0, width, height);

  const innerHW = m.halfW - m.gap;
  const innerHH = m.halfH - m.gap * (m.halfH / m.halfW);

  // Lightweight live water ripples & hover tile outline
  for (let gy = 0; gy < map.size; gy++) {
    for (let gx = 0; gx < map.size; gx++) {
      const tile = map.tiles[gy][gx];
      if (tile.terrain === 'river') {
        const c = gridToScreen(gx, gy, m);
        drawRiverRipples(ctx, tile, c.x, c.y + 4, m, theme, time);
      }
      if (tile.bridge) {
        drawBridge(ctx, map, tile, m, theme, uiTheme);
      }
    }
  }

  if (hoveredTile && phase === 'playing') {
    const hTile = map.tiles[hoveredTile.gy]?.[hoveredTile.gx];
    if (hTile) {
      const c = gridToScreen(hoveredTile.gx, hoveredTile.gy, m);
      const yOff = hTile.terrain === 'river' && (!hTile.bridge || hTile.bridgeBroken) ? 4 : 0;
      traceRoundedPolygon(
        ctx,
        diamondPoints(c.x, c.y + yOff, innerHW - 1.5, innerHH - 1.2),
        m.cornerRadius - 1
      );
      const blocked =
        hTile.terrain === 'mountain' ||
        hTile.terrain === 'tree' ||
        (hTile.terrain === 'river' && (!hTile.bridge || hTile.bridgeBroken));
      ctx.strokeStyle = blocked
        ? 'rgba(235, 92, 82, 0.85)'
        : 'rgba(255, 253, 240, 0.94)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }

  // Patrol wolf dotted trail & 1-tile crimson front danger highlight!
  if (patrolWolves.length > 0 && phase === 'playing') {
    for (const pw of patrolWolves) {
      ctx.save();
      ctx.strokeStyle = 'rgba(182, 54, 48, 0.35)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      pw.path.forEach((pt, idx) => {
        const sc = gridToScreen(pt.gx, pt.gy, m);
        if (idx === 0) ctx.moveTo(sc.x, sc.y);
        else ctx.lineTo(sc.x, sc.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Crimson warning diamond on the 1 tile directly in front of the wolf
      const wx = pw.toGX + pw.lookDX;
      const wy = pw.toGY + pw.lookDY;
      if (wx >= 0 && wy >= 0 && wx < map.size && wy < map.size) {
        const wc = gridToScreen(wx, wy, m);
        const pulse = (Math.sin(time * 4.2) + 1) * 0.5;
        traceRoundedPolygon(
          ctx,
          diamondPoints(wc.x, wc.y, innerHW - 3, innerHH - 2.5),
          m.cornerRadius - 1
        );
        ctx.fillStyle = `rgba(222, 62, 56, ${(0.18 + pulse * 0.14).toFixed(2)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(196, 42, 38, ${(0.55 + pulse * 0.3).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Quick Mode: Golden 2-tile safe barrier around Dad where hunter wolves cannot enter!
  if (quickState?.isQuickMode && dad.active) {
    const dgx = Math.round(dad.targetGX);
    const dgy = Math.round(dad.targetGY);
    const pulse = (Math.sin(time * 3.5) + 1) * 0.5;
    ctx.save();
    const fillCol = `rgba(248, 204, 86, ${(0.18 + pulse * 0.1).toFixed(2)})`;
    const strokeCol = `rgba(202, 138, 18, ${(0.45 + pulse * 0.25).toFixed(2)})`;
    for (let gy = 0; gy < map.size; gy++) {
      for (let gx = 0; gx < map.size; gx++) {
        if (Math.abs(gx - dgx) + Math.abs(gy - dgy) > 2) continue;
        const t = map.tiles[gy][gx];
        if (t.terrain === 'mountain' || t.terrain === 'tree' || (t.terrain === 'river' && (!t.bridge || t.bridgeBroken))) {
          continue;
        }
        const sc = gridToScreen(gx, gy, m);
        traceRoundedPolygon(ctx, diamondPoints(sc.x, sc.y, innerHW - 2.5, innerHH - 2), m.cornerRadius - 1);
        ctx.fillStyle = fillCol;
        ctx.fill();
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Quick Mode: faint dotted lure lines from hunter wolves to meat bait when thrown
  if (quickState?.meatBait.active && quickState.hunterWolves.length > 0 && phase === 'playing') {
    const mScreen = gridToScreen(quickState.meatBait.gx, quickState.meatBait.gy, m);
    ctx.save();
    ctx.strokeStyle = 'rgba(214, 108, 42, 0.42)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 5]);
    for (const hw of quickState.hunterWolves) {
      const hs = gridToScreen(hw.gx, hw.gy, m);
      ctx.beginPath();
      ctx.moveTo(hs.x, hs.y - 6);
      ctx.lineTo(mScreen.x, mScreen.y - 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Route preview dots when hovering a reachable tile (shows safe vs risky steps!)
  if (phase === 'playing' && previewPath.length > 0 && activePath.length === 0) {
    ctx.save();
    for (let i = 0; i < previewPath.length; i++) {
      const p = previewPath[i];
      const sc = gridToScreen(p.gx, p.gy, m);
      const isLast = i === previewPath.length - 1;
      ctx.fillStyle = p.safe ? 'rgba(255, 250, 224, 0.92)' : 'rgba(235, 86, 78, 0.9)';
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, isLast ? 5.2 : 3.4, 0, Math.PI * 2);
      ctx.fill();
      if (isLast) {
        ctx.strokeStyle = p.safe ? 'rgba(217, 138, 26, 0.95)' : 'rgba(180, 42, 42, 0.95)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, 9.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Active walking breadcrumb dots
  if (activePath.length > 0) {
    ctx.save();
    for (let i = 0; i < activePath.length; i++) {
      const p = activePath[i];
      const sc = gridToScreen(p.gx, p.gy, m);
      const isLast = i === activePath.length - 1;
      ctx.fillStyle = isLast ? 'rgba(255, 252, 232, 0.96)' : 'rgba(255, 252, 232, 0.6)';
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, isLast ? 5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // PASS 2: Depth-sorted entities (mountains, trees, bushes, safe points, home, chibi girl, wolf, particles)
  type RenderItem = { depth: number; draw: () => void };
  const items: RenderItem[] = [];
  const propScale = m.halfW / 46;

  for (let gy = 0; gy < map.size; gy++) {
    for (let gx = 0; gx < map.size; gx++) {
      const tile = map.tiles[gy][gx];
      if (tile.terrain === 'mountain') {
        items.push({
          depth: gx + gy + 0.05,
          draw: () => drawMountainProp(ctx, map, tile, m, theme, uiTheme, isQuick),
        });
      } else if (tile.terrain === 'tree') {
        items.push({
          depth: gx + gy + 0.05,
          draw: () => drawTreeProp(ctx, tile, m, theme, time, uiTheme),
        });
      } else if (tile.terrain === 'bush') {
        items.push({
          depth: gx + gy - 0.06,
          draw: () => drawBushProp(ctx, tile, m, theme, time, uiTheme),
        });
      }
      if (tile.safePoint) {
        items.push({
          depth: gx + gy - 0.04,
          draw: () => {
            const sc = gridToScreen(gx, gy, m);
            drawSafePoint(ctx, tile, sc.x, sc.y, propScale, time, uiTheme);
          },
        });
      }
      if (tile.hasKey && !tile.keyCollected) {
        items.push({
          depth: gx + gy - 0.02,
          draw: () => {
            const sc = gridToScreen(gx, gy, m);
            drawKeyProp(ctx, sc.x, sc.y, propScale, time);
          },
        });
      }
      if (tile.hasGift && !tile.giftCollected) {
        items.push({
          depth: gx + gy - 0.02,
          draw: () => {
            const sc = gridToScreen(gx, gy, m);
            drawGiftProp(ctx, tile.giftKind, sc.x, sc.y, propScale, time);
          },
        });
      }
      if (tile.isHome) {
        const homeLocked = map.requiresKey && !keyCollected;
        items.push({
          depth: gx + gy + 0.04,
          draw: () => {
            const sc = gridToScreen(gx, gy, m);
            drawHomeCottage(ctx, sc.x, sc.y, propScale, time, timeOfDay === 'sunset', homeLocked, uiTheme);
          },
        });
      }
    }
  }

  // Patrol wolves walking along their loops
  for (const pw of patrolWolves) {
    const pws = gridToScreen(pw.gx, pw.gy, m);
    items.push({
      depth: pw.gx + pw.gy + 0.07,
      draw: () => drawPatrolWolf(ctx, pws.x, pws.y, pw.facing, Math.max(0.56, m.charScale * 1.15), time, uiTheme),
    });
  }

  // Subtle tense wolf eyes peeking nearby when only 1 step remains!
  if (phase === 'playing' && stepsRemaining === 1) {
    const cs = gridToScreen(char.gx, char.gy, m);
    items.push({
      depth: char.gx + char.gy - 0.12,
      draw: () => drawWolfPeekEyes(ctx, cs.x - char.facing * 42 * propScale, cs.y - 16 * propScale, time),
    });
  }

  // Dad ("Ba") when called from Home to pick up his daughter!
  if (dad.active) {
    const dadScreen = gridToScreen(dad.gx, dad.gy, m);
    items.push({
      depth: dad.gx + dad.gy + 0.06,
      draw: () => drawDad(ctx, dadScreen.x, dadScreen.y + 1, dad, m.charScale * 0.96, time, true, uiTheme),
    });
  }

  // Quick Mode: Meat bait prop on the board
  if (quickState?.meatBait.active) {
    const mb = quickState.meatBait;
    const t = Math.min(1, mb.throwProgress);
    const curX = mb.fromGX + (mb.gx - mb.fromGX) * t;
    const curY = mb.fromGY + (mb.gy - mb.fromGY) * t;
    const arc = Math.sin(t * Math.PI) * 34 * propScale;
    const ms = gridToScreen(curX, curY, m);
    items.push({
      depth: curX + curY + 0.03,
      draw: () => drawMeatBait(ctx, ms.x, ms.y + 1, propScale, time, arc),
    });
  }

  // Chibi little girl (with subtle stealth ring when hiding in a bush or disguise!)
  const charTile = map.tiles[Math.round(char.gy)]?.[Math.round(char.gx)];
  const disguisedHere = !!(
    quickState?.disguisePos &&
    Math.round(char.gx) === quickState.disguisePos.gx &&
    Math.round(char.gy) === quickState.disguisePos.gy
  );
  const inStealth =
    (patrolWolves.length > 0 || (quickState?.isQuickMode && quickState.hunterWolves.length > 0)) &&
    (charTile?.terrain === 'bush' || disguisedHere) &&
    phase === 'playing';
  const charScreen = gridToScreen(char.gx, char.gy, m);
  if (inStealth) {
    items.push({
      depth: char.gx + char.gy + 0.01,
      draw: () => drawStealthRing(ctx, charScreen.x, charScreen.y, propScale, time),
    });
  }
  if (!(phase === 'lost' && wolf.active)) {
    items.push({
      depth: char.gx + char.gy + 0.08,
      draw: () =>
        drawCharacter(
          ctx,
          charScreen.x,
          charScreen.y + 1,
          char,
          palette,
          hairStyle,
          m.charScale,
          time,
          uiTheme
        ),
    });
  }
  if (disguisedHere) {
    items.push({
      depth: char.gx + char.gy + 0.095,
      draw: () => drawDisguiseBush(ctx, charScreen.x, charScreen.y + 1, propScale, time),
    });
  }

  // Leaping Big Bad Wolf during ambush!
  if (wolf.active) {
    const wx = wolf.fromGX + (wolf.targetGX - wolf.fromGX) * wolf.progress;
    const wy = wolf.fromGY + (wolf.targetGY - wolf.fromGY) * wolf.progress;
    const ws = gridToScreen(wx, wy, m);
    items.push({
      depth: char.gx + char.gy + 0.25,
      draw: () => drawWolf(ctx, ws.x, ws.y, wolf, Math.max(0.55, m.charScale * 1.15), time),
    });
  }

  // Particles (dust, sparkles, cottage chimney smoke, victory hearts)
  for (const p of particles) {
    const ps = gridToScreen(p.gx, p.gy, m);
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    items.push({
      depth: p.gx + p.gy + 0.3,
      draw: () => {
        ctx.save();
        ctx.globalAlpha = alpha * (p.kind === 'smoke' ? 0.52 : 0.9);
        ctx.translate(ps.x, ps.y - p.z);
        ctx.fillStyle = p.color;
        if (p.kind === 'sparkle') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.35, -p.size * 0.35);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(p.size * 0.35, p.size * 0.35);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.35, p.size * 0.35);
          ctx.lineTo(-p.size, 0);
          ctx.lineTo(-p.size * 0.35, -p.size * 0.35);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'heart') {
          const s = p.size * 0.55;
          ctx.beginPath();
          ctx.moveTo(0, s);
          ctx.bezierCurveTo(-s * 1.8, -s * 0.4, -s * 1.1, -s * 1.8, 0, -s * 0.6);
          ctx.bezierCurveTo(s * 1.1, -s * 1.8, s * 1.8, -s * 0.4, 0, s);
          ctx.fill();
        } else if (p.kind === 'splinter') {
          ctx.rotate(p.life * 8);
          ctx.fillRect(-p.size, -p.size * 0.35, p.size * 2, p.size * 0.7);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * (p.kind === 'smoke' ? 0.7 + (1 - alpha) * 1.2 : 0.7 + (1 - alpha) * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
    });
  }

  items.sort((a, b) => a.depth - b.depth);
  for (const item of items) {
    item.draw();
  }

  // Soft cozy Fog-of-War cloud veil on unexplored tiles (Home lantern always peeks through!)
  if (map.fogEnabled && phase === 'playing') {
    const fogFill =
      uiTheme === 'xianxia'
        ? isQuick
          ? 'rgba(42, 12, 26, 0.86)'
          : 'rgba(26, 18, 48, 0.86)'
        : timeOfDay === 'sunset'
          ? 'rgba(66, 62, 88, 0.78)'
          : 'rgba(222, 234, 240, 0.84)';
    const puffFill =
      uiTheme === 'xianxia'
        ? isQuick
          ? 'rgba(138, 34, 58, 0.34)'
          : 'rgba(92, 68, 148, 0.36)'
        : timeOfDay === 'sunset'
          ? 'rgba(92, 86, 114, 0.35)'
          : 'rgba(255, 255, 255, 0.55)';
    const fogHW = m.halfW * 1.04;
    const fogHH = m.halfH * 1.06;
    ctx.save();
    for (let gy = 0; gy < map.size; gy++) {
      for (let gx = 0; gx < map.size; gx++) {
        const tile = map.tiles[gy][gx];
        if (tile.explored || tile.isHome) continue;
        const c = gridToScreen(gx, gy, m);
        traceRoundedPolygon(ctx, diamondPoints(c.x, c.y - 2, fogHW, fogHH), m.cornerRadius);
        ctx.fillStyle = fogFill;
        ctx.fill();
        ctx.fillStyle = puffFill;
        ctx.beginPath();
        ctx.ellipse(c.x - m.halfW * 0.16, c.y - 8, m.halfW * 0.44, m.halfH * 0.44, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + m.halfW * 0.2, c.y - 4, m.halfW * 0.36, m.halfH * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Quick Mode hunter wolves drawn above fog veil so siege chase stays readable & fair
  if (quickState?.isQuickMode && quickState.hunterWolves.length > 0) {
    const wolfScale = Math.max(0.58, m.charScale * 1.18);
    for (const hw of quickState.hunterWolves) {
      const hws = gridToScreen(hw.gx, hw.gy, m);
      drawHunterWolf(
        ctx,
        hws.x,
        hws.y,
        hw.facing,
        wolfScale,
        time,
        hw.confused,
        hw.paused,
        quickState.meatBait.active,
        uiTheme
      );
    }
  }

  // Always-readable floating labels above trees & mountains
  const homeLocked = map.requiresKey && !keyCollected;
  for (let gy = 0; gy < map.size; gy++) {
    for (let gx = 0; gx < map.size; gx++) {
      const tile = map.tiles[gy][gx];
      if (map.fogEnabled && !tile.explored && !tile.isHome && phase === 'playing') continue;
      if (tile.safePoint) {
        const sc = gridToScreen(gx, gy, m);
        drawSafePointLabel(ctx, tile, sc.x, sc.y, propScale, time, uiTheme);
      }
      if (tile.hasKey && !tile.keyCollected) {
        const sc = gridToScreen(gx, gy, m);
        drawKeyLabel(ctx, sc.x, sc.y, propScale, time);
      }
      if (tile.isHome) {
        const sc = gridToScreen(gx, gy, m);
        drawHomeLabel(ctx, sc.x, sc.y, propScale, time, homeLocked, uiTheme);
      }
    }
  }

  if (dad.active) {
    const ds = gridToScreen(dad.gx, dad.gy, m);
    drawDadLabel(ctx, ds.x, ds.y, m.charScale * 0.96, time, uiTheme);
  }

  // Crisp rising floating labels (+5 bước!, Về nhà!, Hết bước!)
  for (const ft of floatingTexts) {
    const fs = gridToScreen(ft.gx, ft.gy, m);
    const alpha = Math.max(0, 1 - Math.pow(ft.life / ft.maxLife, 1.8));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 16px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 253, 248, 0.96)';
    ctx.strokeText(ft.text, fs.x, fs.y - ft.z);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, fs.x, fs.y - ft.z);
    ctx.restore();
  }

  // Foreground anime sakura storm, spirit wisps, rising ember streaks & vignette
  if (uiTheme === 'xianxia') {
    drawXianxiaForegroundFx(ctx, width, height, time, isQuick, timeOfDay === 'sunset');
  } else if (isQuick) {
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const px =
        ((Math.sin(i * 49.7) * 0.5 + 0.5) * width + time * (20 + (i % 4) * 5) + Math.sin(time * 0.8 + i) * 26) %
          (width + 32) -
        16;
      const py = height - (((Math.cos(i * 31.3) * 0.5 + 0.5) * height + time * (24 + (i % 3) * 6)) % (height + 32)) + 16;
      ctx.save();
      ctx.translate(px, py);
      ctx.globalAlpha = 0.45 + (Math.sin(time * 3 + i) + 1) * 0.2;
      ctx.fillStyle = i % 2 === 0 ? '#FFAA64' : '#F25E66';
      ctx.beginPath();
      ctx.arc(0, 0, 2.2 + (i % 2) * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.36,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(42, 10, 18, 0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  ctx.restore();
}
