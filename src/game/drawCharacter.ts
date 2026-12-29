import heroineSpriteUrl from '../assets/images/heroine_sprite_1798508128808.jpg';
import { createSpriteLoader } from './spriteKey';
import type { CharacterPhysics, HairStyle, OutfitPalette } from './types';

const PALETTE_FILTERS: Record<string, string> = {
  berry: 'none',
  sky: 'hue-rotate(192deg) saturate(0.95)',
  buttercup: 'hue-rotate(34deg) saturate(1.08)',
  lavender: 'hue-rotate(-70deg) saturate(0.95)',
};

const heroineLoader = createSpriteLoader(heroineSpriteUrl, 760);

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  char: CharacterPhysics,
  palette: OutfitPalette,
  hairStyle: HairStyle,
  scale = 0.56
): void {
  const filter = PALETTE_FILTERS[palette.id] ?? 'none';
  const sprite = heroineLoader.get(palette.id, filter);
  const walking = char.moving && char.animState !== 'idle';
  const walkSin = walking ? Math.sin(char.phase) : 0;
  const bobY = walking ? -Math.abs(walkSin) * 6.5 : 0;
  const tilt = walking ? walkSin * 0.065 : char.scared ? Math.sin(performance.now() * 0.05) * 0.045 : 0;
  const squashX = walking ? 1 + Math.abs(walkSin) * 0.035 : 1;
  const squashY = walking ? 1 - Math.abs(walkSin) * 0.025 : 1;
  const drawY = screenY - char.hopZ;

  // Grounded soft contact shadow aligned right beneath her boots
  const shadowScale = Math.max(0.72, 1 - char.hopZ / 80);
  ctx.save();
  ctx.fillStyle = 'rgba(26, 36, 32, 0.30)';
  ctx.beginPath();
  ctx.ellipse(
    screenX,
    screenY + 2,
    26 * scale * shadowScale,
    9.5 * scale * shadowScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  if (!sprite) {
    ctx.save();
    ctx.fillStyle = palette.hair;
    ctx.beginPath();
    ctx.arc(screenX, drawY - 46 * scale, 16 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const targetHeight = (hairStyle === 'bob' ? 146 : 156) * scale;
  const aspect = sprite.width / sprite.height;
  const drawW = targetHeight * aspect;
  const drawH = targetHeight;

  ctx.save();
  ctx.translate(screenX, drawY + bobY * scale);
  ctx.scale(char.facing * squashX, squashY);
  ctx.rotate(tilt);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sprite.canvas, -drawW * sprite.footAnchorX, -drawH, drawW, drawH);

  ctx.restore();
}
