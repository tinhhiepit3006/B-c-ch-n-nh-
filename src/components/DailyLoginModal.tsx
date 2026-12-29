import {
  Check,
  Drumstick,
  Footprints,
  Gift,
  Leaf,
  Sparkles,
  Undo2,
  UserRoundCheck,
  X,
} from 'lucide-react';
import {
  DAILY_REWARDS,
  canClaimDailyReward,
  getNextRewardDay,
  type DailyReward,
} from '../lib/dailyRewards';

interface DailyLoginModalProps {
  loginStreakDay: number;
  lastClaimDate: string;
  bonusShoes: number;
  bonusDad: number;
  bonusRewind: number;
  bonusDisguise: number;
  bonusMeat: number;
  claiming: boolean;
  onClaim: () => void;
  onClose: () => void;
}

function RewardChips({ reward }: { reward: DailyReward }) {
  return (
    <div className="mt-2 flex flex-col gap-1 text-[11px] font-semibold">
      {reward.shoes > 0 && (
        <span className="inline-flex items-center gap-1 text-[#2F6F4E]">
          <Footprints className="h-3.5 w-3.5 shrink-0" />
          <span>+{reward.shoes} Đôi giày</span>
        </span>
      )}
      {reward.dad > 0 && (
        <span className="inline-flex items-center gap-1 text-[#9E670B]">
          <UserRoundCheck className="h-3.5 w-3.5 shrink-0" />
          <span>+{reward.dad} Ba đón</span>
        </span>
      )}
      {reward.rewind > 0 && (
        <span className="inline-flex items-center gap-1 text-[#2F5F8E]">
          <Undo2 className="h-3.5 w-3.5 shrink-0" />
          <span>+{reward.rewind} Lùi trạm</span>
        </span>
      )}
      {reward.disguise > 0 && (
        <span className="inline-flex items-center gap-1 text-[#2B7A4B]">
          <Leaf className="h-3.5 w-3.5 shrink-0" />
          <span>+{reward.disguise} Ngụy trang</span>
        </span>
      )}
      {reward.meat > 0 && (
        <span className="inline-flex items-center gap-1 text-[#B84136]">
          <Drumstick className="h-3.5 w-3.5 shrink-0" />
          <span>+{reward.meat} Thịt heo</span>
        </span>
      )}
    </div>
  );
}

export function DailyLoginModal({
  loginStreakDay,
  lastClaimDate,
  bonusShoes,
  bonusDad,
  bonusRewind,
  bonusDisguise,
  bonusMeat,
  claiming,
  onClaim,
  onClose,
}: DailyLoginModalProps) {
  const canClaim = canClaimDailyReward(loginStreakDay, lastClaimDate);
  const nextDay = getNextRewardDay(loginStreakDay);
  const finishedAll = loginStreakDay >= 7;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1B14]/48 px-3 py-5 backdrop-blur-[2px] sm:px-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[700px] flex-col overflow-hidden rounded-2xl border-2 border-[#3B251B] bg-[#FFFCF5] text-[#3B251B] shadow-[0_14px_38px_rgba(43,27,20,0.38)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="daily-modal-title"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#3B251B]/15 bg-[#F5E8D0] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#3B251B] bg-[#E5A92E] text-[#3B251B] shadow-[0_2px_0_#3B251B]">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2 id="daily-modal-title" className="font-display text-xl font-bold sm:text-2xl">
                Quà đăng nhập 7 ngày
              </h2>
              <p className="text-xs font-medium text-[#6A4A35]">
                Mỗi ngày đăng nhập nhận thêm vật phẩm hỗ trợ — càng về cuối càng nhiều hơn!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#3B251B]/15 bg-white/75 text-[#3B251B] transition hover:bg-white"
            aria-label="Đóng quà đăng nhập 7 ngày"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Rewards Grid */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {DAILY_REWARDS.map((reward) => {
              const claimed = reward.day <= loginStreakDay;
              const isToday = canClaim && nextDay === reward.day;
              const isGrand = reward.day === 7;
              return (
                <div
                  key={reward.day}
                  className={`relative rounded-xl border-2 p-3 transition ${
                    isGrand ? 'col-span-2 sm:col-span-2' : ''
                  } ${
                    claimed
                      ? 'border-[#2E7D52]/35 bg-[#EFF8F2] opacity-90'
                      : isToday
                      ? 'border-[#C85E54] bg-[#FFF4E0] shadow-[0_3px_0_#C85E54]'
                      : reward.highlight
                      ? 'border-[#C68610]/45 bg-[#FDF5DC]'
                      : 'border-[#3B251B]/12 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-display text-xs font-extrabold ${
                        isToday ? 'text-[#B44137]' : claimed ? 'text-[#246842]' : 'text-[#3B251B]'
                      }`}
                    >
                      Ngày {reward.day}
                    </span>
                    {claimed ? (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2E7D52] text-white">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    ) : isToday ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#C85E54]">
                        <Sparkles className="h-3 w-3" />
                        Hôm nay
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-[#7B604C]">{reward.title}</p>
                  <RewardChips reward={reward} />
                </div>
              );
            })}
          </div>

          {/* Current Bonus Bag Summary */}
          <div className="mt-4 rounded-xl border border-[#3B251B]/12 bg-[#FBF4E7] px-4 py-3">
            <p className="text-[11px] font-bold text-[#6A4A35]">Túi vật phẩm hỗ trợ hiện có (dùng là hết, không tự hồi):</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#2F6F4E]">
                <Footprints className="h-4 w-4" />
                {bonusShoes} Đôi giày
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#9E670B]">
                <UserRoundCheck className="h-4 w-4" />
                {bonusDad} Ba đón
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#2F5F8E]">
                <Undo2 className="h-4 w-4" />
                {bonusRewind} Lùi trạm
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#2B7A4B]">
                <Leaf className="h-4 w-4" />
                {bonusDisguise} Ngụy trang
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#B84136]">
                <Drumstick className="h-4 w-4" />
                {bonusMeat} Thịt heo
              </span>
            </div>
          </div>

          {/* Action button */}
          <div className="mt-4 flex items-center justify-end gap-2.5">
            {finishedAll ? (
              <div className="flex w-full items-center justify-between gap-3 rounded-xl bg-[#EFF8F2] px-4 py-2.5 text-xs font-bold text-[#246842]">
                <span>Bạn đã nhận trọn bộ quà sự kiện 7 ngày!</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#3B251B] bg-white px-3 py-1.5 text-xs font-bold text-[#3B251B] hover:bg-[#F5ECE0]"
                >
                  Đóng
                </button>
              </div>
            ) : canClaim ? (
              <button
                type="button"
                disabled={claiming}
                onClick={onClaim}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-[#3B251B] bg-[#C85E54] px-5 text-sm font-bold text-[#FFFDF8] shadow-[0_4px_0_#3B251B] transition hover:-translate-y-0.5 hover:bg-[#D46B60] active:translate-y-0.5 active:shadow-[0_2px_0_#3B251B] disabled:opacity-60"
              >
                <Gift className="h-4.5 w-4.5" />
                <span>{claiming ? 'Đang nhận quà...' : `Nhận quà Ngày ${nextDay}`}</span>
              </button>
            ) : (
              <div className="flex w-full items-center justify-between gap-3 rounded-xl bg-[#F5EFE3] px-4 py-2.5 text-xs font-semibold text-[#6A4A35]">
                <span>Hôm nay bạn đã nhận quà ({loginStreakDay}/7). Quay lại ngày mai nhé!</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 rounded-lg border border-[#3B251B]/25 bg-white px-3 py-1.5 text-xs font-bold text-[#3B251B] hover:bg-[#FBF4E7]"
                >
                  Đã hiểu
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
