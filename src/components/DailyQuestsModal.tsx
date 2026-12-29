import {
  Check,
  ClipboardCheck,
  Drumstick,
  Footprints,
  Leaf,
  Undo2,
  UserRoundCheck,
  X,
} from 'lucide-react';
import {
  DAILY_QUESTS,
  isQuestClaimed,
  normalizeDailyQuestState,
  type AccountItemsBag,
  type DailyQuestDef,
  type DailyQuestState,
} from '../lib/dailyQuests';

interface DailyQuestsModalProps {
  questState: DailyQuestState;
  bag: AccountItemsBag;
  claimingQuestId: string | null;
  onClaimQuest: (quest: DailyQuestDef) => void;
  onClose: () => void;
}

function QuestRewardChips({ reward }: { reward: AccountItemsBag }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold">
      {reward.shoes > 0 && (
        <span className="inline-flex items-center gap-1 text-[#2F6F4E]">
          <Footprints className="h-3.5 w-3.5 shrink-0" />+{reward.shoes} Đôi giày
        </span>
      )}
      {reward.dad > 0 && (
        <span className="inline-flex items-center gap-1 text-[#9E670B]">
          <UserRoundCheck className="h-3.5 w-3.5 shrink-0" />+{reward.dad} Ba đón
        </span>
      )}
      {reward.rewind > 0 && (
        <span className="inline-flex items-center gap-1 text-[#2F5F8E]">
          <Undo2 className="h-3.5 w-3.5 shrink-0" />+{reward.rewind} Lùi trạm
        </span>
      )}
      {reward.disguise > 0 && (
        <span className="inline-flex items-center gap-1 text-[#2B7A4B]">
          <Leaf className="h-3.5 w-3.5 shrink-0" />+{reward.disguise} Ngụy trang
        </span>
      )}
      {reward.meat > 0 && (
        <span className="inline-flex items-center gap-1 text-[#B84136]">
          <Drumstick className="h-3.5 w-3.5 shrink-0" />+{reward.meat} Thịt heo
        </span>
      )}
    </div>
  );
}

export function DailyQuestsModal({
  questState,
  bag,
  claimingQuestId,
  onClaimQuest,
  onClose,
}: DailyQuestsModalProps) {
  const normalized = normalizeDailyQuestState(questState);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1B14]/48 px-3 py-5 backdrop-blur-[2px] sm:px-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[680px] flex-col overflow-hidden rounded-2xl border-2 border-[#3B251B] bg-[#FFFCF5] text-[#3B251B] shadow-[0_14px_38px_rgba(43,27,20,0.38)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="daily-quests-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#3B251B]/15 bg-[#EAF4EC] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#3B251B] bg-[#5BB06E] text-[#FFFDF8] shadow-[0_2px_0_#3B251B]">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 id="daily-quests-title" className="font-display text-xl font-bold sm:text-2xl">
                Nhiệm vụ ngày
              </h2>
              <p className="text-xs font-medium text-[#476252]">
                Hoàn thành thử thách mỗi ngày để thu thập thêm vật phẩm hỗ trợ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#3B251B]/15 bg-white/80 text-[#3B251B] transition hover:bg-white"
            aria-label="Đóng nhiệm vụ ngày"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5 sm:px-6">
          {DAILY_QUESTS.map((quest) => {
            const current = Math.min(quest.target, normalized[quest.metric]);
            const pct = Math.round((current / quest.target) * 100);
            const claimed = isQuestClaimed(normalized, quest.index);
            const ready = current >= quest.target && !claimed;
            const busy = claimingQuestId === quest.id;

            return (
              <div
                key={quest.id}
                className={`flex flex-col gap-3 rounded-xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
                  claimed
                    ? 'border-[#2E7D52]/30 bg-[#EFF8F2] opacity-85'
                    : ready
                    ? 'border-[#C85E54] bg-[#FFF5E6] shadow-[0_3px_0_#C85E54]'
                    : 'border-[#3B251B]/12 bg-white'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-sm font-bold sm:text-base">{quest.title}</h3>
                    <span className="text-xs font-bold tabular-nums text-[#6A4A35]">
                      {current}/{quest.target}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#6A4A35]">{quest.description}</p>
                  <div className="mt-2 h-2 w-full max-w-[260px] overflow-hidden rounded-full bg-black/10">
                    <div
                      className={`h-full transition-all duration-300 ${
                        claimed ? 'bg-[#2E7D52]' : ready ? 'bg-[#C85E54]' : 'bg-[#5BB06E]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <QuestRewardChips reward={quest.reward} />
                </div>

                <div className="shrink-0">
                  {claimed ? (
                    <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#2E7D52]/15 px-3.5 text-xs font-bold text-[#246842]">
                      <Check className="h-4 w-4 stroke-[2.5]" />
                      Đã nhận
                    </span>
                  ) : ready ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onClaimQuest(quest)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border-2 border-[#3B251B] bg-[#C85E54] px-4 text-xs font-bold text-[#FFFDF8] shadow-[0_3px_0_#3B251B] transition hover:-translate-y-0.5 hover:bg-[#D46B60] active:translate-y-0.5 disabled:opacity-60"
                    >
                      {busy ? 'Đang nhận...' : 'Nhận thưởng'}
                    </button>
                  ) : (
                    <span className="inline-flex h-10 items-center rounded-xl border border-[#3B251B]/12 bg-[#F5F0E6] px-3.5 text-xs font-semibold text-[#7B604C]">
                      Chưa xong
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          <div className="mt-2 rounded-xl border border-[#3B251B]/12 bg-[#FBF4E7] px-4 py-3">
            <p className="text-[11px] font-bold text-[#6A4A35]">Túi vật phẩm hiện có (dùng là hết, không tự hồi):</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#2F6F4E]">
                <Footprints className="h-3.5 w-3.5" />
                {bag.shoes} Đôi giày
              </span>
              <span className="inline-flex items-center gap-1 text-[#9E670B]">
                <UserRoundCheck className="h-3.5 w-3.5" />
                {bag.dad} Ba đón
              </span>
              <span className="inline-flex items-center gap-1 text-[#2F5F8E]">
                <Undo2 className="h-3.5 w-3.5" />
                {bag.rewind} Lùi trạm
              </span>
              <span className="inline-flex items-center gap-1 text-[#2B7A4B]">
                <Leaf className="h-3.5 w-3.5" />
                {bag.disguise} Ngụy trang
              </span>
              <span className="inline-flex items-center gap-1 text-[#B84136]">
                <Drumstick className="h-3.5 w-3.5" />
                {bag.meat} Thịt heo
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
