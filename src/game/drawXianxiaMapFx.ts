import type { TimeOfDay } from './types';

interface SkyStar {
  nx: number;
  ny: number;
  r: number;
  phase: number;
  speed: number;
  hue: 'white' | 'gold' | 'pink' | 'cyan';
}

interface ShardDef {
  side: -1 | 1;
  offsetX: number;
  offsetY: number;
  size: number;
  tilt: number;
  phase: number;
  speed: number;
}

const STARS: SkyStar[] = Array.from({ length: 68 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 1.7182) * 24634.6345;
  const s3 = Math.sin(i * 41.31 + 9.81) * 15731.743;
  const f1 = s1 - Math.floor(s1);
  const f2 = s2 - Math.floor(s2);
  const f3 = s3 - Math.floor(s3);
  const hues: SkyStar['hue'][] = ['white', 'white', 'cyan', 'gold', 'pink'];
  return {
    nx: f1,
    ny: f2 * 0.72,
    r: 0.75 + f3 * 1.85,
    phase: f1 * Math.PI * 2,
    speed: 1.4 + f2 * 2.6,
    hue: hues[i % hues.length],
  };
});

const SHARDS: ShardDef[] = [
  { side: -1, offsetX: 0.11, offsetY: 0.28, size: 18, tilt: -0.35, phase: 0.3, speed: 1.1 },
  { side: -1, offsetX: 0.08, offsetY: 0.56, size: 24, tilt: 0.22, phase: 1.7, speed: 0.9 },
  { side: -1, offsetX: 0.15, offsetY: 0.74, size: 14, tilt: -0.5, phase: 2.9, speed: 1.35 },
  { side: 1, offsetX: 0.89, offsetY: 0.36, size: 20, tilt: 0.4, phase: 0.8, speed: 1.0 },
  { side: 1, offsetX: 0.92, offsetY: 0.62, size: 26, tilt: -0.25, phase: 2.3, speed: 0.85 },
  { side: 1, offsetX: 0.84, offsetY: 0.79, size: 15, tilt: 0.32, phase: 3.6, speed: 1.25 },
];

/**
 * Draws the dramatic rotating celestial magic seal / astral vortex ring in the sky
 * (echoing both the moonlit sakura heroine & purple cosmic cultivator references).
 */
function drawAstralSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  time: number,
  isQuick: boolean,
  isNight: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const primary = isQuick
    ? 'rgba(255, 86, 98, 0.55)'
    : isNight
      ? 'rgba(182, 146, 255, 0.52)'
      : 'rgba(255, 224, 158, 0.52)';
  const secondary = isQuick
    ? 'rgba(255, 168, 92, 0.38)'
    : isNight
      ? 'rgba(128, 226, 255, 0.36)'
      : 'rgba(255, 164, 198, 0.38)';

  // Outer dashed rotating ring
  ctx.save();
  ctx.rotate(time * (isQuick ? 0.18 : 0.08));
  ctx.strokeStyle = primary;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([14, 9, 3, 9]);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 8 sacred star-compass ticks
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x1 = Math.cos(a) * radius * 1.28;
    const y1 = Math.sin(a) * radius * 1.28;
    const x2 = Math.cos(a) * radius * 1.62;
    const y2 = Math.sin(a) * radius * 1.62;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Tiny diamond node
    const nx = Math.cos(a) * radius * 1.48;
    const ny = Math.sin(a) * radius * 1.48;
    ctx.fillStyle = isQuick ? '#FFD28A' : '#FFF4D8';
    ctx.beginPath();
    ctx.arc(nx, ny, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Inner counter-rotating hexagram / octagram geometric runes
  ctx.save();
  ctx.rotate(-time * (isQuick ? 0.24 : 0.11));
  ctx.strokeStyle = secondary;
  ctx.lineWidth = 1.3;
  for (let poly = 0; poly < 2; poly++) {
    ctx.save();
    ctx.rotate(poly * (Math.PI / 4));
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const px = Math.cos(a) * radius * 1.24;
      const py = Math.sin(a) * radius * 1.24;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Draws sweeping anime ink-wash mountain silhouettes & misty valley bands behind the board.
 */
function drawAnimeMountainRange(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  isQuick: boolean,
  isNight: boolean
): void {
  const baseY = height * 0.92;

  // Far misty mountain ridge
  ctx.save();
  const farGrad = ctx.createLinearGradient(0, height * 0.34, 0, baseY);
  if (isQuick) {
    farGrad.addColorStop(0, 'rgba(72, 18, 34, 0.72)');
    farGrad.addColorStop(1, 'rgba(22, 8, 16, 0.92)');
  } else if (isNight) {
    farGrad.addColorStop(0, 'rgba(42, 34, 78, 0.72)');
    farGrad.addColorStop(1, 'rgba(18, 14, 38, 0.92)');
  } else {
    farGrad.addColorStop(0, 'rgba(84, 62, 108, 0.56)');
    farGrad.addColorStop(1, 'rgba(42, 30, 62, 0.8)');
  }
  ctx.fillStyle = farGrad;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.62);
  ctx.lineTo(width * 0.08, height * 0.44);
  ctx.lineTo(width * 0.16, height * 0.54);
  ctx.lineTo(width * 0.25, height * 0.39);
  ctx.lineTo(width * 0.36, height * 0.58);
  ctx.lineTo(width * 0.5, height * 0.48);
  ctx.lineTo(width * 0.66, height * 0.57);
  ctx.lineTo(width * 0.77, height * 0.36);
  ctx.lineTo(width * 0.86, height * 0.5);
  ctx.lineTo(width * 0.94, height * 0.42);
  ctx.lineTo(width, height * 0.58);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Sharp sunlit/moonlit anime rim highlights along far peaks
  ctx.strokeStyle = isQuick
    ? 'rgba(255, 112, 92, 0.42)'
    : isNight
      ? 'rgba(176, 152, 255, 0.38)'
      : 'rgba(255, 206, 214, 0.48)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(width * 0.08, height * 0.44);
  ctx.lineTo(width * 0.16, height * 0.54);
  ctx.moveTo(width * 0.25, height * 0.39);
  ctx.lineTo(width * 0.36, height * 0.58);
  ctx.moveTo(width * 0.77, height * 0.36);
  ctx.lineTo(width * 0.86, height * 0.5);
  ctx.moveTo(width * 0.94, height * 0.42);
  ctx.lineTo(width, height * 0.58);
  ctx.stroke();

  // Drifting horizontal spirit mist bands between mountain layers
  for (let i = 0; i < 3; i++) {
    const bandY = height * (0.56 + i * 0.11);
    const drift = Math.sin(time * (0.18 + i * 0.05) + i * 2.1) * width * 0.06;
    const mg = ctx.createLinearGradient(0, bandY - 28, 0, bandY + 34);
    const col = isQuick
      ? 'rgba(220, 74, 88,'
      : isNight
        ? 'rgba(148, 128, 232,'
        : 'rgba(255, 214, 224,';
    mg.addColorStop(0, `${col}0)`);
    mg.addColorStop(0.5, `${col}${isQuick ? 0.16 : 0.18})`);
    mg.addColorStop(1, `${col}0)`);
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(width * 0.5 + drift, bandY, width * 0.72, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Closer flanking jagged silhouette spires framing the floating island
  ctx.fillStyle = isQuick ? 'rgba(24, 6, 14, 0.84)' : isNight ? 'rgba(16, 12, 32, 0.82)' : 'rgba(38, 26, 54, 0.7)';
  // Left cliff peak + distant tiny pagoda silhouette
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.7);
  ctx.lineTo(width * 0.07, height * 0.54);
  ctx.lineTo(width * 0.11, height * 0.61);
  ctx.lineTo(width * 0.19, height * 0.84);
  ctx.lineTo(width * 0.28, height);
  ctx.closePath();
  ctx.fill();

  // Right cliff peak
  ctx.beginPath();
  ctx.moveTo(width, height);
  ctx.lineTo(width, height * 0.66);
  ctx.lineTo(width * 0.91, height * 0.5);
  ctx.lineTo(width * 0.86, height * 0.64);
  ctx.lineTo(width * 0.78, height * 0.86);
  ctx.lineTo(width * 0.68, height);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draws floating luminous spirit crystal shards drifting around the abyss edge.
 */
function drawFloatingShards(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  isQuick: boolean
): void {
  ctx.save();
  for (const sh of SHARDS) {
    const x = sh.offsetX * width;
    const y = sh.offsetY * height + Math.sin(time * sh.speed + sh.phase) * 9;
    const s = sh.size * Math.max(0.65, Math.min(1.15, width / 1100));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sh.tilt + Math.sin(time * 0.7 + sh.phase) * 0.06);

    // Glow halo
    const glow = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 1.9);
    if (isQuick) {
      glow.addColorStop(0, 'rgba(255, 86, 98, 0.42)');
      glow.addColorStop(1, 'rgba(255, 86, 98, 0)');
    } else {
      glow.addColorStop(0, 'rgba(130, 232, 255, 0.42)');
      glow.addColorStop(1, 'rgba(130, 232, 255, 0)');
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Faceted anime crystal diamond
    ctx.fillStyle = isQuick ? '#9E2034' : '#3C88B8';
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.46, 0);
    ctx.lineTo(0, s * 1.18);
    ctx.lineTo(-s * 0.46, 0);
    ctx.closePath();
    ctx.fill();

    // Lit left facet
    ctx.fillStyle = isQuick ? '#FF7582' : '#B5F3FF';
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(-s * 0.46, 0);
    ctx.lineTo(0, s * 0.12);
    ctx.closePath();
    ctx.fill();

    // Rim specular
    ctx.strokeStyle = isQuick ? 'rgba(255, 224, 198, 0.8)' : 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.46, 0);
    ctx.lineTo(0, s * 1.18);
    ctx.lineTo(-s * 0.46, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draws the epic full-screen anime Xianxia backdrop behind the floating 10x10 island.
 */
export function drawXianxiaBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  timeOfDay: TimeOfDay,
  isQuick: boolean
): void {
  const isNight = timeOfDay === 'sunset';

  // Rich dramatic anime sky gradient
  const bg = ctx.createLinearGradient(0, 0, width * 0.15, height);
  if (isQuick) {
    bg.addColorStop(0, '#0D0514');
    bg.addColorStop(0.36, '#340E26');
    bg.addColorStop(0.72, '#7A1A2E');
    bg.addColorStop(1, '#300918');
  } else if (isNight) {
    bg.addColorStop(0, '#0B0920');
    bg.addColorStop(0.4, '#241848');
    bg.addColorStop(0.78, '#4F2862');
    bg.addColorStop(1, '#25173D');
  } else {
    bg.addColorStop(0, '#1B1A42');
    bg.addColorStop(0.38, '#45306B');
    bg.addColorStop(0.72, '#9A5478');
    bg.addColorStop(1, '#E39AA8');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Sweeping cosmic purple/crimson nebula vortex arc (inspired by Dad's astral backdrop!)
  ctx.save();
  const vortexX = width * 0.5;
  const vortexY = height * 0.3;
  const vortexR = Math.max(width, height) * 0.44;
  const vg = ctx.createRadialGradient(vortexX, vortexY, vortexR * 0.12, vortexX, vortexY, vortexR);
  if (isQuick) {
    vg.addColorStop(0, 'rgba(255, 76, 86, 0.24)');
    vg.addColorStop(0.5, 'rgba(182, 28, 72, 0.14)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    vg.addColorStop(0, isNight ? 'rgba(164, 118, 255, 0.26)' : 'rgba(255, 198, 224, 0.28)');
    vg.addColorStop(0.55, isNight ? 'rgba(84, 168, 255, 0.12)' : 'rgba(166, 128, 255, 0.14)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  }
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, width, height);

  // Curved flowing silk aurora ribbons across the upper sky
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    const yBase = height * (0.24 + i * 0.14);
    ctx.moveTo(-40, yBase + Math.sin(time * 0.35 + i) * 18);
    ctx.bezierCurveTo(
      width * 0.28,
      yBase - 46 + Math.cos(time * 0.4 + i) * 20,
      width * 0.72,
      yBase + 54 + Math.sin(time * 0.32 + i) * 22,
      width + 40,
      yBase - 14 + Math.cos(time * 0.45 + i) * 14
    );
    ctx.strokeStyle = isQuick
      ? i === 0
        ? 'rgba(255, 102, 86, 0.22)'
        : 'rgba(255, 186, 98, 0.16)'
      : i === 0
        ? 'rgba(180, 228, 255, 0.2)'
        : 'rgba(255, 178, 214, 0.22)';
    ctx.lineWidth = i === 0 ? 18 : 11;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.restore();

  // Twinkling anime starfield
  ctx.save();
  for (const st of STARS) {
    const twinkle = 0.35 + 0.65 * Math.pow((Math.sin(time * st.speed + st.phase) + 1) * 0.5, 2);
    ctx.globalAlpha = twinkle * (isQuick ? 0.75 : 0.92);
    ctx.fillStyle =
      st.hue === 'cyan'
        ? '#A8F0FF'
        : st.hue === 'gold'
          ? '#FFE4A2'
          : st.hue === 'pink'
            ? '#FFC4DC'
            : '#FFFFFF';
    const sx = st.nx * width;
    const sy = st.ny * height;
    ctx.beginPath();
    ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
    ctx.fill();

    // 4-point anime star sparkle on brightest stars
    if (st.r > 2.0 && twinkle > 0.72) {
      const len = st.r * 3.4;
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(sx - len, sy);
      ctx.lineTo(sx + len, sy);
      ctx.moveTo(sx, sy - len);
      ctx.lineTo(sx, sy + len);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Shooting stars (periodic sweeping anime meteor trails)
  for (let m = 0; m < 2; m++) {
    const cycle = (time * (0.28 + m * 0.09) + m * 3.7) % 5.5;
    if (cycle < 1.1) {
      const p = cycle / 1.1;
      const sx = width * (0.22 + m * 0.45) + p * width * 0.28;
      const sy = height * (0.04 + m * 0.06) + p * height * 0.19;
      const trail = 78;
      ctx.save();
      const alpha = Math.sin(p * Math.PI) * 0.82;
      const tg = ctx.createLinearGradient(sx, sy, sx - trail, sy - trail * 0.68);
      tg.addColorStop(0, isQuick ? `rgba(255, 198, 128, ${alpha})` : `rgba(255, 248, 255, ${alpha})`);
      tg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = tg;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - trail, sy - trail * 0.68);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Massive Celestial Moon / Blood Eclipse + Rotating Astral Seal
  const orbX = width * 0.8;
  const orbY = height * 0.2;
  const orbR = Math.min(72, Math.max(40, width * 0.062));

  // Giant atmospheric halo
  const halo = ctx.createRadialGradient(orbX, orbY, orbR * 0.45, orbX, orbY, orbR * 3.3);
  if (isQuick) {
    halo.addColorStop(0, 'rgba(255, 70, 78, 0.72)');
    halo.addColorStop(0.35, 'rgba(214, 34, 62, 0.34)');
    halo.addColorStop(1, 'rgba(214, 34, 62, 0)');
  } else if (isNight) {
    halo.addColorStop(0, 'rgba(204, 178, 255, 0.62)');
    halo.addColorStop(0.4, 'rgba(130, 118, 240, 0.24)');
    halo.addColorStop(1, 'rgba(130, 118, 240, 0)');
  } else {
    halo.addColorStop(0, 'rgba(255, 232, 224, 0.68)');
    halo.addColorStop(0.4, 'rgba(255, 166, 198, 0.28)');
    halo.addColorStop(1, 'rgba(255, 166, 198, 0)');
  }
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR * 3.3, 0, Math.PI * 2);
  ctx.fill();

  drawAstralSeal(ctx, orbX, orbY, orbR, time, isQuick, isNight);

  // Moon disc itself
  ctx.save();
  if (isQuick) {
    const mg = ctx.createRadialGradient(orbX - orbR * 0.2, orbY - orbR * 0.2, 4, orbX, orbY, orbR);
    mg.addColorStop(0, '#FFAE78');
    mg.addColorStop(0.45, '#E83A4E');
    mg.addColorStop(1, '#7A1128');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Solar/lunar eclipse dark inner shadow core with blazing rim!
    ctx.fillStyle = '#18050E';
    ctx.beginPath();
    ctx.arc(orbX + orbR * 0.08, orbY - orbR * 0.06, orbR * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 210, 130, 0.8)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 0.85, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const mg = ctx.createRadialGradient(orbX - orbR * 0.25, orbY - orbR * 0.25, 4, orbX, orbY, orbR * 0.9);
    mg.addColorStop(0, '#FFFFFF');
    mg.addColorStop(0.55, isNight ? '#E7DEFF' : '#FFF1EA');
    mg.addColorStop(1, isNight ? '#BAA8F2' : '#F4C4D4');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 0.82, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Layered anime mountain peaks & mist bands
  drawAnimeMountainRange(ctx, width, height, time, isQuick, isNight);

  // Floating spirit crystal shards around the board abyss
  drawFloatingShards(ctx, width, height, time, isQuick);
}

/**
 * Draws a grand rotating golden/crimson cultivation magic circle hovering directly
 * beneath the 10x10 floating jade island board.
 */
export function drawBoardFormationCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radiusX: number,
  radiusY: number,
  time: number,
  isQuick: boolean,
  isNight: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, radiusY / Math.max(1, radiusX));

  const mainCol = isQuick
    ? 'rgba(255, 76, 86, 0.44)'
    : isNight
      ? 'rgba(138, 224, 255, 0.34)'
      : 'rgba(255, 222, 148, 0.38)';
  const subCol = isQuick
    ? 'rgba(255, 174, 92, 0.3)'
    : isNight
      ? 'rgba(192, 146, 255, 0.28)'
      : 'rgba(255, 168, 200, 0.28)';

  // Outer aura bloom
  const pulse = 0.94 + Math.sin(time * 1.9) * 0.06;
  const g = ctx.createRadialGradient(0, 0, radiusX * 0.55, 0, 0, radiusX * 1.18 * pulse);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(0.68, isQuick ? 'rgba(240, 58, 72, 0.22)' : 'rgba(146, 214, 255, 0.16)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, radiusX * 1.18 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(time * (isQuick ? 0.16 : 0.06));
  ctx.strokeStyle = mainCol;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, radiusX * 1.04, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([18, 12]);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, radiusX * 0.96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 12 radial rune markers
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = Math.cos(a) * radiusX * 1.0;
    const y = Math.sin(a) * radiusX * 1.0;
    ctx.fillStyle = isQuick ? '#FFBF7A' : '#FFF1CC';
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.rotate(-time * (isQuick ? 0.22 : 0.09));
  ctx.strokeStyle = subCol;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * radiusX * 0.9;
    const py = Math.sin(a) * radiusX * 0.9;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Draws sweeping anime sakura windstorm petals / crimson lightning embers in foreground.
 */
export function drawXianxiaForegroundFx(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  isQuick: boolean,
  isNight: boolean
): void {
  ctx.save();
  const count = isQuick ? 28 : 26;
  for (let i = 0; i < count; i++) {
    const speedX = isQuick ? 48 + (i % 5) * 14 : 34 + (i % 5) * 10;
    const speedY = isQuick ? 64 + (i % 4) * 16 : 26 + (i % 4) * 8;
    const seedX = (Math.sin(i * 49.7) * 0.5 + 0.5) * width;
    const seedY = (Math.cos(i * 31.3) * 0.5 + 0.5) * height;
    const px = ((seedX + time * speedX + Math.sin(time * 1.1 + i) * 30) % (width + 60)) - 30;
    const py = isQuick
      ? height - ((seedY + time * speedY) % (height + 60)) + 30
      : ((seedY + time * speedY) % (height + 60)) - 30;

    ctx.save();
    ctx.translate(px, py);

    if (isQuick) {
      // Glowing diagonal rising flame ember / spark streak
      ctx.rotate(-0.65);
      const alpha = 0.5 + (Math.sin(time * 4.5 + i) + 1) * 0.25;
      ctx.globalAlpha = alpha;
      const len = 6 + (i % 3) * 5;
      const eg = ctx.createLinearGradient(-len, 0, len * 0.6, 0);
      eg.addColorStop(0, 'rgba(255, 80, 72, 0)');
      eg.addColorStop(1, i % 3 === 0 ? '#FFE29A' : '#FF5A68');
      ctx.strokeStyle = eg;
      ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(len * 0.6, 0);
      ctx.stroke();
    } else if (i % 5 === 0) {
      // Luminous spirit firefly mote (cyan / gold)
      const pulse = 0.45 + (Math.sin(time * 3.2 + i * 2) + 1) * 0.27;
      ctx.globalAlpha = pulse;
      const r = 4.5 + (i % 2) * 2.5;
      const fg = ctx.createRadialGradient(0, 0, 0.5, 0, 0, r);
      fg.addColorStop(0, '#FFFFFF');
      fg.addColorStop(0.45, isNight ? 'rgba(130, 232, 255, 0.85)' : 'rgba(255, 224, 150, 0.85)');
      fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Sweeping glowing anime cherry blossom petal
      ctx.rotate(time * (1.6 + (i % 3) * 0.45) + i);
      const scale = 0.85 + (i % 4) * 0.24;
      ctx.scale(scale, scale);
      ctx.globalAlpha = isNight ? 0.72 : 0.85;
      ctx.fillStyle = i % 3 === 0 ? '#FFE8F0' : i % 3 === 1 ? '#FFADC8' : '#F47EA8';
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.quadraticCurveTo(0, -4.2, 5.5, -1);
      ctx.quadraticCurveTo(2.5, 3.6, -5, 0);
      ctx.fill();
    }

    ctx.restore();
  }

  // Subtle brief crimson energy arcs flashing around board corners in Quick Mode!
  if (isQuick) {
    const flash = Math.sin(time * 5.7) * Math.sin(time * 13.1);
    if (flash > 0.72) {
      ctx.strokeStyle = `rgba(255, 198, 128, ${((flash - 0.72) * 2.6).toFixed(2)})`;
      ctx.lineWidth = 2.0;
      const leftSide = Math.sin(time * 2.3) > 0;
      const startX = leftSide ? width * 0.08 : width * 0.92;
      const startY = height * 0.18;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      let cx = startX;
      let cy = startY;
      for (let s = 1; s <= 5; s++) {
        cx += (leftSide ? 1 : -1) * (12 + Math.sin(time * 30 + s) * 18);
        cy += 26 + (s % 2) * 12;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }

  // Cinematic anime edge vignette
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    Math.min(width, height) * (isQuick ? 0.3 : 0.38),
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(
    1,
    isQuick ? 'rgba(24, 2, 10, 0.52)' : isNight ? 'rgba(8, 4, 22, 0.42)' : 'rgba(28, 12, 38, 0.28)'
  );
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}
