import type { CharacterPhysics, DadState, HairStyle, OutfitPalette } from './types';

const INK = '#3B251B';

/**
 * Classic storybook Chibi little girl (Cute theme): big expressive blinking eyes,
 * rosy cheeks, fluttering cape & dress, pigtails or bob hair, lively walking bounce.
 */
export function drawCuteGirl(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  char: CharacterPhysics,
  palette: OutfitPalette,
  hairStyle: HairStyle,
  scale = 0.56,
  time = 0
): void {
  const walking = char.moving && char.animState !== 'idle';
  const walkSin = walking ? Math.sin(char.phase) : 0;
  const walkCos = walking ? Math.cos(char.phase) : 0;
  const breath = Math.sin(time * 2.6) * 0.025;
  const bobY = walking ? -Math.abs(walkSin) * 7.5 : Math.sin(time * 2.6) * 1.4;
  const tilt = walking ? walkSin * 0.08 : char.scared ? Math.sin(time * 32) * 0.055 : Math.sin(time * 1.5) * 0.018;
  const drawY = screenY - char.hopZ;

  // Soft contact shadow
  const shadowScale = Math.max(0.7, 1 - char.hopZ / 80);
  ctx.save();
  ctx.fillStyle = 'rgba(32, 42, 32, 0.28)';
  ctx.beginPath();
  ctx.ellipse(screenX, screenY + 2, 24 * scale * shadowScale, 9 * scale * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(screenX, drawY + bobY * scale);
  ctx.scale(char.facing * scale * 1.05, scale * 1.05);
  ctx.rotate(tilt);

  const swingLeft = walking ? walkSin * 0.55 : 0;
  const swingRight = walking ? -walkSin * 0.55 : 0;
  const armWave = !walking && !char.scared ? Math.sin(time * 2.4) * 0.14 : 0;

  // Back leg & shoe
  ctx.save();
  ctx.translate(8, -24);
  ctx.rotate(swingRight);
  ctx.fillStyle = '#FFE4CE';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-6, 0, 12, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette.shoe;
  ctx.beginPath();
  ctx.ellipse(2, 20, 10, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Back flowing hair mass
  const hairSway = walking ? -walkSin * 0.16 : Math.sin(time * 2.2) * 0.06;
  ctx.save();
  ctx.translate(0, -76);
  ctx.rotate(hairSway * 0.6);
  ctx.fillStyle = palette.hairShade;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  if (hairStyle === 'pigtails') {
    // Left pigtail
    ctx.save();
    ctx.translate(-32, 0);
    ctx.rotate(0.28 + hairSway);
    ctx.beginPath();
    ctx.ellipse(-6, 18, 13, 21, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.ribbon;
    ctx.beginPath();
    ctx.roundRect(-10, -4, 16, 8, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Right pigtail
    ctx.save();
    ctx.translate(32, 0);
    ctx.rotate(-0.28 - hairSway);
    ctx.fillStyle = palette.hairShade;
    ctx.beginPath();
    ctx.ellipse(6, 18, 13, 21, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.ribbon;
    ctx.beginPath();
    ctx.roundRect(-6, -4, 16, 8, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.roundRect(-38, -22, 76, 48, [36, 36, 22, 22]);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Front leg & shoe
  ctx.save();
  ctx.translate(-8, -24);
  ctx.rotate(swingLeft);
  ctx.fillStyle = '#FFE4CE';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-6, 0, 12, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette.shoe;
  ctx.beginPath();
  ctx.ellipse(2, 20, 10, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Cute puffy dress under cape
  ctx.save();
  ctx.scale(1 + breath, 1 - breath * 0.5);
  ctx.fillStyle = palette.dress;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-16, -54);
  ctx.lineTo(16, -54);
  ctx.lineTo(28, -20);
  ctx.quadraticCurveTo(0, -14, -28, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing little cape / cloak
  const capeLift = walking ? Math.abs(walkCos) * 4 : Math.sin(time * 2.1) * 2.2;
  ctx.fillStyle = palette.cape;
  ctx.beginPath();
  ctx.moveTo(-14, -58);
  ctx.lineTo(14, -58);
  ctx.quadraticCurveTo(28, -42, 32 + capeLift, -26 - capeLift * 0.4);
  ctx.quadraticCurveTo(0, -18, -32 - capeLift * 0.6, -26);
  ctx.quadraticCurveTo(-28, -42, -14, -58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cape highlight fold
  ctx.fillStyle = palette.capeHighlight;
  ctx.beginPath();
  ctx.ellipse(-9, -42, 5.5, 11, 0.28, 0, Math.PI * 2);
  ctx.fill();

  // Neck ribbon bow
  ctx.fillStyle = palette.ribbon;
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(-10, -49);
  ctx.lineTo(-8, -58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(10, -49);
  ctx.lineTo(8, -58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Arms
  ctx.save();
  ctx.translate(-18, -50);
  ctx.rotate(walking ? swingRight * 0.9 : 0.28 + armWave);
  ctx.fillStyle = palette.cape;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-5.5, -2, 11, 18, 5.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFE4CE';
  ctx.beginPath();
  ctx.arc(0, 17, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(18, -50);
  ctx.rotate(walking ? swingLeft * 0.9 : char.scared ? -0.9 + Math.sin(time * 34) * 0.2 : -0.32 - armWave);
  ctx.fillStyle = palette.cape;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-5.5, -2, 11, 18, 5.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFE4CE';
  ctx.beginPath();
  ctx.arc(0, 17, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Head with gentle tilt
  ctx.save();
  ctx.translate(0, -82);
  ctx.rotate(walking ? walkCos * 0.04 : Math.sin(time * 1.9) * 0.04);

  // Cute round face
  ctx.fillStyle = '#FFE8D4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hood / hair top dome
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.arc(0, -5, 33, Math.PI * 0.98, Math.PI * 2.02);
  ctx.quadraticCurveTo(28, -2, 18, -9);
  ctx.quadraticCurveTo(8, -1, 0, -11);
  ctx.quadraticCurveTo(-10, -2, -20, -9);
  ctx.quadraticCurveTo(-30, -2, -33, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hair glossy highlight
  ctx.fillStyle = palette.hairHighlight;
  ctx.beginPath();
  ctx.ellipse(-10, -22, 11, 4.5, -0.32, 0, Math.PI * 2);
  ctx.fill();

  // Little red hood / cap rim accent
  ctx.fillStyle = palette.cape;
  ctx.beginPath();
  ctx.arc(0, -16, 20, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette.ribbon;
  ctx.beginPath();
  ctx.arc(16, -24, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(242, 128, 134, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-16, 10, 6.2, 3.8, 0, 0, Math.PI * 2);
  ctx.ellipse(16, 10, 6.2, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blinking big storybook eyes
  const isBlinking = char.blinkDuration > 0 || (time % 3.6 > 3.46 && !char.scared);
  if (isBlinking) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-11, 3, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, 3, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(-11, 2, 5.2, char.scared ? 7 : 6.4, 0, 0, Math.PI * 2);
    ctx.ellipse(11, 2, 5.2, char.scared ? 7 : 6.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling eye highlights
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-12.5, 0, 2.2, 0, Math.PI * 2);
    ctx.arc(9.5, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expression mouth
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  if (char.scared) {
    ctx.fillStyle = '#C95A5A';
    ctx.beginPath();
    ctx.ellipse(0, 14, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 10, 5.5, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }

  ctx.restore(); // head
  ctx.restore(); // root
}

/**
 * Classic warm storybook Chibi Dad (Cute theme): cozy sweater vest, neat mustache,
 * gentle smile, waving hand, and friendly stride when coming to pick up his daughter.
 */
export function drawCuteDad(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  dad: DadState,
  scale: number,
  time: number,
  showAura = true
): void {
  const walkSin = dad.walking ? Math.sin(dad.phase) : 0;
  const bob = dad.walking ? -Math.abs(walkSin) * 5 : Math.sin(time * 2.0) * 1.3;
  const tilt = dad.walking ? walkSin * 0.05 : Math.sin(time * 1.3) * 0.015;

  // Ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(30, 42, 30, 0.26)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 26 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (showAura && !dad.walking) {
    const pulse = 1 + Math.sin(time * 2.8) * 0.06;
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy - 12 * scale, 4, cx, cy - 12 * scale, 44 * scale * pulse);
    glow.addColorStop(0, 'rgba(255, 224, 130, 0.45)');
    glow.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy - 12 * scale, 44 * scale * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, cy + bob * scale);
  ctx.scale(dad.facing * scale * 1.12, scale * 1.12);
  ctx.rotate(tilt);

  const legSwing = dad.walking ? walkSin * 0.42 : 0;

  // Back leg
  ctx.save();
  ctx.translate(8, -28);
  ctx.rotate(-legSwing);
  ctx.fillStyle = '#4A5B6E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5B3A26';
  ctx.beginPath();
  ctx.ellipse(3, 24, 11, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Front leg
  ctx.save();
  ctx.translate(-8, -28);
  ctx.rotate(legSwing);
  ctx.fillStyle = '#4A5B6E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5B3A26';
  ctx.beginPath();
  ctx.ellipse(3, 24, 11, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Warm cream shirt & forest-green cozy sweater vest
  ctx.fillStyle = '#FFF6E4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-24, -72, 48, 48, [16, 16, 12, 12]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4F7D5B';
  ctx.beginPath();
  ctx.roundRect(-22, -68, 44, 42, [12, 12, 10, 10]);
  ctx.fill();
  ctx.stroke();

  // Shirt V-collar & warm buttons
  ctx.fillStyle = '#FFF6E4';
  ctx.beginPath();
  ctx.moveTo(-10, -70);
  ctx.lineTo(10, -70);
  ctx.lineTo(0, -52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#E2B45B';
  ctx.beginPath();
  ctx.arc(0, -44, 2.5, 0, Math.PI * 2);
  ctx.arc(0, -34, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Left arm (swings gently)
  ctx.save();
  ctx.translate(-22, -62);
  ctx.rotate(dad.walking ? -legSwing * 0.9 : 0.25);
  ctx.fillStyle = '#FFF6E4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-6, -2, 12, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FCD9BE';
  ctx.beginPath();
  ctx.arc(0, 23, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Right arm (waves happily when waiting!)
  ctx.save();
  ctx.translate(22, -62);
  const waveAngle = dad.walking ? legSwing * 0.9 : -2.1 + Math.sin(time * 4.5) * 0.26;
  ctx.rotate(waveAngle);
  ctx.fillStyle = '#FFF6E4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-6, -2, 12, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FCD9BE';
  ctx.beginPath();
  ctx.arc(0, 23, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(0, -96);
  ctx.rotate(Math.sin(time * 1.6) * 0.03);
  ctx.fillStyle = '#FCD9BE';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neat brown hair cap
  ctx.fillStyle = '#5B3D2E';
  ctx.beginPath();
  ctx.arc(0, -6, 28, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(22, -1, 10, -8);
  ctx.quadraticCurveTo(0, -14, -12, -8);
  ctx.quadraticCurveTo(-24, -1, -28, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cozy glasses / smiling eyes
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-9, 1, 3.3, 0, Math.PI * 2);
  ctx.arc(9, 1, 3.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#6D4B34';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-9, 1, 6.8, 0, Math.PI * 2);
  ctx.arc(9, 1, 6.8, 0, Math.PI * 2);
  ctx.moveTo(-2.2, 1);
  ctx.lineTo(2.2, 1);
  ctx.stroke();

  // Warm mustache & smile
  ctx.fillStyle = '#5B3D2E';
  ctx.beginPath();
  ctx.ellipse(-6, 10, 6.5, 3, -0.18, 0, Math.PI * 2);
  ctx.ellipse(6, 10, 6.5, 3, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 12, 4.5, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(235, 130, 120, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-15, 8, 4.5, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(15, 8, 4.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}
