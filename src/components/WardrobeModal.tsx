import { useEffect, useRef, useState } from 'react';
import { Footprints, MoonStar, Pause, Sun, X } from 'lucide-react';
import { drawCharacter } from '../game/drawCharacter';
import {
  OUTFIT_PALETTES,
  type CharacterPhysics,
  type HairStyle,
  type TimeOfDay,
  type UiTheme,
} from '../game/types';

interface WardrobeModalProps {
  uiTheme?: UiTheme;
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
  onChangePalette: (paletteId: string) => void;
  onChangeHairStyle: (style: HairStyle) => void;
  onChangeTimeOfDay: (timeOfDay: TimeOfDay) => void;
  onClose: () => void;
}

export function WardrobeModal({
  uiTheme = 'xianxia',
  paletteId,
  hairStyle,
  timeOfDay,
  onChangePalette,
  onChangeHairStyle,
  onChangeTimeOfDay,
  onClose,
}: WardrobeModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewWalk, setPreviewWalk] = useState(false);
  const isXianxia = uiTheme === 'xianxia';

  const liveRef = useRef({ paletteId, hairStyle, timeOfDay, previewWalk, uiTheme });
  liveRef.current = { paletteId, hairStyle, timeOfDay, previewWalk, uiTheme };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 260;
    const height = 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const t = (now - start) / 1000;
      const { paletteId: pid, hairStyle: hs, timeOfDay: tod, previewWalk: walking, uiTheme: theme } =
        liveRef.current;
      const palette = OUTFIT_PALETTES.find((p) => p.id === pid) ?? OUTFIT_PALETTES[0];
      const isSunset = tod === 'sunset';
      const xianxia = theme === 'xianxia';

      ctx.clearRect(0, 0, width, height);

      // Mirror alcove backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      if (xianxia) {
        bg.addColorStop(0, isSunset ? '#151226' : '#3C2B45');
        bg.addColorStop(1, isSunset ? '#392344' : '#6A4455');
      } else {
        bg.addColorStop(0, isSunset ? '#4D3849' : '#F4E4CB');
        bg.addColorStop(1, isSunset ? '#6E4C47' : '#DFC39B');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Mirror frame (ornate lacquer gold moon-mirror for xianxia, warm wood for cute)
      ctx.fillStyle = xianxia ? (isSunset ? '#251B38' : '#4E3148') : isSunset ? '#6A4E5D' : '#FBF6EE';
      ctx.strokeStyle = xianxia ? '#C9A462' : '#6E4529';
      ctx.lineWidth = xianxia ? 6 : 8;
      ctx.beginPath();
      ctx.roundRect(38, 22, width - 76, height - 56, [92, 92, 16, 16]);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = xianxia ? '#3B1921' : '#3B251B';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Subtle diagonal mirror shimmer
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(42, 26, width - 84, height - 64, [88, 88, 12, 12]);
      ctx.clip();
      ctx.fillStyle = xianxia
        ? 'rgba(255, 220, 232, 0.12)'
        : isSunset
          ? 'rgba(255, 212, 160, 0.14)'
          : 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.moveTo(64, 18);
      ctx.lineTo(106, 18);
      ctx.lineTo(42, 220);
      ctx.lineTo(14, 220);
      ctx.closePath();
      ctx.fill();

      // Woven mat inside mirror
      ctx.fillStyle = xianxia ? '#7A2633' : isSunset ? '#9A4D46' : '#C85E54';
      ctx.beginPath();
      ctx.ellipse(width * 0.5, 224, 68, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = xianxia ? '#D9B36C' : isSunset ? '#E5C69A' : '#F4DFBD';
      ctx.beginPath();
      ctx.ellipse(width * 0.5, 224, 46, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Stand floor strip
      ctx.fillStyle = xianxia ? '#24141D' : '#9C6B43';
      ctx.fillRect(0, height - 34, width, 34);
      ctx.fillStyle = xianxia ? '#C9A462' : '#3B251B';
      ctx.fillRect(0, height - 35, width, 2);

      // Actual live character renderer
      const blinkCycle = t % 3.5;
      const girl: CharacterPhysics = {
        gx: 0,
        gy: 0,
        facing: 1,
        moving: walking,
        animState: walking ? 'walk' : 'idle',
        phase: walking ? t * 7.2 : 0,
        blinkTimer: 1,
        blinkDuration: blinkCycle > 3.37 ? 0.13 : 0,
        stepSoundCooldown: 0,
        pigtailAngle: walking ? Math.sin(t * 7.2) * 0.16 : 0,
        pigtailVel: 0,
        hopZ: walking ? Math.abs(Math.sin(t * 7.2)) * 4.5 : 0,
        scared: false,
      };
      drawCharacter(ctx, width * 0.5, 224, girl, palette, hs, xianxia ? 1.4 : 1.55, t, theme);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const currentPalette = OUTFIT_PALETTES.find((p) => p.id === paletteId) ?? OUTFIT_PALETTES[0];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-4 py-6 backdrop-blur-[2px] ${
        isXianxia ? 'bg-[#0F0B19]/65' : 'bg-[#2B1B14]/45'
      }`}
      onClick={onClose}
    >
      <div
        className={`max-h-[92vh] w-full max-w-[660px] overflow-y-auto rounded-2xl border-2 p-5 sm:p-6 ${
          isXianxia
            ? 'border-[#C9A462]/65 bg-[#1D162B] text-[#FAF2E6] shadow-[0_18px_48px_rgba(6,4,14,0.65)]'
            : 'border-[#3B251B] bg-[#FFFCF5] text-[#3B251B] shadow-[0_12px_36px_rgba(43,27,20,0.34)]'
        }`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wardrobe-modal-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="wardrobe-modal-title" className="font-display text-2xl font-bold tracking-tight">
              Phòng thay đồ
            </h2>
            <p className={`mt-0.5 text-xs font-medium ${isXianxia ? 'text-[#C9B7C9]' : 'text-[#7B604C]'}`}>
              {isXianxia
                ? 'Chọn sắc áo, dáng hiển thị và ánh sáng nguyệt môn'
                : 'Chọn trang phục, kiểu tóc và ánh sáng cửa sổ cho bé gái'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
              isXianxia
                ? 'border-[#C9A462]/30 bg-white/5 text-[#FAF2E6] hover:bg-white/12'
                : 'border-[#3B251B]/15 bg-black/[0.04] text-[#3B251B] hover:bg-black/[0.08]'
            }`}
            aria-label="Đóng phòng thay đồ"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-[260px_1fr] sm:items-start">
          {/* Mirror live preview column */}
          <div className="flex flex-col items-center gap-2.5">
            <canvas
              ref={canvasRef}
              className={`h-[280px] w-[260px] overflow-hidden rounded-xl border-2 shadow-inner ${
                isXianxia ? 'border-[#C9A462]/65' : 'border-[#3B251B]'
              }`}
              aria-label="Gương xem trước trang phục"
            />
            <button
              type="button"
              onClick={() => setPreviewWalk((prev) => !prev)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                previewWalk
                  ? isXianxia
                    ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6]'
                    : 'border-[#3B251B] bg-[#3B251B] text-[#FFFDF8]'
                  : isXianxia
                    ? 'border-[#C9A462]/35 bg-white/5 text-[#FAF2E6] hover:bg-white/12'
                    : 'border-[#3B251B]/20 bg-[#F8EFE0] text-[#3B251B] hover:bg-[#EFE2CE]'
              }`}
            >
              {previewWalk ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Đứng yên</span>
                </>
              ) : (
                <>
                  <Footprints className="h-3.5 w-3.5" />
                  <span>Xem thử bước đi</span>
                </>
              )}
            </button>
          </div>

          {/* Options column */}
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className={`text-xs font-bold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#6A4A35]'}`}>
                  Màu áo choàng &amp; váy
                </p>
                <span className={`text-xs font-semibold ${isXianxia ? 'text-[#FAF2E6]' : 'text-[#3B251B]'}`}>
                  {currentPalette.label}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {OUTFIT_PALETTES.map((palette) => {
                  const selected = paletteId === palette.id;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      onClick={() => onChangePalette(palette.id)}
                      className={`flex h-11 items-center gap-2.5 rounded-xl border-2 px-3 text-left text-xs font-semibold transition ${
                        selected
                          ? isXianxia
                            ? 'border-[#E3BC70] bg-[#2D2240] text-[#FAF2E6]'
                            : 'border-[#3B251B] bg-[#FFF4E0] text-[#3B251B] shadow-[0_2px_0_#3B251B]'
                          : isXianxia
                            ? 'border-white/12 bg-white/5 text-[#DCD0DE] hover:border-[#C9A462]/50'
                            : 'border-[#3B251B]/12 bg-white text-[#5C402C] hover:border-[#3B251B]/35'
                      }`}
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-black/25 shadow-xs"
                        style={{ backgroundColor: palette.swatch }}
                      />
                      <span className="truncate">{palette.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className={`mb-2 text-xs font-bold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#6A4A35]'}`}>
                Kiểu tóc
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  isXianxia
                    ? ([
                        ['pigtails', 'Bản chuẩn', 'Dáng thanh thoát'],
                        ['bob', 'Nhỏ gọn', 'Dáng gọn gàng'],
                      ] as Array<[HairStyle, string, string]>)
                    : ([
                        ['pigtails', 'Tóc bím', 'Dễ thương năng động'],
                        ['bob', 'Tóc ngắn', 'Gọn gàng tinh nghịch'],
                      ] as Array<[HairStyle, string, string]>)
                ).map(([style, label, sub]) => {
                  const selected = hairStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => onChangeHairStyle(style)}
                      className={`rounded-xl border-2 px-3 py-2.5 text-left transition ${
                        selected
                          ? isXianxia
                            ? 'border-[#E3BC70] bg-[#2D2240] text-[#FAF2E6]'
                            : 'border-[#3B251B] bg-[#FFF4E0] text-[#3B251B] shadow-[0_2px_0_#3B251B]'
                          : isXianxia
                            ? 'border-white/12 bg-white/5 text-[#DCD0DE] hover:border-[#C9A462]/50'
                            : 'border-[#3B251B]/12 bg-white text-[#5C402C] hover:border-[#3B251B]/35'
                      }`}
                    >
                      <div className="text-xs font-bold">{label}</div>
                      <div className="mt-0.5 text-[11px] font-medium opacity-75">{sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className={`mb-2 text-xs font-bold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#6A4A35]'}`}>
                Ánh sáng trong nhà &amp; bản đồ
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeTimeOfDay('day')}
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl border-2 text-xs font-bold transition ${
                    timeOfDay === 'day'
                      ? isXianxia
                        ? 'border-[#E3BC70] bg-[#2D2240] text-[#FAF2E6]'
                        : 'border-[#3B251B] bg-[#FFF4E0] text-[#3B251B] shadow-[0_2px_0_#3B251B]'
                      : isXianxia
                        ? 'border-white/12 bg-white/5 text-[#DCD0DE] hover:border-[#C9A462]/50'
                        : 'border-[#3B251B]/12 bg-white text-[#5C402C] hover:border-[#3B251B]/35'
                  }`}
                >
                  <Sun className="h-4 w-4 text-[#E3BC70]" />
                  <span>Ban ngày</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTimeOfDay('sunset')}
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl border-2 text-xs font-bold transition ${
                    timeOfDay === 'sunset'
                      ? isXianxia
                        ? 'border-[#E3BC70] bg-[#2D2240] text-[#FAF2E6]'
                        : 'border-[#3B251B] bg-[#FFF4E0] text-[#3B251B] shadow-[0_2px_0_#3B251B]'
                      : isXianxia
                        ? 'border-white/12 bg-white/5 text-[#DCD0DE] hover:border-[#C9A462]/50'
                        : 'border-[#3B251B]/12 bg-white text-[#5C402C] hover:border-[#3B251B]/35'
                  }`}
                >
                  <MoonStar className="h-4 w-4 text-[#B79CE3]" />
                  <span>{isXianxia ? 'Đêm trăng' : 'Hoàng hôn'}</span>
                </button>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onClose}
                className={`inline-flex h-11 w-full items-center justify-center rounded-xl border-2 px-5 text-sm font-bold transition ${
                  isXianxia
                    ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6] shadow-[0_3px_0_#6B1822] hover:bg-[#C93946] active:translate-y-0.5'
                    : 'border-[#3B251B] bg-[#C85E54] text-[#FFFDF8] shadow-[0_3px_0_#3B251B] hover:bg-[#D46B60] active:translate-y-0.5'
                }`}
              >
                Lưu &amp; trở về phòng khách
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
