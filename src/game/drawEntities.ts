import type { DadState, MapTile, WolfState } from './types';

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
  locked = false
): void {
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
  locked = false
): void {
  const bob = Math.sin(time * 2.8) * 2.5 * s;
  ctx.save();
  ctx.translate(cx, cy - 60 * s + bob);
  ctx.font = `700 ${Math.round(11.5 * Math.max(0.9, s))}px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = locked ? 'CẦN KHÓA' : 'NHÀ';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = locked ? '#FFF7E0' : '#FFF9EC';
  ctx.strokeStyle = locked ? '#B87A14' : '#B84B3E';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-tw * 0.5 - 7, -10, tw + 14, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = locked ? '#8C5604' : '#993429';
  ctx.fillText(label, 0, 0.5);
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
  time: number
): void {
  const sp = tile.safePoint;
  if (!sp) return;

  ctx.save();
  ctx.translate(cx, cy + 1 * s);

  // Mossy stone shrine pad
  ctx.fillStyle = sp.collected ? '#C6C5B8' : '#E7DEC8';
  ctx.strokeStyle = sp.collected ? '#86877D' : '#8A7B63';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.ellipse(0, 1 * s, 19 * s, 9.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!sp.collected) {
    // Warm golden sanctuary pulse ring
    const pulse = (Math.sin(time * 3.4 + sp.id) + 1) * 0.5;
    ctx.strokeStyle = `rgba(247, 196, 68, ${(0.35 + pulse * 0.45).toFixed(2)})`;
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.ellipse(0, 1 * s, (21 + pulse * 5) * s, (10.5 + pulse * 2.5) * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Soft vertical lantern glow halo
    const halo = ctx.createRadialGradient(-10 * s, -22 * s, 2 * s, -10 * s, -22 * s, 26 * s);
    halo.addColorStop(0, 'rgba(255, 224, 120, 0.58)');
    halo.addColorStop(1, 'rgba(255, 224, 120, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(-10 * s, -22 * s, 26 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute wooden lantern post off to the left so the girl stands cleanly beside it
  ctx.translate(-12 * s, 0);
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

  ctx.restore();
}

export function drawSafePointLabel(
  ctx: CanvasRenderingContext2D,
  tile: MapTile,
  cx: number,
  cy: number,
  s: number,
  time: number
): void {
  const sp = tile.safePoint;
  if (!sp) return;

  ctx.save();
  if (!sp.collected) {
    const bob = Math.sin(time * 3.1 + sp.id * 1.4) * 2.5 * s;
    ctx.translate(cx, cy - 42 * s + bob);
    const label = `+${sp.bonusSteps}`;
    ctx.font = `700 ${Math.round(13.5 * Math.max(0.88, s))}px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#FFFDF4';
    ctx.strokeStyle = '#C98A1A';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-16, -11, 32, 22, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8F5907';
    ctx.fillText(label, 0, 0.5);
  } else {
    ctx.translate(cx, cy - 34 * s);
    ctx.strokeStyle = '#5F6E61';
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
 * Draws cozy Dad ("Ba") stepping out of the cottage with a warm lantern to meet his daughter!
 */
export function drawDad(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  dad: DadState,
  scale: number,
  time: number,
  showAura = true
): void {
  const walkSwing = dad.walking ? Math.sin(dad.phase) : 0;
  const bob = dad.walking ? -Math.abs(walkSwing) * 4.5 : 0;
  const wave = !dad.walking ? Math.sin(time * 5.8) * 0.25 : 0;

  // Soft ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(28, 44, 28, 0.26)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 26 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gentle warm lantern aura on ground around Dad (used on map, hidden on cottage rug)
  if (showAura && !dad.walking) {
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy - 12 * scale, 2, cx, cy - 12 * scale, 48 * scale);
    glow.addColorStop(0, 'rgba(255, 224, 128, 0.42)');
    glow.addColorStop(1, 'rgba(255, 224, 128, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy - 12 * scale, 48 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(dad.facing * scale, scale);
  ctx.translate(0, bob);

  // Back leg (taller adult proportions)
  ctx.save();
  ctx.translate(-8, -36);
  ctx.rotate(walkSwing * 0.52);
  ctx.fillStyle = '#4B555D';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-7, -2, 14, 34, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4F352A';
  ctx.beginPath();
  ctx.ellipse(3, 32, 10.5, 5.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Front leg
  ctx.save();
  ctx.translate(8, -36);
  ctx.rotate(-walkSwing * 0.52);
  ctx.fillStyle = '#5B6770';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-7, -2, 14, 34, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5B3A2C';
  ctx.beginPath();
  ctx.ellipse(3, 32, 10.5, 5.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Back arm carrying warm golden lantern
  ctx.save();
  ctx.translate(-19, -76);
  ctx.rotate(-0.2 + walkSwing * 0.35);
  ctx.fillStyle = '#4D7C5F';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-6.5, -2, 13, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F7CFB4';
  ctx.beginPath();
  ctx.arc(0, 30, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Small glowing lantern dangling from hand
  ctx.fillStyle = '#FFE074';
  ctx.beginPath();
  ctx.roundRect(-6, 34, 12, 14, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Cozy sage-green sweater torso (broader & taller)
  ctx.fillStyle = '#5E9271';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.7;
  ctx.beginPath();
  ctx.roundRect(-23, -84, 46, 52, 14);
  ctx.fill();
  ctx.stroke();

  // Warm cream shirt collar peek
  ctx.fillStyle = '#FFF6E5';
  ctx.beginPath();
  ctx.moveTo(-10, -84);
  ctx.lineTo(0, -70);
  ctx.lineTo(10, -84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cozy plaid scarf tie
  ctx.fillStyle = '#D98E4E';
  ctx.beginPath();
  ctx.roundRect(-16, -87, 32, 9.5, 4.5);
  ctx.fill();
  ctx.stroke();

  // Front arm waving cheerfully!
  ctx.save();
  ctx.translate(21, -74);
  ctx.rotate(dad.walking ? -walkSwing * 0.48 : -2.25 + wave);
  ctx.fillStyle = '#5E9271';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-6.5, -2, 13, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFE0C7';
  ctx.beginPath();
  ctx.arc(0, 30, 5.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Friendly round storybook Dad head
  ctx.save();
  ctx.translate(0, -110);
  ctx.fillStyle = '#FFE0C7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.7;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 24.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Short warm brown hair cap
  ctx.fillStyle = '#4B3227';
  ctx.beginPath();
  ctx.arc(0, -5, 26.8, Math.PI * 0.92, Math.PI * 2.08);
  ctx.quadraticCurveTo(17, -8, 12, -14);
  ctx.quadraticCurveTo(4, -5, -8, -12);
  ctx.quadraticCurveTo(-17, -8, -25, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rosy friendly cheeks
  ctx.fillStyle = 'rgba(235, 130, 122, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-9, 9, 5.0, 2.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(15, 9, 4.3, 2.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Kind eyes
  ctx.fillStyle = '#2B1B18';
  ctx.beginPath();
  ctx.arc(-4, 2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(12, 2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-3, 0.5, 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(13, 0.5, 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Warm reassuring smile
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.quadraticCurveTo(5, 16, 10, 11);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

export function drawDadLabel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  time: number
): void {
  const bob = Math.sin(time * 3.4) * 2.5 * scale;
  ctx.save();
  ctx.translate(cx, cy - 150 * scale + bob);
  ctx.font = `700 ${Math.round(12 * Math.max(0.9, scale * 1.6))}px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = 'BA';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = '#4B7D5F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-tw * 0.5 - 8, -10, tw + 16, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2E593F';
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

/** Alert dark-slate patrol wolf pacing its route on the map. */
export function drawPatrolWolf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  facing: 1 | -1,
  scale: number,
  time: number
): void {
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
  ctx.fillStyle = '#4D5361';
  ctx.strokeStyle = '#1E2028';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.quadraticCurveTo(-36, -34, -34, -14);
  ctx.quadraticCurveTo(-24, -12, -16, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Legs
  ctx.fillStyle = '#3E4350';
  for (const lx of [-13, -4, 6, 13]) {
    ctx.beginPath();
    ctx.roundRect(lx - 3.5, -18, 7, 18, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Body
  ctx.fillStyle = '#5D6475';
  ctx.beginPath();
  ctx.ellipse(0, -24, 21, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#6A7182';
  ctx.beginPath();
  ctx.ellipse(17, -36, 13, 11, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = '#4E5463';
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
  ctx.fillStyle = '#525866';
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

  // Sharp glowing amber eye
  ctx.fillStyle = '#FFCE45';
  ctx.beginPath();
  ctx.ellipse(21, -38, 3.8, 2.6, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1E2028';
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
  chasingMeat: boolean
): void {
  const breathe = paused ? Math.sin(time * 2.2) * 0.8 * scale : Math.sin(time * 7.2) * 1.9 * scale;
  ctx.save();
  ctx.translate(cx, cy + 2);

  // Subtle crimson/amber ground warning ring when actively hunting
  if (!paused && !confused) {
    const pulse = (Math.sin(time * 5.2) + 1) * 0.5;
    ctx.strokeStyle = chasingMeat
      ? `rgba(218, 128, 36, ${(0.45 + pulse * 0.25).toFixed(2)})`
      : `rgba(202, 54, 48, ${(0.4 + pulse * 0.3).toFixed(2)})`;
    ctx.lineWidth = 2.0 * scale;
    ctx.beginPath();
    ctx.ellipse(0, 3 * scale, (26 + pulse * 3) * scale, (11.5 + pulse * 1.2) * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(28, 22, 32, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 3 * scale, 22 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.scale(facing * scale, scale);
  ctx.translate(0, breathe);

  // Tail
  ctx.fillStyle = '#3B3F4C';
  ctx.strokeStyle = '#1C1D24';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.quadraticCurveTo(-38, -38, -36, -15);
  ctx.quadraticCurveTo(-24, -12, -16, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Legs
  ctx.fillStyle = '#333642';
  for (const lx of [-13, -4, 6, 13]) {
    ctx.beginPath();
    ctx.roundRect(lx - 3.5, -18, 7, 18, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Body (darker slate fur than patrol wolf)
  ctx.fillStyle = '#4B5060';
  ctx.beginPath();
  ctx.ellipse(0, -24, 21.5, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Reddish hunter collar band
  ctx.strokeStyle = chasingMeat ? '#E89B2D' : '#CC453C';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(8, -34);
  ctx.quadraticCurveTo(14, -27, 9, -20);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#555B6D';
  ctx.strokeStyle = '#1C1D24';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(17, -36, 13.5, 11.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = '#3B3F4C';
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
  ctx.fillStyle = '#464C5B';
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

  // Sharp eye (turns dreamy/calm when paused, bright amber when hunting)
  if (paused) {
    ctx.strokeStyle = '#C9D8EE';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(18, -38);
    ctx.quadraticCurveTo(22, -35, 25, -38);
    ctx.stroke();
  } else {
    ctx.fillStyle = confused ? '#FFE478' : chasingMeat ? '#FFB84D' : '#FF5A4E';
    ctx.beginPath();
    ctx.ellipse(21, -38, 4.0, 2.7, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1A1B22';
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

