export interface DailyReward {
  day: number;
  title: string;
  shoes: number;
  dad: number;
  rewind: number;
  disguise: number;
  meat: number;
  highlight?: boolean;
}

export const DAILY_REWARDS: DailyReward[] = [
  { day: 1, title: 'Khởi hành', shoes: 1, dad: 0, rewind: 0, disguise: 1, meat: 0 },
  { day: 2, title: 'Quay lại', shoes: 0, dad: 0, rewind: 1, disguise: 0, meat: 1 },
  { day: 3, title: 'Ba giúp đỡ', shoes: 0, dad: 1, rewind: 0, disguise: 1, meat: 1 },
  { day: 4, title: 'Tăng tốc', shoes: 2, dad: 0, rewind: 1, disguise: 1, meat: 0 },
  { day: 5, title: 'Đủ bộ nhỏ', shoes: 1, dad: 1, rewind: 1, disguise: 1, meat: 1 },
  { day: 6, title: 'Túi lớn', shoes: 2, dad: 1, rewind: 2, disguise: 2, meat: 2 },
  { day: 7, title: 'Quà đặc biệt', shoes: 3, dad: 2, rewind: 2, disguise: 3, meat: 3, highlight: true },
];

export function getTodayLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function canClaimDailyReward(loginStreakDay: number, lastClaimDate: string): boolean {
  if (loginStreakDay >= 7) return false;
  return lastClaimDate !== getTodayLocalDateKey();
}

export function getNextRewardDay(loginStreakDay: number): number | null {
  if (loginStreakDay >= 7) return null;
  return Math.max(1, Math.min(7, loginStreakDay + 1));
}
