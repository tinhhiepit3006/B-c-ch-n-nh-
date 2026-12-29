import { Lock, Map as MapIcon, Star, X } from 'lucide-react';
import { GUEST_MAX_LEVEL } from '../lib/dailyQuests';

interface MapSelectModalProps {
  isSignedIn: boolean;
  currentLevel: number;
  bestLevel: number;
  mapStars: Record<number, number>;
  authLoading: boolean;
  onSelectLevel: (level: number) => void;
  onSignIn: () => void;
  onClose: () => void;
}

export function MapSelectModal({
  isSignedIn,
  currentLevel,
  bestLevel,
  mapStars,
  authLoading,
  onSelectLevel,
  onSignIn,
  onClose,
}: MapSelectModalProps) {
  const unlockedMax = isSignedIn
    ? Math.max(1, bestLevel, currentLevel)
    : Math.min(GUEST_MAX_LEVEL, Math.max(1, bestLevel, currentLevel));
  const totalSlots = isSignedIn
    ? Math.max(20, Math.ceil(unlockedMax / 5) * 5)
    : GUEST_MAX_LEVEL;
  const levels = Array.from({ length: totalSlots }, (_, idx) => idx + 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1B14]/48 px-3 py-5 backdrop-blur-[2px] sm:px-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border-2 border-[#3B251B] bg-[#FFFCF5] text-[#3B251B] shadow-[0_14px_38px_rgba(43,27,20,0.38)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Chọn màn chơi"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#3B251B]/12 bg-[#F6EBD8] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#3B251B]/15 bg-[#C85E54] text-[#FFFDF8]">
              <MapIcon className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">Chọn màn chơi</h2>
              <p className="text-xs text-[#6A4A35]">
                Đã mở đến Map {unlockedMax} · Chơi lại để săn đủ 3 sao
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#3B251B]/15 bg-white/80 text-[#3B251B] transition hover:bg-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 sm:gap-2.5">
            {levels.map((lvl) => {
              const unlocked = lvl <= unlockedMax;
              const isCurrent = lvl === currentLevel;
              const stars = mapStars[lvl] ?? 0;

              return (
                <button
                  key={lvl}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onSelectLevel(lvl)}
                  className={`flex h-16 flex-col items-center justify-center gap-1 rounded-xl border text-center transition ${
                    !unlocked
                      ? 'cursor-not-allowed border-[#3B251B]/10 bg-[#EFEAE0]/70 text-[#9B8A7E]'
                      : isCurrent
                      ? 'border-2 border-[#C85E54] bg-[#FFF1EC] text-[#9E2E22] shadow-xs hover:bg-[#FFE6DC]'
                      : 'border-[#3B251B]/15 bg-white text-[#3B251B] hover:-translate-y-0.5 hover:border-[#C85E54]/60 hover:shadow-xs active:translate-y-0'
                  }`}
                >
                  {unlocked ? (
                    <>
                      <span className="font-display text-sm font-bold leading-none tabular-nums">
                        {lvl}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`h-3 w-3 ${
                              s <= stars
                                ? 'fill-[#F5B935] text-[#C68610]'
                                : 'fill-black/[0.06] text-black/15'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span className="text-[11px] font-semibold tabular-nums">{lvl}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {!isSignedIn && (
            <div className="mt-4 flex flex-col items-center justify-between gap-2.5 rounded-xl border border-[#C68610]/25 bg-[#FFF6E0] p-3 text-center sm:flex-row sm:text-left">
              <p className="text-xs leading-relaxed text-[#7E5207]">
                Chưa đăng nhập chỉ mở tối đa <strong>Map {GUEST_MAX_LEVEL}</strong>. Đăng nhập Google để mở khóa Map {GUEST_MAX_LEVEL + 1}+ và nhận <strong>5 mỗi loại vật phẩm</strong>!
              </p>
              <button
                type="button"
                onClick={onSignIn}
                disabled={authLoading}
                className="shrink-0 whitespace-nowrap rounded-lg bg-[#3B251B] px-3.5 py-2 text-xs font-semibold text-[#FFFDF8] transition hover:bg-[#523426] disabled:opacity-60"
              >
                {authLoading ? 'Đang mở...' : 'Đăng nhập'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
