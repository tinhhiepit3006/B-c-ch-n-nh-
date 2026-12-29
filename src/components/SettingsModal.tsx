import { useEffect, useRef } from 'react';
import { Check, MoonStar, Sparkles, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { drawCharacter } from '../game/drawCharacter';
import { drawDad } from '../game/drawEntities';
import {
  OUTFIT_PALETTES,
  type CharacterPhysics,
  type DadState,
  type HairStyle,
  type TimeOfDay,
  type UiTheme,
} from '../game/types';

interface SettingsModalProps {
  uiTheme: UiTheme;
  timeOfDay: TimeOfDay;
  soundEnabled: boolean;
  paletteId: string;
  hairStyle: HairStyle;
  onChangeUiTheme: (theme: UiTheme) => void;
  onChangeTimeOfDay: (timeOfDay: TimeOfDay) => void;
  onToggleSound: () => void;
  onClose: () => void;
}

function ThemeMiniPreview({
  theme,
  paletteId,
  hairStyle,
  timeOfDay,
}: {
  theme: UiTheme;
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 220;
    const h = 112;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastDraw = 0;
    const start = performance.now();
    const palette = OUTFIT_PALETTES.find((p) => p.id === paletteId) ?? OUTFIT_PALETTES[0];

    const render = (now: number) => {
      if (document.hidden || (lastDraw !== 0 && now - lastDraw < 50)) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDraw = now;
      const t = (now - start) / 1000;

      ctx.clearRect(0, 0, w, h);

      // Theme-specific miniature backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (theme === 'cute') {
        if (timeOfDay === 'sunset') {
          bg.addColorStop(0, '#6B566E');
          bg.addColorStop(1, '#DDA07A');
        } else {
          bg.addColorStop(0, '#F5E7CE');
          bg.addColorStop(1, '#DEC096');
        }
      } else {
        if (timeOfDay === 'sunset') {
          bg.addColorStop(0, '#161329');
          bg.addColorStop(1, '#3D2748');
        } else {
          bg.addColorStop(0, '#3D2E49');
          bg.addColorStop(1, '#784D5D');
        }
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle moon / arch accent
      ctx.save();
      if (theme === 'cute') {
        ctx.fillStyle = timeOfDay === 'sunset' ? '#FFD7A0' : '#CBE6F5';
        ctx.beginPath();
        ctx.arc(w * 0.5, 42, 26, Math.PI, Math.PI * 2);
        ctx.lineTo(w * 0.5 + 26, 76);
        ctx.lineTo(w * 0.5 - 26, 76);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#9C6B43';
        ctx.fillRect(0, h - 20, w, 20);
      } else {
        ctx.fillStyle = '#FFF3D9';
        ctx.beginPath();
        ctx.arc(w * 0.5, 38, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 211, 224, 0.25)';
        ctx.beginPath();
        ctx.arc(w * 0.5, 38, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#241724';
        ctx.fillRect(0, h - 20, w, 20);
      }
      ctx.restore();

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
      const girlState: CharacterPhysics = {
        gx: 0,
        gy: 0,
        facing: -1,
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

      const scale = theme === 'cute' ? 0.52 : 0.49;
      drawDad(ctx, w * 0.34, h - 13, dadState, scale * 1.05, t, false, theme);
      drawCharacter(ctx, w * 0.68, h - 12, girlState, palette, hairStyle, scale, t, theme);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [theme, paletteId, hairStyle, timeOfDay]);

  return (
    <canvas
      ref={canvasRef}
      className="h-[112px] w-full rounded-lg object-cover"
      aria-hidden="true"
    />
  );
}

export function SettingsModal({
  uiTheme,
  timeOfDay,
  soundEnabled,
  paletteId,
  hairStyle,
  onChangeUiTheme,
  onChangeTimeOfDay,
  onToggleSound,
  onClose,
}: SettingsModalProps) {
  const isXianxia = uiTheme === 'xianxia';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-4 py-6 backdrop-blur-[2px] ${
        isXianxia ? 'bg-[#0F0B19]/65' : 'bg-[#2B1B14]/45'
      }`}
      onClick={onClose}
    >
      <div
        className={`max-h-[92vh] w-full max-w-[540px] overflow-y-auto rounded-2xl border-2 p-5 sm:p-6 ${
          isXianxia
            ? 'border-[#C9A462]/65 bg-[#1D162B] text-[#FAF2E6] shadow-[0_18px_48px_rgba(6,4,14,0.65)]'
            : 'border-[#3B251B] bg-[#FFFCF5] text-[#3B251B] shadow-[0_12px_36px_rgba(43,27,20,0.34)]'
        }`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="settings-modal-title" className="font-display text-2xl font-bold tracking-tight">
              Cài đặt
            </h2>
            <p className={`mt-0.5 text-xs font-medium ${isXianxia ? 'text-[#C9B7C9]' : 'text-[#7B604C]'}`}>
              Chọn giao diện nhân vật, ánh sáng và âm thanh trò chơi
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
            aria-label="Đóng cài đặt"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Dual Theme Selector */}
        <div className="mt-5">
          <div className="mb-2.5 flex items-center gap-1.5">
            <Sparkles className={`h-3.5 w-3.5 ${isXianxia ? 'text-[#E3BC70]' : 'text-[#C85E54]'}`} />
            <p className={`text-xs font-bold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#6A4A35]'}`}>
              Giao diện &amp; nhân vật
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                {
                  id: 'cute' as UiTheme,
                  title: 'Cổ tích dễ thương',
                  desc: 'Nhà gỗ ấm áp, bé gái & Ba chibi như lúc trước',
                },
                {
                  id: 'xianxia' as UiTheme,
                  title: 'Tiên hiệp nguyệt hoa',
                  desc: 'Nguyệt môn hoa anh đào, hợp tạo hình hiện tại',
                },
              ]
            ).map((opt) => {
              const selected = uiTheme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeUiTheme(opt.id)}
                  className={`group flex flex-col gap-2 rounded-xl border-2 p-2.5 text-left transition ${
                    selected
                      ? isXianxia
                        ? 'border-[#E3BC70] bg-[#2D2240] shadow-[0_3px_0_#A67E3E]'
                        : 'border-[#3B251B] bg-[#FFF4E0] shadow-[0_3px_0_#3B251B]'
                      : isXianxia
                        ? 'border-white/12 bg-white/[0.04] hover:border-[#C9A462]/50'
                        : 'border-[#3B251B]/12 bg-white hover:border-[#3B251B]/35'
                  }`}
                >
                  <div className="relative overflow-hidden rounded-lg">
                    <ThemeMiniPreview
                      theme={opt.id}
                      paletteId={paletteId}
                      hairStyle={hairStyle}
                      timeOfDay={timeOfDay}
                    />
                    {selected && (
                      <span
                        className={`absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full border shadow-sm ${
                          isXianxia
                            ? 'border-[#FAF2E6]/40 bg-[#B62E3A] text-[#FAF2E6]'
                            : 'border-[#3B251B]/25 bg-[#C85E54] text-[#FFFDF8]'
                        }`}
                        aria-label="Đang dùng"
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="px-0.5">
                    <div className="font-display text-sm font-bold">{opt.title}</div>
                    <p
                      className={`mt-0.5 text-[11px] leading-snug ${
                        isXianxia ? 'text-[#C9B7C9]' : 'text-[#755B48]'
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Light & Sound row */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <p className={`mb-2 text-xs font-bold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#6A4A35]'}`}>
              Ánh sáng
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onChangeTimeOfDay('day')}
                className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition ${
                  timeOfDay === 'day'
                    ? isXianxia
                      ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6]'
                      : 'border-[#3B251B] bg-[#3B251B] text-[#FFFDF8]'
                    : isXianxia
                      ? 'border-white/15 bg-white/5 text-[#E5D8E5] hover:bg-white/10'
                      : 'border-[#3B251B]/15 bg-white text-[#5C402C] hover:bg-[#F7EFE0]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Ban ngày</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTimeOfDay('sunset')}
                className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition ${
                  timeOfDay === 'sunset'
                    ? isXianxia
                      ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6]'
                      : 'border-[#3B251B] bg-[#3B251B] text-[#FFFDF8]'
                    : isXianxia
                      ? 'border-white/15 bg-white/5 text-[#E5D8E5] hover:bg-white/10'
                      : 'border-[#3B251B]/15 bg-white text-[#5C402C] hover:bg-[#F7EFE0]'
                }`}
              >
                <MoonStar className="h-3.5 w-3.5" />
                <span>{isXianxia ? 'Đêm trăng' : 'Hoàng hôn'}</span>
              </button>
            </div>
          </div>

          <div>
            <p className={`mb-2 text-xs font-bold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#6A4A35]'}`}>
              Âm thanh
            </p>
            <button
              type="button"
              onClick={onToggleSound}
              className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition ${
                soundEnabled
                  ? isXianxia
                    ? 'border-[#C9A462]/55 bg-[#2A223B] text-[#FAF2E6] hover:bg-[#352B4A]'
                    : 'border-[#2F6A4A]/40 bg-[#EAF7EE] text-[#1E633D] hover:bg-[#DDF2E3]'
                  : isXianxia
                    ? 'border-white/15 bg-white/5 text-[#BEB0BE] hover:bg-white/10'
                    : 'border-[#3B251B]/15 bg-black/[0.04] text-[#6B5A4E] hover:bg-black/[0.08]'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{soundEnabled ? 'Đang bật hiệu ứng âm thanh' : 'Đang tắt âm thanh'}</span>
            </button>
          </div>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex h-11 w-full items-center justify-center rounded-xl border-2 px-5 text-sm font-bold transition ${
              isXianxia
                ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6] shadow-[0_3px_0_#6B1822] hover:bg-[#C93946] active:translate-y-0.5'
                : 'border-[#3B251B] bg-[#C85E54] text-[#FFFDF8] shadow-[0_3px_0_#3B251B] hover:bg-[#D46B60] active:translate-y-0.5'
            }`}
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
