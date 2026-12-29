import type { CharacterPhysics, HairStyle, OutfitPalette } from './types';

const INK = '#3B2320';
const SKIN = '#FFE5D0';
const SKIN_SHADE = '#F4C5A8';
const BLUSH = 'rgba(242, 118, 128, 0.48)';
const EYE_DARK = '#2B1816';
const EYE_WARM = '#7A4634';

interface ChibiPose {
  bodyY: number;
  bodyTilt: number;
  headTilt: number;
  capeSwing: number;
  frontLegAngle: number;
  backLegAngle: number;
  frontArmAngle: number;
  backArmAngle: number;
  legLiftFront: number;
  legLiftBack: number;
}

/**
 * Strictly keeps arms, legs, torso, cape, and head STILL when not moving.
 * Only animates cheerful chibi waddle-walk when char.moving === true!
 */
function computeChibiPose(char: CharacterPhysics): ChibiPose {
  if (!char.moving || char.animState === 'idle') {
    return {
      bodyY: 0,
      bodyTilt: 0,
      headTilt: 0,
      capeSwing: 0,
      frontLegAngle: 0,
      backLegAngle: 0,
      frontArmAngle: 0.16,
      backArmAngle: -0.16,
      legLiftFront: 0,
      legLiftBack: 0,
    };
  }

  const s = Math.sin(char.phase);
  const absS = Math.abs(s);

  return {
    bodyY: -absS * 6.2,
    bodyTilt: s * 0.085,
    headTilt: -s * 0.055,
    capeSwing: -Math.abs(Math.sin(char.phase - 0.4)) * 3.5,
    frontLegAngle: s * 0.62,
    backLegAngle: -s * 0.62,
    // Opposite arm swings naturally with leg
    frontArmAngle: -s * 0.68 + 0.12,
    backArmAngle: s * 0.68 - 0.12,
    legLiftFront: Math.max(0, s) * 4.5,
    legLiftBack: Math.max(0, -s) * 4.5,
  };
}

function drawChibiLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  angle: number,
  liftY: number,
  palette: OutfitPalette,
  isBack: boolean
): void {
  ctx.save();
  ctx.translate(hipX, hipY - liftY);
  ctx.rotate(-angle);

  // Cute short chubby leg + white sock
  ctx.fillStyle = isBack ? SKIN_SHADE : SKIN;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-5.8, -1, 11.6, 13.5, 5.5);
  ctx.fill();
  ctx.stroke();

  // White ankle sock band
  ctx.fillStyle = isBack ? '#EAE0CE' : '#FFFBF3';
  ctx.beginPath();
  ctx.roundRect(-6.0, 5.5, 12.0, 7.2, 3.2);
  ctx.fill();
  ctx.stroke();

  // Plump rounded Mary-Jane shoe
  ctx.fillStyle = isBack ? '#402521' : palette.shoe;
  ctx.beginPath();
  ctx.ellipse(2.6, 13.8, 9.0, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!isBack) {
    ctx.fillStyle = 'rgba(255, 248, 236, 0.35)';
    ctx.beginPath();
    ctx.ellipse(5.5, 11.6, 3.1, 1.3, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawChibiArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  angle: number,
  palette: OutfitPalette,
  isBack: boolean
): void {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(angle);

  // Rounded cape sleeve stub
  ctx.fillStyle = isBack ? palette.capeShade : palette.cape;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-6.5, -2.5, 13, 15.5, 6.5);
  ctx.fill();
  ctx.stroke();

  // Cream cuff rim
  ctx.fillStyle = isBack ? '#EAE0CE' : palette.dress;
  ctx.beginPath();
  ctx.roundRect(-6.0, 9.5, 12, 4.5, 2.2);
  ctx.fill();
  ctx.stroke();

  // Tiny cute chubby mitten hand
  ctx.fillStyle = isBack ? SKIN_SHADE : SKIN;
  ctx.beginPath();
  ctx.arc(0, 16.5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawChibiPigtail(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  palette: OutfitPalette,
  isBack: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Puffy bouncy chibi puff pigtail
  ctx.fillStyle = isBack ? palette.hairShade : palette.hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.bezierCurveTo(-18, -14, -27, 4, -18, 22);
  ctx.quadraticCurveTo(-10, 31, -2, 22);
  ctx.quadraticCurveTo(6, 12, 2, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!isBack) {
    ctx.strokeStyle = palette.hairHighlight;
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-9, 6, 7.5, Math.PI * 0.85, Math.PI * 1.48);
    ctx.stroke();
  }

  // Cute round ribbon bow at base
  ctx.fillStyle = palette.ribbon;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(-4.5, -2.5, 5.5, 4.0, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(2.5, 2.0, 5.0, 3.6, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-1, -0.5, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  char: CharacterPhysics,
  palette: OutfitPalette,
  hairStyle: HairStyle,
  scale = 0.56
): void {
  const pose = computeChibiPose(char);
  const drawY = screenY - char.hopZ;

  // Grounded soft contact shadow
  const shadowScale = Math.max(0.75, 1 - char.hopZ / 80);
  ctx.save();
  ctx.fillStyle = 'rgba(28, 44, 28, 0.28)';
  ctx.beginPath();
  ctx.ellipse(screenX, screenY + 2, 28 * scale * shadowScale, 11 * scale * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(screenX, drawY);
  ctx.scale(char.facing * scale, scale);
  ctx.translate(0, pose.bodyY);
  ctx.rotate(pose.bodyTilt);

  // Back leg & back arm
  drawChibiLeg(ctx, -9, -18, pose.backLegAngle, pose.legLiftBack, palette, true);
  drawChibiArm(ctx, -18, -42, pose.backArmAngle, palette, true);

  // Cream ruffled skirt peeking beneath the cozy capelet
  ctx.fillStyle = palette.dress;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-21, -26);
  ctx.lineTo(21, -26);
  ctx.lineTo(25 + pose.capeSwing * 0.4, -15);
  for (let i = 3; i >= 0; i--) {
    const x1 = -25 + (i / 4) * 50;
    const xm = x1 + 6.25;
    ctx.quadraticCurveTo(xm, -9, x1, -15);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front leg
  drawChibiLeg(ctx, 8, -18, pose.frontLegAngle, pose.legLiftFront, palette, false);

  // Cozy rounded Red-Riding-Hood-style chibi capelet / coat
  ctx.fillStyle = palette.cape;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-17, -48);
  ctx.quadraticCurveTo(-28, -32, -26 + pose.capeSwing, -21);
  ctx.quadraticCurveTo(0, -13, 27 + pose.capeSwing * 0.6, -21);
  ctx.quadraticCurveTo(28, -32, 17, -48);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Soft shading fold on back side of cape
  ctx.fillStyle = palette.capeShade;
  ctx.beginPath();
  ctx.moveTo(-30, -50);
  ctx.lineTo(-5, -50);
  ctx.quadraticCurveTo(-10, -28, -18, -12);
  ctx.lineTo(-34, -12);
  ctx.closePath();
  ctx.fill();

  // Warm soft highlight arc on front side
  ctx.fillStyle = palette.capeHighlight;
  ctx.globalAlpha = 0.52;
  ctx.beginPath();
  ctx.ellipse(9, -35, 7, 13, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Gold ribbon trim along cape hem
  ctx.strokeStyle = palette.ribbon;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(-28 + pose.capeSwing, -25.5);
  ctx.quadraticCurveTo(0, -18, 28 + pose.capeSwing * 0.6, -25.5);
  ctx.stroke();
  ctx.restore();

  // Crisp cape outline
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-17, -48);
  ctx.quadraticCurveTo(-28, -32, -26 + pose.capeSwing, -21);
  ctx.quadraticCurveTo(0, -13, 27 + pose.capeSwing * 0.6, -21);
  ctx.quadraticCurveTo(28, -32, 17, -48);
  ctx.closePath();
  ctx.stroke();

  // Chunky cute golden bow tie right under the chibi chin
  ctx.fillStyle = palette.ribbon;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(-6.5, -45, 7.2, 4.6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(8.5, -45, 7.2, 4.6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1, -45.5, 4.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // --- BIG ULTRA-CUTE CHIBI HEAD ---
  ctx.save();
  ctx.translate(1, -80);
  ctx.rotate(pose.headTilt);

  // Back hair mass / far pigtail
  if (hairStyle === 'pigtails') {
    drawChibiPigtail(ctx, -31, 0, char.pigtailAngle * 0.85 - 0.14, palette, true);
  } else {
    ctx.fillStyle = palette.hairShade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(-2, 4, 39, 35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Hood rim peeking softly behind hair crown
  ctx.fillStyle = palette.cape;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(-4, -2, 37.5, Math.PI * 0.65, Math.PI * 1.78);
  ctx.quadraticCurveTo(22, -26, 20, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main hair volume silhouette
  ctx.fillStyle = palette.hairShade;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(-1, -1, 35.5, 32.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Super round, chubby chibi face!
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-28, -2);
  ctx.bezierCurveTo(-31, 24, -15, 31, 3, 31);
  ctx.bezierCurveTo(24, 31, 33, 21, 31, -2);
  ctx.bezierCurveTo(28, -24, -25, -24, -28, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft rosy chibi cheeks
  ctx.fillStyle = BLUSH;
  ctx.beginPath();
  ctx.ellipse(-10.5, 16, 7.6, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(22.5, 15.5, 6.2, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute tiny rosy nose
  ctx.fillStyle = '#E6A78C';
  ctx.beginPath();
  ctx.arc(11.5, 12.6, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Huge sparkling chibi eyes!
  const eyeLX = -2.0;
  const eyeRX = 18.8;
  const eyeY = 6.2;
  const isBlinking = char.blinkDuration > 0 && !char.scared;

  if (isBlinking) {
    ctx.strokeStyle = EYE_DARK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(eyeLX, eyeY + 1, 7.2, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeRX, eyeY + 1, 6.0, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  } else {
    const drawEye = (ex: number, ey: number, rx: number, ry: number) => {
      // Dark upper lash oval
      ctx.fillStyle = EYE_DARK;
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm chestnut-amber lower iris glow
      ctx.fillStyle = EYE_WARM;
      ctx.beginPath();
      ctx.ellipse(ex, ey + ry * 0.28, rx * 0.78, ry * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inner dark pupil
      ctx.fillStyle = EYE_DARK;
      ctx.beginPath();
      ctx.ellipse(ex + 0.4, ey - ry * 0.04, rx * 0.52, ry * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();

      // Big upper-left sparkle catchlight
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(ex + rx * 0.25, ey - ry * 0.34, rx * 0.38, ry * 0.32, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Tiny lower-right sparkle dot
      ctx.beginPath();
      ctx.arc(ex - rx * 0.26, ey + ry * 0.38, rx * 0.18, 0, Math.PI * 2);
      ctx.fill();

      // Cute crisp top eyelash flick
      ctx.strokeStyle = EYE_DARK;
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey - 1, rx + 0.8, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    };

    const sEye = char.scared ? 0.78 : 1;
    drawEye(eyeLX, eyeY, 7.6 * sEye, 8.8 * sEye);
    drawEye(eyeRX, eyeY, 6.2 * sEye, 7.8 * sEye);
  }

  // Mouth: surprised tiny 'o' when wolf leaps out, sweet smile otherwise
  if (char.scared) {
    ctx.fillStyle = '#C95A63';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(10.5, 20.5, 4.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6.2, 18.4);
    ctx.quadraticCurveTo(10.2, 23.0, 14.5, 18.2);
    ctx.stroke();
  }

  // Glossy swept chibi bangs & cheek-framing curls
  ctx.fillStyle = palette.hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.bezierCurveTo(-36, -32, 0, -39, 10, -36);
  ctx.bezierCurveTo(32, -33, 36, -6, 33, 2);
  // Soft rounded scalloped bangs
  ctx.quadraticCurveTo(26, -8, 19, -2);
  ctx.quadraticCurveTo(13, -15, 5, -3);
  ctx.quadraticCurveTo(-2, -16, -9, -1);
  ctx.quadraticCurveTo(-18, -11, -22, 6);
  ctx.quadraticCurveTo(-25, 17, -28, 20);
  ctx.quadraticCurveTo(-33, 14, -34, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Adorable tiny top hair sprout (ahoge)
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.moveTo(-2, -35);
  ctx.quadraticCurveTo(-6, -47, 8, -45);
  ctx.quadraticCurveTo(2, -41, 4, -35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Big anime-chibi hair halo gloss
  ctx.strokeStyle = palette.hairHighlight;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -4, 24.5, Math.PI * 1.15, Math.PI * 1.56);
  ctx.stroke();

  // Near pigtail OR cute bob side hair + bow clip
  if (hairStyle === 'bob') {
    ctx.fillStyle = palette.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-28, -2);
    ctx.quadraticCurveTo(-36, 16, -21, 31);
    ctx.quadraticCurveTo(-14, 28, -16, 16);
    ctx.quadraticCurveTo(-19, 6, -18, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.ribbon;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(-15, -18, 7.0, 4.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-6, -15, 6.2, 3.8, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-10.5, -16.5, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    drawChibiPigtail(ctx, -29, 2, char.pigtailAngle, palette, false);
  }

  ctx.restore();

  // Front chubby arm drawn on top of cape side
  drawChibiArm(ctx, 13, -42, pose.frontArmAngle, palette, false);

  ctx.restore();
}
