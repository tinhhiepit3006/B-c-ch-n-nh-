import { getTodayLocalDateKey } from './dailyRewards';

export interface AccountItemsBag {
  shoes: number;
  dad: number;
  rewind: number;
  disguise: number;
  meat: number;
}

export const EMPTY_ITEMS_BAG: AccountItemsBag = {
  shoes: 0,
  dad: 0,
  rewind: 0,
  disguise: 0,
  meat: 0,
};

export const STARTER_ITEMS_BAG: AccountItemsBag = {
  shoes: 5,
  dad: 5,
  rewind: 5,
  disguise: 5,
  meat: 5,
};

export const GUEST_MAX_LEVEL = 20;

export type QuestProgressKey = 'normalWins' | 'quickWins' | 'anyWins' | 'threeStarWins';

export interface DailyQuestDef {
  id: string;
  index: number;
  title: string;
  description: string;
  metric: QuestProgressKey;
  target: number;
  reward: AccountItemsBag;
}

export const DAILY_QUESTS: DailyQuestDef[] = [
  {
    id: 'win_normal_1',
    index: 0,
    title: 'Đường quen về nhà',
    description: 'Chiến thắng 1 màn ở Chế độ thường',
    metric: 'normalWins',
    target: 1,
    reward: { shoes: 2, dad: 0, rewind: 1, disguise: 0, meat: 0 },
  },
  {
    id: 'win_quick_1',
    index: 1,
    title: 'Vượt vòng vây sói',
    description: 'Chiến thắng 1 màn ở Chế độ nhanh',
    metric: 'quickWins',
    target: 1,
    reward: { shoes: 0, dad: 0, rewind: 0, disguise: 2, meat: 2 },
  },
  {
    id: 'win_any_3',
    index: 2,
    title: 'Bé chăm chỉ',
    description: 'Hoàn thành 3 màn bất kỳ trong ngày',
    metric: 'anyWins',
    target: 3,
    reward: { shoes: 2, dad: 2, rewind: 0, disguise: 0, meat: 1 },
  },
  {
    id: 'win_stars_3',
    index: 3,
    title: 'Ngôi sao tỏa sáng',
    description: 'Đạt 3 sao trong 1 màn chơi',
    metric: 'threeStarWins',
    target: 1,
    reward: { shoes: 0, dad: 1, rewind: 2, disguise: 2, meat: 0 },
  },
];

export interface DailyQuestState {
  questDate: string;
  normalWins: number;
  quickWins: number;
  anyWins: number;
  threeStarWins: number;
  claimedMask: string; // 4 chars '0'/'1'
}

export function createFreshQuestState(dateKey?: string): DailyQuestState {
  return {
    questDate: dateKey ?? getTodayLocalDateKey(),
    normalWins: 0,
    quickWins: 0,
    anyWins: 0,
    threeStarWins: 0,
    claimedMask: '0000',
  };
}

export function normalizeDailyQuestState(raw: DailyQuestState): DailyQuestState {
  const today = getTodayLocalDateKey();
  if (raw.questDate !== today) {
    return createFreshQuestState(today);
  }
  const mask = /^[01]{4}$/.test(raw.claimedMask) ? raw.claimedMask : '0000';
  return {
    questDate: today,
    normalWins: Math.max(0, Math.min(999, Math.floor(raw.normalWins))),
    quickWins: Math.max(0, Math.min(999, Math.floor(raw.quickWins))),
    anyWins: Math.max(0, Math.min(999, Math.floor(raw.anyWins))),
    threeStarWins: Math.max(0, Math.min(999, Math.floor(raw.threeStarWins))),
    claimedMask: mask,
  };
}

export function isQuestClaimed(state: DailyQuestState, index: number): boolean {
  return state.claimedMask[index] === '1';
}

export function setQuestClaimed(state: DailyQuestState, index: number): DailyQuestState {
  const chars = state.claimedMask.split('');
  chars[index] = '1';
  return { ...state, claimedMask: chars.join('') };
}

export function getClaimableQuestsCount(raw: DailyQuestState): number {
  const state = normalizeDailyQuestState(raw);
  let count = 0;
  for (const q of DAILY_QUESTS) {
    if (!isQuestClaimed(state, q.index) && state[q.metric] >= q.target) {
      count += 1;
    }
  }
  return count;
}

export function addBags(base: AccountItemsBag, delta: AccountItemsBag): AccountItemsBag {
  return {
    shoes: Math.min(999, Math.max(0, base.shoes + delta.shoes)),
    dad: Math.min(999, Math.max(0, base.dad + delta.dad)),
    rewind: Math.min(999, Math.max(0, base.rewind + delta.rewind)),
    disguise: Math.min(999, Math.max(0, base.disguise + delta.disguise)),
    meat: Math.min(999, Math.max(0, base.meat + delta.meat)),
  };
}
