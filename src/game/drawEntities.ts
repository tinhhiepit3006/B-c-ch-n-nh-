import dadSpriteUrl from '../assets/images/dad_sprite_1798508743883.jpg';
import { drawCuteDad } from './drawCuteCharacters';
import { createSpriteLoader } from './spriteKey';
import { drawAnimatedDad } from './spriteRig';
import type { DadState, MapTile, UiTheme, WolfState } from './types';

const dadLoader = createSpriteLoader(dadSpriteUrl, 760);

const INK = '#35221D';

/**
 * Draws the cozy storybook Home cottage on the destination tile.
 */
export function drawHomeCottage(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  time: number,
  isSunset: boolean,
  locked = false,
  uiTheme: UiTheme = 'xianxia'
): void {
  if (uiTheme === 'xianxia') {
    ctx.save();
    ctx.translate(cx, cy + 5 * s);

    // Grand contact shadow
    ctx.fillStyle = 'rgba(10, 6, 22, 0.45)';
    ctx.beginPath();
    ctx.ellipse(2 * s, 5 * s, 38 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing golden-cyan sanctuary rune ring beneath pagoda
    const pulse = (Math.sin(time * 2.8) + 1) * 0.5;
    ctx.strokeStyle = locked
      ? `rgba(255, 198, 92, ${(0.38 + pulse * 0.35).toFixed(2)})`
      : `rgba(128, 232, 255, ${(0.38 + pulse * 0.32).toFixed(2)})`;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, (35 + pulse * 4) * s, (16 + pulse * 2) * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating sacred golden halo ring behind upper pavilion spire
    ctx.save();
    ctx.translate(0, -48 * s);
    ctx.rotate(time * 0.35);
    const haloGrad = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, 32 * s);
    haloGrad.addColorStop(0, isSunset ? 'rgba(255, 194, 118, 0.48)' : 'rgba(255, 214, 148, 0.42)');
    haloGrad.addColorStop(1, 'rgba(255, 194, 118, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 32 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(248, 212, 130, 0.72)';
    ctx.lineWidth = 1.3 * s;
    ctx.setLineDash([7 * s, 5 * s]);
    ctx.beginPath();
    ctx.arc(0, 0, 24 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Two-tier carved jade-stone dais platform
    ctx.fillStyle = '#3B344E';
    ctx.strokeStyle = '#C9A462';
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(-30 * s, 0);
    ctx.lineTo(0, 14 * s);
    ctx.lineTo(30 * s, 0);
    ctx.lineTo(0, -14 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#534A6B';
    ctx.strokeStyle = '#1E1528';
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    ctx.moveTo(-25 * s, -3 * s);
    ctx.lineTo(0, 9 * s);
    ctx.lineTo(25 * s, -3 * s);
    ctx.lineTo(0, -15 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ground floor lacquer walls & luminous paper screens
    ctx.fillStyle = '#FFF0DE';
    ctx.strokeStyle = '#2B111C';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-20 * s, -6 * s);
    ctx.lineTo(-20 * s, -26 * s);
    ctx.lineTo(0, -16 * s);
    ctx.lineTo(0, 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#E6CFB8';
    ctx.beginPath();
    ctx.moveTo(0, -16 * s);
    ctx.lineTo(20 * s, -26 * s);
    ctx.lineTo(20 * s, -6 * s);
    ctx.lineTo(0, 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bold vermilion lacquered pillars with gold bases
    ctx.fillStyle = '#A82236';
    ctx.fillRect(-21.5 * s, -27 * s, 3.8 * s, 22 * s);
    ctx.fillRect(-1.9 * s, -17 * s, 3.8 * s, 22 * s);
    ctx.fillRect(17.7 * s, -27 * s, 3.8 * s, 22 * s);

    // Radiant cyan-gold portal doorway
    const doorGrad = ctx.createLinearGradient(-13 * s, -13 * s, -5 * s, 2 * s);
    if (locked) {
      doorGrad.addColorStop(0, '#4E2A32');
      doorGrad.addColorStop(1, '#2D1720');
    } else {
      doorGrad.addColorStop(0, '#FFF5C2');
      doorGrad.addColorStop(1, '#FFAE5C');
    }
    ctx.fillStyle = doorGrad;
    ctx.beginPath();
    ctx.moveTo(-13.5 * s, -2 * s);
    ctx.lineTo(-13.5 * s, -14 * s);
    ctx.lineTo(-4.5 * s, -9.5 * s);
    ctx.lineTo(-4.5 * s, 2.5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Luminous right lattice window
    ctx.fillStyle = '#FFE496';
    ctx.beginPath();
    ctx.moveTo(6 * s, -13 * s);
    ctx.lineTo(15.5 * s, -17.5 * s);
    ctx.lineTo(15.5 * s, -9 * s);
    ctx.lineTo(6 * s, -4.5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (locked) {
      ctx.save();
      ctx.translate(-9 * s, -4 * s);
      ctx.strokeStyle = '#FFD068';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.arc(0, -3.5 * s, 3.2 * s, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#F0B642';
      ctx.beginPath();
      ctx.roundRect(-4.6 * s, -3.5 * s, 9.2 * s, 7.6 * s, 1.8 * s);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Tier 1 sweeping phoenix-eave roof
    ctx.fillStyle = '#251B36';
    ctx.strokeStyle = '#E8C276';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-36 * s, -25 * s);
    ctx.quadraticCurveTo(-22 * s, -27 * s, 0, -40 * s);
    ctx.quadraticCurveTo(22 * s, -27 * s, 36 * s, -25 * s);
    ctx.quadraticCurveTo(24 * s, -19 * s, 0, -13 * s);
    ctx.quadraticCurveTo(-24 * s, -19 * s, -36 * s, -25 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tier 2 vermilion chamber
    ctx.fillStyle = '#8F1E32';
    ctx.strokeStyle = '#2E1220';
    ctx.lineWidth = 1.3 * s;
    ctx.fillRect(-13 * s, -44 * s, 26 * s, 11 * s);
    ctx.strokeRect(-13 * s, -44 * s, 26 * s, 11 * s);
    // Glowing upper windows
    ctx.fillStyle = '#FFE4A0';
    ctx.fillRect(-7 * s, -42 * s, 4.5 * s, 6 * s);
    ctx.fillRect(2.5 * s, -42 * s, 4.5 * s, 6 * s);

    // Tier 2 soaring upturned eave roof
    ctx.fillStyle = '#1E152E';
    ctx.strokeStyle = '#F2CE7E';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(-27 * s, -42 * s);
    ctx.quadraticCurveTo(-15 * s, -45 * s, 0, -56 * s);
    ctx.quadraticCurveTo(15 * s, -45 * s, 27 * s, -42 * s);
    ctx.quadraticCurveTo(14 * s, -36 * s, 0, -34 * s);
    ctx.quadraticCurveTo(-14 * s, -36 * s, -27 * s, -42 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tier 3 spire crown
    ctx.fillStyle = '#751829';
    ctx.fillRect(-6 * s, -59 * s, 12 * s, 8 * s);
    ctx.fillStyle = '#1A1128';
    ctx.strokeStyle = '#F7DA8C';
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(-16 * s, -57 * s);
    ctx.quadraticCurveTo(-8 * s, -61 * s, 0, -70 * s);
    ctx.quadraticCurveTo(8 * s, -61 * s, 16 * s, -57 * s);
    ctx.quadraticCurveTo(0, -52 * s, -16 * s, -57 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden finial spire + glowing floating spirit pearl
    ctx.strokeStyle = '#F5CE78';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(0, -70 * s);
    ctx.lineTo(0, -76 * s);
    ctx.stroke();
    const pearlY = (-78 + Math.sin(time * 3.4) * 1.8) * s;
    ctx.fillStyle = '#8CF2FF';
    ctx.beginPath();
    ctx.arc(0, pearlY, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-0.8 * s, pearlY - 0.8 * s, 1.3 * s, 0, Math.PI * 2);
    ctx.fill();

    // Twin swaying glowing crimson silk lanterns hung from both lower eaves
    const lSway = Math.sin(time * 2.6) * 1.8 * s;
    for (const side of [-1, 1]) {
      const lx = side * 29 * s;
      ctx.strokeStyle = '#F2CE7E';
      ctx.lineWidth = 1.0 * s;
      ctx.beginPath();
      ctx.moveTo(lx, -23 * s);
      ctx.lineTo(lx + lSway, -14 * s);
      ctx.stroke();

      const lg = ctx.createRadialGradient(lx + lSway, -11 * s, 1 * s, lx + lSway, -11 * s, 12 * s);
      lg.addColorStop(0, 'rgba(255, 118, 96, 0.72)');
      lg.addColorStop(1, 'rgba(255, 118, 96, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx + lSway, -11 * s, 12 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FF4A5A';
      ctx.beginPath();
      ctx.ellipse(lx + lSway, -11 * s, 3.2 * s, 4.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE4A6';
      ctx.beginPath();
      ctx.ellipse(lx + lSway, -11 * s, 1.4 * s, 2.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(cx, cy + 4 * s);

  // Soft ground contact shadow
  ctx.fillStyle = 'rgba(28, 42, 28, 0.25)';
  ctx.beginPath();
  ctx.ellipse(2 * s, 4 * s, 31 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cozy warm glow ring around cottage at dusk or subtly in day
  const glowR = (34 + Math.sin(time * 2.5) * 3) * s;
  const g = ctx.createRadialGradient(0, -10 * s, 4 * s, 0, -10 * s, glowR);
  g.addColorStop(0, isSunset ? 'rgba(255, 212, 118, 0.42)' : 'rgba(255, 232, 150, 0.24)');
  g.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -10 * s, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Little stone doorstep mat
  ctx.fillStyle = '#D5C7B0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.ellipse(-6 * s, 6 * s, 9 * s, 4.2 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Left cream wall
  ctx.fillStyle = '#FFF5E1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(-22 * s, -4 * s);
  ctx.lineTo(-22 * s, -28 * s);
  ctx.lineTo(0, -17 * s);
  ctx.lineTo(0, 7 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right slightly shaded wall
  ctx.fillStyle = '#EADCC3';
  ctx.beginPath();
  ctx.moveTo(0, -17 * s);
  ctx.lineTo(22 * s, -28 * s);
  ctx.lineTo(22 * s, -4 * s);
  ctx.lineTo(0, 7 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cute arched wooden door on left front wall
  ctx.fillStyle = '#A86E48';
  ctx.beginPath();
  ctx.moveTo(-14 * s, 0);
  ctx.lineTo(-14 * s, -12 * s);
  ctx.quadraticCurveTo(-9 * s, -18 * s, -4 * s, -7 * s);
  ctx.lineTo(-4 * s, 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny gold doorknob
  ctx.fillStyle = '#F6C65B';
  ctx.beginPath();
  ctx.arc(-6.4 * s, -2 * s, 1.5 * s, 0, Math.PI * 2);
  ctx.fill();

  // Golden padlock when Home gate requires a key!
  if (locked) {
    ctx.save();
    ctx.translate(-9.5 * s, -3 * s);
    ctx.strokeStyle = '#3B2816';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.arc(0, -3.5 * s, 3.2 * s, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#F5B935';
    ctx.beginPath();
    ctx.roundRect(-4.6 * s, -3.5 * s, 9.2 * s, 7.6 * s, 1.8 * s);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3B2816';
    ctx.beginPath();
    ctx.arc(0, 0.2 * s, 1.3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Warm sunlit glowing window on right wall
  ctx.fillStyle = '#FFE28A';
  ctx.beginPath();
  ctx.moveTo(7 * s, -13 * s);
  ctx.lineTo(17 * s, -18 * s);
  ctx.lineTo(17 * s, -9 * s);
  ctx.lineTo(7 * s, -4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Window crossbars
  ctx.strokeStyle = '#7A5138';
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.moveTo(12 * s, -15.5 * s);
  ctx.lineTo(12 * s, -6.5 * s);
  ctx.moveTo(7 * s, -8.5 * s);
  ctx.lineTo(17 * s, -13.5 * s);
  ctx.stroke();

  // Cozy brick chimney
  ctx.fillStyle = '#C97B63';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.roundRect(7 * s, -52 * s, 9 * s, 18 * s, 2 * s);
  ctx.fill();
  ctx.stroke();

  // Pitched terracotta storybook roof
  ctx.fillStyle = '#D96452';
  ctx.beginPath();
  ctx.moveTo(-27 * s, -24 * s);
  ctx.lineTo(0, -52 * s);
  ctx.lineTo(27 * s, -24 * s);
  ctx.lineTo(0, -14 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shaded right slope of roof
  ctx.fillStyle = '#B84B3E';
  ctx.beginPath();
  ctx.moveTo(0, -52 * s);
  ctx.lineTo(27 * s, -24 * s);
  ctx.lineTo(0, -14 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft snow-cream roof trim dot highlight
  ctx.fillStyle = '#F7E7CE';
  ctx.beginPath();
  ctx.arc(0, -52 * s, 3.0 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawHomeLabel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  time: number,
  locked = false,
  uiTheme: UiTheme = 'xianxia'
): void {
  const isXianxia = uiTheme === 'xianxia';
  const bob = Math.sin(time * 2.8) * 2.5 * s;
  ctx.save();
  ctx.translate(cx, cy - (isXianxia ? 84 : 60) * s + bob);
  ctx.font = `700 ${Math.round(11.5 * Math.max(0.9, s))}px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = locked ? 'CẦN KHÓA' : 'NHÀ';
  const tw = ctx.measureText(label).width;
  if (isXianxia) {
    const hw = tw * 0.5 + 10;
    ctx.fillStyle = locked ? 'rgba(42, 24, 18, 0.94)' : 'rgba(20, 12, 34, 0.94)';
    ctx.strokeStyle = locked ? '#FFCA58' : '#F2CE7E';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-hw + 5, -10);
    ctx.lineTo(hw - 5, -10);
    ctx.lineTo(hw, 0);
    ctx.lineTo(hw - 5, 10);
    ctx.lineTo(-hw + 5, 10);
    ctx.lineTo(-hw, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = locked ? '#FFE29A' : '#FFF4DC';
    ctx.fillText(label, 0, 0.5);
  } else {
    ctx.fillStyle = locked ? '#FFF7E0' : '#FFF9EC';
    ctx.strokeStyle = locked ? '#B87A14' : '#B84B3E';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-tw * 0.5 - 7, -10, tw + 14, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = locked ? '#8C5604' : '#993429';
    ctx.fillText(label, 0, 0.5);
  }
  ctx.restore();
}

/**
 * Draws a charming Safe Point wooden lantern shrine displaying its +N bonus steps clearly.
 */
export function drawSafePoint(
  ctx: CanvasRenderingContext2D,
  tile: MapTile,
  cx: number,
  cy: number,
  s: number,
  time: number,
  uiTheme: UiTheme = 'xianxia'
): void {
  const sp = tile.safePoint;
  if (!sp) return;
  const isXianxia = uiTheme === 'xianxia';

  ctx.save();
  ctx.translate(cx, cy + 1 * s);

  // Stone shrine pad
  ctx.fillStyle = sp.collected
    ? isXianxia
      ? '#625D69'
      : '#C6C5B8'
    : isXianxia
      ? '#DFD3E0'
      : '#E7DEC8';
  ctx.strokeStyle = sp.collected
    ? isXianxia
      ? '#3F3A47'
      : '#86877D'
    : isXianxia
      ? '#C9A462'
      : '#8A7B63';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.ellipse(0, 1 * s, 19 * s, 9.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!sp.collected) {
    // Warm sanctuary pulse ring
    const pulse = (Math.sin(time * 3.4 + sp.id) + 1) * 0.5;
    ctx.strokeStyle = isXianxia
      ? `rgba(255, 190, 128, ${(0.4 + pulse * 0.45).toFixed(2)})`
      : `rgba(247, 196, 68, ${(0.35 + pulse * 0.45).toFixed(2)})`;
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.ellipse(0, 1 * s, (21 + pulse * 5) * s, (10.5 + pulse * 2.5) * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Soft vertical lantern glow halo
    const halo = ctx.createRadialGradient(-10 * s, -22 * s, 2 * s, -10 * s, -22 * s, 26 * s);
    halo.addColorStop(0, isXianxia ? 'rgba(255, 178, 138, 0.62)' : 'rgba(255, 224, 120, 0.58)');
    halo.addColorStop(1, 'rgba(255, 224, 120, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(-10 * s, -22 * s, 26 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lantern post off to the left so character stands cleanly beside it
  ctx.translate(-12 * s, 0);
  if (!sp.collected && isXianxia) {
    // Vertical ethereal light pillar rising from active spirit altar!
    const beamH = 62 * s;
    const bg = ctx.createLinearGradient(0, 2 * s, 0, -beamH);
    bg.addColorStop(0, 'rgba(130, 232, 255, 0.28)');
    bg.addColorStop(0.6, 'rgba(255, 198, 128, 0.14)');
    bg.addColorStop(1, 'rgba(130, 232, 255, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(-13 * s, -beamH, 26 * s, beamH);
  }

  if (isXianxia) {
    // Curved vermilion mini-Torii spirit lantern post
    ctx.fillStyle = sp.collected ? '#4B3C4E' : '#A12236';
    ctx.strokeStyle = sp.collected ? '#2B1F2E' : '#F2CE7E';
    ctx.lineWidth = 1.3 * s;
    ctx.fillRect(-2.6 * s, -32 * s, 5.2 * s, 33 * s);
    ctx.strokeRect(-2.6 * s, -32 * s, 5.2 * s, 33 * s);

    // Upturned curved roof cap over lantern arm
    ctx.fillStyle = sp.collected ? '#322938' : '#241836';
    ctx.beginPath();
    ctx.moveTo(-8 * s, -31 * s);
    ctx.quadraticCurveTo(2 * s, -38 * s, 14 * s, -30 * s);
    ctx.lineTo(12 * s, -27 * s);
    ctx.lineTo(-6 * s, -28 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing crimson-gold spirit lantern
    ctx.fillStyle = sp.collected ? '#7C7280' : '#FF485A';
    ctx.beginPath();
    ctx.ellipse(6.5 * s, -19.5 * s, 5.4 * s, 6.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!sp.collected) {
      ctx.fillStyle = '#FFF2BE';
      ctx.beginPath();
      ctx.ellipse(6.5 * s, -19.5 * s, 2.5 * s, 3.6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = sp.collected ? '#877B6F' : '#8D5F3D';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5 * s;
    ctx.fillRect(-2.5 * s, -28 * s, 5 * s, 29 * s);
    ctx.strokeRect(-2.5 * s, -28 * s, 5 * s, 29 * s);

    // Small cross arm
    ctx.fillRect(-2.5 * s, -26 * s, 10 * s, 3.6 * s);
    ctx.strokeRect(-2.5 * s, -26 * s, 10 * s, 3.6 * s);

    // Hanging lantern body
    ctx.fillStyle = sp.collected ? '#BDBCB2' : '#FFE06E';
    ctx.beginPath();
    ctx.roundRect(2.5 * s, -22 * s, 9 * s, 10 * s, 3 * s);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawSafePointLabel(
  ctx: CanvasRenderingContext2D,
  tile: MapTile,
  cx: number,
  cy: number,
  s: number,
  time: number,
  uiTheme: UiTheme = 'xianxia'
): void {
  const sp = tile.safePoint;
  if (!sp) return;
  const isXianxia = uiTheme === 'xianxia';

  ctx.save();
  if (!sp.collected) {
    const bob = Math.sin(time * 3.1 + sp.id * 1.4) * 2.5 * s;
    ctx.translate(cx, cy - 42 * s + bob);
    const label = `+${sp.bonusSteps}`;
    ctx.font = `700 ${Math.round(13.5 * Math.max(0.88, s))}px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = isXianxia ? '#1F172B' : '#FFFDF4';
    ctx.strokeStyle = isXianxia ? '#E3BC70' : '#C98A1A';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-16, -11, 32, 22, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isXianxia ? '#F7DEB0' : '#8F5907';
    ctx.fillText(label, 0, 0.5);
  } else {
    ctx.translate(cx, cy - 34 * s);
    ctx.strokeStyle = isXianxia ? '#B4A4BA' : '#5F6E61';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-1.5, 4);
    ctx.lineTo(5.5, -4);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws sneaky glowing yellow wolf eyes peeking out when stepsRemaining === 1!
 */
export function drawWolfPeekEyes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
): void {
  const blink = Math.sin(time * 2.2) > 0.92 ? 0.2 : 1;
  ctx.save();
  ctx.translate(x, y);

  // Dark shadowy silhouette tuft
  ctx.fillStyle = 'rgba(34, 30, 38, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing golden-amber eyes
  ctx.fillStyle = '#FFCE45';
  ctx.beginPath();
  ctx.ellipse(-5.5, 0, 3.6, 2.5 * blink, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(5.5, 0, 3.6, 2.5 * blink, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Slit pupils
  ctx.fillStyle = '#241B19';
  ctx.fillRect(-6.0, -1.6 * blink, 1.2, 3.2 * blink);
  ctx.fillRect(5.0, -1.6 * blink, 1.2, 3.2 * blink);

  ctx.restore();
}

/**
 * Draws the stylized storybook gray wolf leaping in ambush when steps run out!
 */
export function drawWolf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  wolf: WolfState,
  scale: number,
  time: number
): void {
  const arc = Math.sin(Math.min(1, wolf.progress) * Math.PI);
  const leapY = -arc * 48 * scale;

  // Shadow on ground
  ctx.save();
  ctx.fillStyle = 'rgba(26, 26, 32, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 34 * scale * (1 - arc * 0.25), 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(x, y + leapY);
  ctx.scale(wolf.facing * scale, scale);
  ctx.rotate((1 - arc) * -0.1 + Math.sin(time * 22) * 0.04);

  // Bushy tail
  ctx.fillStyle = '#585F6B';
  ctx.strokeStyle = '#22242C';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-26, -34);
  ctx.quadraticCurveTo(-58, -56, -62, -28);
  ctx.quadraticCurveTo(-48, -20, -24, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hind legs stretched back during leap
  ctx.fillStyle = '#4B525E';
  ctx.beginPath();
  ctx.roundRect(-42, -26, 26, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Muscular torso
  ctx.fillStyle = '#6A7280';
  ctx.beginPath();
  ctx.ellipse(-2, -32, 32, 18, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lighter furry belly
  ctx.fillStyle = '#C9CDD4';
  ctx.beginPath();
  ctx.ellipse(0, -22, 22, 8.5, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Front paws lunging forward!
  ctx.fillStyle = '#585F6B';
  ctx.beginPath();
  ctx.roundRect(14, -28, 28, 12, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(41, -26);
  ctx.lineTo(47, -23);
  ctx.lineTo(41, -20);
  ctx.fill();

  // Big wolf head & fluffy ruff
  ctx.fillStyle = '#6A7280';
  ctx.beginPath();
  ctx.ellipse(26, -48, 22, 18, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pointed ears
  ctx.fillStyle = '#585F6B';
  ctx.beginPath();
  ctx.moveTo(14, -61);
  ctx.lineTo(8, -80);
  ctx.lineTo(24, -65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, -62);
  ctx.lineTo(31, -82);
  ctx.lineTo(40, -61);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Snout open with mischievous grinning fangs
  ctx.fillStyle = '#585F6B';
  ctx.beginPath();
  ctx.moveTo(36, -54);
  ctx.lineTo(62, -48);
  ctx.lineTo(58, -36);
  ctx.lineTo(32, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Open mouth dark inside
  ctx.fillStyle = '#8C2D36';
  ctx.beginPath();
  ctx.moveTo(36, -44);
  ctx.lineTo(58, -42);
  ctx.lineTo(52, -34);
  ctx.closePath();
  ctx.fill();

  // White fangs
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(44, -44);
  ctx.lineTo(47, -38);
  ctx.lineTo(50, -43);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(51, -43);
  ctx.lineTo(54, -37);
  ctx.lineTo(57, -42);
  ctx.closePath();
  ctx.fill();

  // Black nose tip
  ctx.fillStyle = '#22242C';
  ctx.beginPath();
  ctx.arc(61, -48, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Glowing mischievous amber eye
  ctx.fillStyle = '#FFD046';
  ctx.beginPath();
  ctx.ellipse(32, -52, 5.2, 3.6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22242C';
  ctx.fillRect(31.5, -54.5, 1.8, 5);

  ctx.restore();
}

/**
 * Draws Dad ("Ba") using the exact illustrated character sprite matching the user's
 * reference, taller and broader than the heroine with warm map aura and gentle motion.
 */
export function drawDad(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  dad: DadState,
  scale: number,
  time: number,
  showAura = true,
  uiTheme: UiTheme = 'xianxia'
): void {
  if (uiTheme === 'cute') {
    drawCuteDad(ctx, cx, cy, dad, scale, time, showAura);
    return;
  }

  const sprite = dadLoader.get('default', 'none');
  const walkSin = dad.walking ? Math.sin(dad.phase) : 0;
  const bob = dad.walking ? -Math.abs(walkSin) * 5.2 : 0;
  const tilt = dad.walking ? walkSin * 0.05 : 0;

  // Grounded soft shadow beneath his boots
  ctx.save();
  ctx.fillStyle = 'rgba(26, 36, 32, 0.30)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 30 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle warm golden aura around Dad on the gameplay map
  if (showAura && !dad.walking) {
    const pulse = 1 + Math.sin(time * 2.6) * 0.06;
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy - 18 * scale, 4, cx, cy - 18 * scale, 56 * scale * pulse);
    glow.addColorStop(0, 'rgba(255, 222, 128, 0.42)');
    glow.addColorStop(1, 'rgba(255, 222, 128, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy - 18 * scale, 56 * scale * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (!sprite) {
    ctx.save();
    ctx.fillStyle = '#8C211E';
    ctx.beginPath();
    ctx.arc(cx, cy - 58 * scale, 18 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Taller than the heroine (172 vs 156) so he reads clearly as her protective father
  const targetHeight = 172 * scale;
  drawAnimatedDad(ctx, sprite, {
    x: cx,
    y: cy + bob * scale,
    drawH: targetHeight,
    facing: dad.facing,
    time,
    phase: dad.phase,
    walking: dad.walking,
    tilt,
  });
}

export function drawDadLabel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  time: number,
  uiTheme: UiTheme = 'xianxia'
): void {
  const isXianxia = uiTheme === 'xianxia';
  const bob = Math.sin(time * 3.4) * 2.5 * scale;
  const labelOffset = isXianxia ? 188 * scale : 148 * scale;
  ctx.save();
  ctx.translate(cx, cy - labelOffset + bob);
  ctx.font = `700 ${Math.round(12 * Math.max(0.9, scale * 1.6))}px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = 'BA';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = isXianxia ? '#261829' : '#FFFDF5';
  ctx.strokeStyle = isXianxia ? '#E3BC70' : '#4B7D5F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-tw * 0.5 - 8, -10, tw + 16, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isXianxia ? '#FAF2E6' : '#2E593F';
  ctx.fillText(label, 0, 0.5);
  ctx.restore();
}

/** Floating gleaming golden key collectible to unlock Home gate. */
export function drawKeyProp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  time: number
): void {
  const bob = Math.sin(time * 3.4) * 3.5 * s;
  ctx.save();
  ctx.translate(cx, cy - 12 * s + bob);

  // Soft warm sparkle halo
  const halo = ctx.createRadialGradient(0, -4 * s, 2 * s, 0, -4 * s, 24 * s);
  halo.addColorStop(0, 'rgba(255, 224, 108, 0.65)');
  halo.addColorStop(1, 'rgba(255, 224, 108, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -4 * s, 24 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(-0.45 + Math.sin(time * 2.2) * 0.08);
  ctx.fillStyle = '#FFD048';
  ctx.strokeStyle = '#5A3A0E';
  ctx.lineWidth = 2.0 * s;

  // Key shaft & teeth
  ctx.beginPath();
  ctx.roundRect(4 * s, -3 * s, 16 * s, 6 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(12 * s, 2 * s, 3.2 * s, 6 * s);
  ctx.strokeRect(12 * s, 2 * s, 3.2 * s, 6 * s);
  ctx.fillRect(16.5 * s, 2 * s, 3.2 * s, 4.5 * s);
  ctx.strokeRect(16.5 * s, 2 * s, 3.2 * s, 4.5 * s);

  // Key bow (ring)
  ctx.beginPath();
  ctx.arc(-4 * s, 0, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF5CC';
  ctx.beginPath();
  ctx.arc(-4 * s, 0, 4.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawKeyLabel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  time: number
): void {
  const bob = Math.sin(time * 3.4) * 2.5 * s;
  ctx.save();
  ctx.translate(cx, cy - 38 * s + bob);
  ctx.font = `700 ${Math.round(10.5 * Math.max(0.88, s))}px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText('KHÓA').width;
  ctx.fillStyle = '#FFFDF0';
  ctx.strokeStyle = '#C98A1A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-tw * 0.5 - 6, -9, tw + 12, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8F5907';
  ctx.fillText('KHÓA', 0, 0.5);
  ctx.restore();
}

/** Cute strawberry basket or flower gift for Mom (3-star objective). */
export function drawGiftProp(
  ctx: CanvasRenderingContext2D,
  kind: 'berry' | 'flower',
  cx: number,
  cy: number,
  s: number,
  time: number
): void {
  const bob = Math.sin(time * 3.0 + (kind === 'berry' ? 0 : 1.7)) * 3 * s;
  ctx.save();
  ctx.translate(cx, cy - 8 * s + bob);

  // Soft pastel glow
  const halo = ctx.createRadialGradient(0, -4 * s, 2 * s, 0, -4 * s, 20 * s);
  halo.addColorStop(0, kind === 'berry' ? 'rgba(255, 130, 148, 0.45)' : 'rgba(255, 224, 120, 0.5)');
  halo.addColorStop(1, 'rgba(255, 224, 120, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -4 * s, 20 * s, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'berry') {
    // Little woven basket filled with rosy strawberries
    ctx.fillStyle = '#C79258';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-10 * s, -2 * s);
    ctx.lineTo(10 * s, -2 * s);
    ctx.lineTo(7 * s, 7 * s);
    ctx.lineTo(-7 * s, 7 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Berries
    for (const [bx, by] of [[-4, -4], [4, -4], [0, -7]]) {
      ctx.fillStyle = '#E64D5E';
      ctx.beginPath();
      ctx.arc(bx * s, by * s, 4.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#5CA04E';
    ctx.beginPath();
    ctx.arc(0, -10.5 * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
    // Handle arc
    ctx.strokeStyle = '#8F5E30';
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.arc(0, -2 * s, 8.5 * s, Math.PI, 0);
    ctx.stroke();
  } else {
    // Sunlit daisy bouquet
    ctx.strokeStyle = '#4B8242';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 7 * s);
    ctx.lineTo(0, -7 * s);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + time * 0.4;
      ctx.fillStyle = '#FFF9E8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 6 * s, -8 * s + Math.sin(ang) * 6 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#F7C638';
    ctx.beginPath();
    ctx.arc(0, -8 * s, 4.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/** Alert patrol wolf pacing its route on the map (demon shadow wolf in Xianxia!). */
export function drawPatrolWolf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  facing: 1 | -1,
  scale: number,
  time: number,
  uiTheme: UiTheme = 'xianxia'
): void {
  const isXianxia = uiTheme === 'xianxia';
  const breathe = Math.sin(time * 4.5) * 1.6 * scale;
  ctx.save();
  ctx.translate(cx, cy + 2);

  // Ground shadow
  ctx.fillStyle = 'rgba(28, 24, 34, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 3 * scale, 22 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(facing * scale, scale);
  ctx.translate(0, breathe);

  // Tail
  ctx.fillStyle = isXianxia ? '#261C38' : '#4D5361';
  ctx.strokeStyle = isXianxia ? '#C94D68' : '#1E2028';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.quadraticCurveTo(-36, -34, -34, -14);
  ctx.quadraticCurveTo(-24, -12, -16, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Legs
  ctx.fillStyle = isXianxia ? '#1E152E' : '#3E4350';
  for (const lx of [-13, -4, 6, 13]) {
    ctx.beginPath();
    ctx.roundRect(lx - 3.5, -18, 7, 18, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Body
  ctx.fillStyle = isXianxia ? '#2D2044' : '#5D6475';
  ctx.beginPath();
  ctx.ellipse(0, -24, 21, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ethereal flame mane wisps in Xianxia!
  if (isXianxia) {
    ctx.fillStyle = 'rgba(255, 86, 118, 0.55)';
    for (let i = 0; i < 3; i++) {
      const fx = -8 + i * 8;
      const fy = -34 + Math.sin(time * 6 + i) * 2.5;
      ctx.beginPath();
      ctx.moveTo(fx, -29);
      ctx.lineTo(fx - 7, fy - 12);
      ctx.lineTo(fx + 5, -31);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Head
  ctx.fillStyle = isXianxia ? '#362752' : '#6A7182';
  ctx.beginPath();
  ctx.ellipse(17, -36, 13, 11, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = isXianxia ? '#231836' : '#4E5463';
  ctx.beginPath();
  ctx.moveTo(10, -44);
  ctx.lineTo(7, -56);
  ctx.lineTo(17, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(19, -45);
  ctx.lineTo(23, -57);
  ctx.lineTo(27, -43);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Snout
  ctx.fillStyle = isXianxia ? '#291D3E' : '#525866';
  ctx.beginPath();
  ctx.moveTo(24, -38);
  ctx.lineTo(39, -34);
  ctx.lineTo(36, -27);
  ctx.lineTo(22, -29);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Nose
  ctx.fillStyle = '#1E2028';
  ctx.beginPath();
  ctx.arc(38.5, -34, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Sharp glowing amber/crimson anime eye with glint streak
  if (isXianxia) {
    ctx.strokeStyle = 'rgba(255, 86, 108, 0.72)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(21, -38);
    ctx.lineTo(6, -42);
    ctx.stroke();
  }
  ctx.fillStyle = isXianxia ? '#FF5E78' : '#FFCE45';
  ctx.beginPath();
  ctx.ellipse(21, -38, 3.8, 2.6, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isXianxia ? '#FFF2C8' : '#1E2028';
  ctx.fillRect(20.6, -40, 1.3, 4);

  ctx.restore();
}

/** Soft leafy emerald ring around the girl when hidden inside a bush. */
export function drawStealthRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  time: number
): void {
  const pulse = (Math.sin(time * 3.8) + 1) * 0.5;
  ctx.save();
  ctx.strokeStyle = `rgba(46, 138, 86, ${(0.55 + pulse * 0.35).toFixed(2)})`;
  ctx.lineWidth = 2.4 * s;
  ctx.setLineDash([5 * s, 4 * s]);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2 * s, (25 + pulse * 3) * s, (12.5 + pulse * 1.5) * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a chasing hunter wolf for Quick Mode ("Sói bao vây") with collar & status badge.
 */
export function drawHunterWolf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  facing: 1 | -1,
  scale: number,
  time: number,
  confused: boolean,
  paused: boolean,
  chasingMeat: boolean,
  uiTheme: UiTheme = 'xianxia'
): void {
  const isXianxia = uiTheme === 'xianxia';
  const breathe = paused ? Math.sin(time * 2.2) * 0.8 * scale : Math.sin(time * 7.2) * 1.9 * scale;
  ctx.save();
  ctx.translate(cx, cy + 2);

  // Subtle crimson/amber ground warning ring when actively hunting
  if (!paused && !confused) {
    const pulse = (Math.sin(time * 5.2) + 1) * 0.5;
    ctx.strokeStyle = chasingMeat
      ? `rgba(218, 128, 36, ${(0.45 + pulse * 0.25).toFixed(2)})`
      : `rgba(${isXianxia ? '255, 68, 92' : '202, 54, 48'}, ${(0.5 + pulse * 0.35).toFixed(2)})`;
    ctx.lineWidth = (isXianxia ? 2.4 : 2.0) * scale;
    ctx.beginPath();
    ctx.ellipse(0, 3 * scale, (26 + pulse * 3) * scale, (11.5 + pulse * 1.2) * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(20, 12, 26, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 3 * scale, 22 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.scale(facing * scale, scale);
  ctx.translate(0, breathe);

  // Tail
  ctx.fillStyle = isXianxia ? '#1E142C' : '#3B3F4C';
  ctx.strokeStyle = isXianxia ? '#FF4B68' : '#1C1D24';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.quadraticCurveTo(-38, -38, -36, -15);
  ctx.quadraticCurveTo(-24, -12, -16, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Legs
  ctx.fillStyle = isXianxia ? '#180E24' : '#333642';
  for (const lx of [-13, -4, 6, 13]) {
    ctx.beginPath();
    ctx.roundRect(lx - 3.5, -18, 7, 18, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Body (obsidian demon fur in Xianxia!)
  ctx.fillStyle = isXianxia ? '#261838' : '#4B5060';
  ctx.beginPath();
  ctx.ellipse(0, -24, 21.5, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Blazing crimson spirit aura mane along back in Xianxia!
  if (isXianxia && !paused) {
    ctx.fillStyle = chasingMeat ? 'rgba(255, 180, 72, 0.7)' : 'rgba(255, 62, 86, 0.72)';
    for (let i = 0; i < 4; i++) {
      const fx = -12 + i * 7.5;
      const fy = -34 + Math.sin(time * 9 + i * 1.4) * 3.2;
      ctx.beginPath();
      ctx.moveTo(fx, -28);
      ctx.lineTo(fx - 8, fy - 14);
      ctx.lineTo(fx + 5, -31);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Reddish hunter collar band
  ctx.strokeStyle = chasingMeat ? '#E89B2D' : isXianxia ? '#FF465E' : '#CC453C';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(8, -34);
  ctx.quadraticCurveTo(14, -27, 9, -20);
  ctx.stroke();

  // Head
  ctx.fillStyle = isXianxia ? '#2F1F44' : '#555B6D';
  ctx.strokeStyle = isXianxia ? '#F24E6C' : '#1C1D24';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(17, -36, 13.5, 11.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = isXianxia ? '#1E142C' : '#3B3F4C';
  ctx.beginPath();
  ctx.moveTo(10, -44);
  ctx.lineTo(6, -58);
  ctx.lineTo(17, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(19, -45);
  ctx.lineTo(23, -59);
  ctx.lineTo(28, -43);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Snout
  ctx.fillStyle = isXianxia ? '#241836' : '#464C5B';
  ctx.beginPath();
  ctx.moveTo(24, -38);
  ctx.lineTo(40, -34);
  ctx.lineTo(36, -26);
  ctx.lineTo(22, -29);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Nose
  ctx.fillStyle = '#1A1B22';
  ctx.beginPath();
  ctx.arc(39.5, -34, 2.9, 0, Math.PI * 2);
  ctx.fill();

  // Sharp eye (dramatic anime trailing eye streak when hunting!)
  if (paused) {
    ctx.strokeStyle = '#C9D8EE';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(18, -38);
    ctx.quadraticCurveTo(22, -35, 25, -38);
    ctx.stroke();
  } else {
    if (isXianxia) {
      ctx.strokeStyle = confused ? 'rgba(255, 228, 120, 0.7)' : 'rgba(255, 72, 92, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(21, -38);
      ctx.lineTo(2, -43 - Math.sin(time * 10) * 2);
      ctx.stroke();
    }
    ctx.fillStyle = confused ? '#FFE478' : chasingMeat ? '#FFB84D' : '#FF4E62';
    ctx.beginPath();
    ctx.ellipse(21, -38, 4.0, 2.7, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isXianxia ? '#FFF2D0' : '#1A1B22';
    ctx.fillRect(20.6, -40.2, 1.4, 4.4);
  }

  ctx.restore();

  // Status indicator bubble above head
  const badgeY = -66 * scale + Math.sin(time * 4.5) * 2.5 * scale;
  if (paused) {
    ctx.fillStyle = 'rgba(235, 245, 255, 0.96)';
    ctx.strokeStyle = '#3A6D9C';
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.roundRect(-14 * scale, badgeY - 10 * scale, 28 * scale, 18 * scale, 8 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2F5F8E';
    ctx.font = `700 ${Math.max(9, Math.round(11 * scale))}px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ZZ', 0, badgeY - 0.5 * scale);
  } else if (confused) {
    ctx.fillStyle = 'rgba(255, 250, 224, 0.96)';
    ctx.strokeStyle = '#B88414';
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.arc(0, badgeY - 1 * scale, 10.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9C6808';
    ctx.font = `800 ${Math.max(10, Math.round(13 * scale))}px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, badgeY);
  } else if (chasingMeat) {
    ctx.fillStyle = 'rgba(255, 241, 220, 0.96)';
    ctx.strokeStyle = '#C86D24';
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.arc(0, badgeY - 1 * scale, 10.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B54E1B';
    ctx.font = `800 ${Math.max(10, Math.round(13 * scale))}px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, badgeY);
  }

  ctx.restore();
}

/** Cute bone-in pork chop meat bait lured by wolves in Quick Mode. */
export function drawMeatBait(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  time: number,
  arcOffset: number
): void {
  const pulse = (Math.sin(time * 5.0) + 1) * 0.5;
  ctx.save();
  ctx.translate(cx, cy);

  // Pulsing aroma lure ring on the ground
  ctx.strokeStyle = `rgba(218, 98, 72, ${(0.38 + pulse * 0.3).toFixed(2)})`;
  ctx.lineWidth = 2 * s;
  ctx.setLineDash([4 * s, 3 * s]);
  ctx.beginPath();
  ctx.ellipse(0, 2 * s, (21 + pulse * 4) * s, (10 + pulse * 2) * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Ground shadow
  ctx.fillStyle = 'rgba(38, 26, 20, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 3 * s, 14 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -arcOffset - Math.sin(time * 4) * 1.6 * s);

  // Rising warm scent wisps
  ctx.strokeStyle = 'rgba(255, 240, 212, 0.78)';
  ctx.lineWidth = 2 * s;
  ctx.lineCap = 'round';
  for (const wx of [-6, 2, 8]) {
    const wave = Math.sin(time * 4 + wx) * 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(wx * s, -16 * s);
    ctx.quadraticCurveTo(wx * s + wave, -24 * s, wx * s - wave * 0.5, -31 * s);
    ctx.stroke();
  }

  // Bone handle sticking out
  ctx.fillStyle = '#FFF9EE';
  ctx.strokeStyle = '#3B251B';
  ctx.lineWidth = 2.1 * s;
  ctx.beginPath();
  ctx.roundRect(4 * s, -10 * s, 14 * s, 6 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(17 * s, -10 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.arc(17 * s, -4.5 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Juicy pork chop body
  ctx.fillStyle = '#D95D52';
  ctx.beginPath();
  ctx.ellipse(-3 * s, -8 * s, 13 * s, 9.5 * s, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rim fat highlight
  ctx.fillStyle = '#FCE1C8';
  ctx.beginPath();
  ctx.ellipse(-5 * s, -11.5 * s, 8.5 * s, 4 * s, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Center white bone ring
  ctx.fillStyle = '#FFF7E8';
  ctx.beginPath();
  ctx.arc(-1 * s, -7 * s, 2.8 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Portable disguise bush hugging the girl while active in Quick Mode. */
export function drawDisguiseBush(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  time: number
): void {
  const rustle = Math.sin(time * 3.8) * 1.1 * s;
  ctx.save();
  ctx.translate(cx + rustle, cy + 2 * s);

  // Soft back shadow under disguise
  ctx.fillStyle = 'rgba(24, 52, 30, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2 * s, 22 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark leaf ring covering lower body
  ctx.fillStyle = '#2E6E44';
  ctx.strokeStyle = '#1E462C';
  ctx.lineWidth = 2 * s;
  for (const [bx, by, r] of [
    [-12, -8, 10],
    [12, -8, 10],
    [-4, -12, 11],
    [6, -11, 10.5],
    [0, -4, 11],
  ]) {
    ctx.beginPath();
    ctx.arc(bx * s, by * s, r * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Bright leafy tufts on top
  ctx.fillStyle = '#5BB06E';
  for (const [bx, by, r] of [
    [-10, -10, 6.2],
    [10, -10, 6.2],
    [-2, -13, 6.8],
    [5, -9, 5.5],
  ]) {
    ctx.beginPath();
    ctx.arc(bx * s, by * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny daisy badge so player knows it's their temporary disguise bush
  ctx.fillStyle = '#FFF9E8';
  ctx.beginPath();
  ctx.arc(-6 * s, -12 * s, 2.4 * s, 0, Math.PI * 2);
  ctx.arc(8 * s, -9 * s, 2.1 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

