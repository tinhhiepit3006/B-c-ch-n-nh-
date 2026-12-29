import { CheckCircle2, Cloud, LogIn, LogOut, Star, Trophy, X } from 'lucide-react';
import type { User } from 'firebase/auth';

interface AccountModalProps {
  user: User | null;
  authLoading: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  authError: string | null;
  savedLevel: number;
  bestLevel: number;
  totalStars: number;
  onSignIn: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

export function AccountModal({
  user,
  authLoading,
  syncStatus,
  authError,
  savedLevel,
  bestLevel,
  totalStars,
  onSignIn,
  onSignOut,
  onClose,
}: AccountModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1B14]/45 px-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border-2 border-[#3B251B] bg-[#FFFCF5] p-6 text-[#3B251B] shadow-[0_10px_30px_rgba(43,27,20,0.3)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="account-modal-title" className="font-display text-2xl font-bold tracking-tight">
              Tài khoản gia đình
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[#7B604C]">
              Kết nối Google để lưu tiến độ &amp; trang phục lên đám mây
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#3B251B]/15 bg-black/[0.04] text-[#3B251B] transition hover:bg-black/[0.08]"
            aria-label="Đóng cửa sổ tài khoản"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {authError && (
          <p className="mt-4 rounded-xl border border-[#C9443A]/30 bg-[#FFF1EE] px-3.5 py-2.5 text-xs font-medium text-[#9E261E]">
            {authError}
          </p>
        )}

        {user ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3.5 rounded-xl border border-[#3B251B]/15 bg-[#F8EFE0] p-3.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'Ảnh đại diện'}
                  className="h-12 w-12 shrink-0 rounded-full border-2 border-[#3B251B] object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#3B251B] bg-[#E2B45B] font-display text-lg font-bold text-[#3B251B]">
                  {(user.displayName ?? 'B').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-bold text-[#3B251B]">
                  {user.displayName || 'Người chơi'}
                </p>
                <p className="truncate text-xs text-[#6A4A35]">{user.email}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#2E7D52]">
                  {syncStatus === 'syncing' ? (
                    <>
                      <Cloud className="h-3.5 w-3.5 animate-pulse" />
                      <span>Đang đồng bộ...</span>
                    </>
                  ) : syncStatus === 'error' ? (
                    <span className="text-[#B83232]">Không đồng bộ được</span>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Đã kết nối &amp; lưu tự động</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-[#3B251B]/12 bg-white px-3 py-2.5 text-center">
                <p className="text-[11px] font-semibold text-[#7B604C]">Đang chơi</p>
                <p className="font-display mt-0.5 text-lg font-bold tabular-nums text-[#3B251B]">
                  Map {savedLevel}
                </p>
              </div>
              <div className="rounded-xl border border-[#3B251B]/12 bg-white px-3 py-2.5 text-center">
                <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-[#7B604C]">
                  <Trophy className="h-3 w-3 text-[#C68610]" />
                  <span>Cao nhất</span>
                </p>
                <p className="font-display mt-0.5 text-lg font-bold tabular-nums text-[#3B251B]">
                  Map {Math.max(bestLevel, savedLevel)}
                </p>
              </div>
              <div className="rounded-xl border border-[#3B251B]/12 bg-white px-3 py-2.5 text-center">
                <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-[#7B604C]">
                  <Star className="h-3 w-3 fill-[#F5B935] text-[#C68610]" />
                  <span>Tổng sao</span>
                </p>
                <p className="font-display mt-0.5 text-lg font-bold tabular-nums text-[#3B251B]">
                  {totalStars}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#3B251B]/20 bg-white px-4 text-sm font-semibold text-[#3B251B] transition hover:bg-[#F5ECE0]"
              >
                <LogOut className="h-4 w-4" />
                <span>Đăng xuất</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border-2 border-[#3B251B] bg-[#C85E54] px-4 text-sm font-semibold text-[#FFFDF8] shadow-[0_3px_0_#3B251B] transition hover:bg-[#D46B60]"
              >
                Xong
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#3B251B]/12 bg-[#F8EFE0] p-4 text-sm leading-relaxed text-[#5C402C]">
              <p className="font-semibold text-[#3B251B]">Khi đăng nhập Google:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                <li>Nhận ngay <strong>5 mỗi loại vật phẩm hỗ trợ</strong> khi mới vào.</li>
                <li>Mở khóa dùng toàn bộ vật phẩm hỗ trợ &amp; hệ thống <strong>Nhiệm vụ ngày</strong>.</li>
                <li>Mở khóa <strong>Quà đăng nhập 7 ngày</strong> và chơi tiếp vượt quá <strong>Map 20</strong>.</li>
                <li>Tự động lưu màn chơi, số sao và trang phục lên đám mây.</li>
              </ul>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#3B251B]/10 bg-white px-3.5 py-2.5 text-xs text-[#6A4A35]">
              <span>Tiến độ tạm trên máy này</span>
              <span className="font-semibold tabular-nums text-[#3B251B]">Map {savedLevel}</span>
            </div>

            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border-2 border-[#3B251B] bg-[#C85E54] px-4 text-sm font-bold text-[#FFFDF8] shadow-[0_4px_0_#3B251B] transition hover:-translate-y-0.5 hover:bg-[#D46B60] active:translate-y-0.5 active:shadow-[0_2px_0_#3B251B] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              <span>{authLoading ? 'Đang kết nối...' : 'Đăng nhập bằng Google'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
