import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BookOpen,
  ClipboardCheck,
  Compass,
  Gift,
  Lock,
  LogIn,
  Map as MapIcon,
  RotateCcw,
  Settings,
  Shirt,
  Star,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  drawHomeScene,
  getHomeHotspots,
  type HomeHotspotId,
} from '../game/drawHomeScene';
import {
  OUTFIT_PALETTES,
  type HairStyle,
  type TimeOfDay,
  type UiTheme,
} from '../game/types';
import {
  GUEST_MAX_LEVEL,
  getClaimableQuestsCount,
  type AccountItemsBag,
  type DailyQuestDef,
  type DailyQuestState,
} from '../lib/dailyQuests';
import { canClaimDailyReward } from '../lib/dailyRewards';
import { AccountModal } from './AccountModal';
import { DailyLoginModal } from './DailyLoginModal';
import { DailyQuestsModal } from './DailyQuestsModal';
import { GuideBookModal } from './GuideBookModal';
import { MapSelectModal } from './MapSelectModal';
import { SettingsModal } from './SettingsModal';
import { WardrobeModal } from './WardrobeModal';

type ActiveModal = 'none' | 'account' | 'wardrobe' | 'guide' | 'daily' | 'quests' | 'maps' | 'settings';

interface HomeMenuProps {
  savedLevel: number;
  bestLevel: number;
  totalStars: number;
  mapStars: Record<number, number>;
  quickBestLevel: number;
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
  uiTheme: UiTheme;
  soundEnabled: boolean;
  user: User | null;
  authLoading: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  authError: string | null;
  bonusItems: AccountItemsBag;
  questState: DailyQuestState;
  claimingQuestId: string | null;
  loginStreakDay: number;
  lastClaimDate: string;
  claimingReward: boolean;
  autoOpenDaily: boolean;
  onConsumeAutoOpenDaily: () => void;
  onClaimDailyReward: () => void;
  onClaimQuest: (quest: DailyQuestDef) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onStartNormal: (level: number) => void;
  onStartQuick: () => void;
  onChangePalette: (paletteId: string) => void;
  onChangeHairStyle: (style: HairStyle) => void;
  onChangeTimeOfDay: (timeOfDay: TimeOfDay) => void;
  onChangeUiTheme: (theme: UiTheme) => void;
  onToggleSound: () => void;
}

export function HomeMenu({
  savedLevel,
  bestLevel,
  totalStars,
  mapStars,
  quickBestLevel,
  paletteId,
  hairStyle,
  timeOfDay,
  uiTheme,
  soundEnabled,
  user,
  authLoading,
  syncStatus,
  authError,
  bonusItems,
  questState,
  claimingQuestId,
  loginStreakDay,
  lastClaimDate,
  claimingReward,
  autoOpenDaily,
  onConsumeAutoOpenDaily,
  onClaimDailyReward,
  onClaimQuest,
  onSignIn,
  onSignOut,
  onStartNormal,
  onStartQuick,
  onChangePalette,
  onChangeHairStyle,
  onChangeTimeOfDay,
  onChangeUiTheme,
  onToggleSound,
}: HomeMenuProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [hoveredHotspot, setHoveredHotspot] = useState<HomeHotspotId | null>(null);

  const prefsRef = useRef({ paletteId, hairStyle, timeOfDay, uiTheme, hoveredHotspot });
  prefsRef.current = { paletteId, hairStyle, timeOfDay, uiTheme, hoveredHotspot };

  const dailyClaimable = user !== null && canClaimDailyReward(loginStreakDay, lastClaimDate);
  const claimableQuests = user !== null ? getClaimableQuestsCount(questState) : 0;
  const displaySavedLevel = user ? savedLevel : Math.min(savedLevel, GUEST_MAX_LEVEL);

  // Auto-open 7-day login event modal right after login if today's reward is ready
  useEffect(() => {
    if (autoOpenDaily && user) {
      setActiveModal('daily');
      onConsumeAutoOpenDaily();
    }
  }, [autoOpenDaily, user, onConsumeAutoOpenDaily]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const startTime = performance.now();

    const loop = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      const elapsed = (now - startTime) / 1000;
      const {
        paletteId: pid,
        hairStyle: hs,
        timeOfDay: tod,
        uiTheme: theme,
        hoveredHotspot: hov,
      } = prefsRef.current;
      const palette = OUTFIT_PALETTES.find((p) => p.id === pid) ?? OUTFIT_PALETTES[0];
      drawHomeScene(ctx, width, height, palette, hs, tod, elapsed, hov, theme);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const hitTestHotspot = (clientX: number, clientY: number): HomeHotspotId | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const spots = getHomeHotspots(rect.width, rect.height);
    if (
      x >= spots.wardrobe.x &&
      x <= spots.wardrobe.x + spots.wardrobe.w &&
      y >= spots.wardrobe.y &&
      y <= spots.wardrobe.y + spots.wardrobe.h
    ) {
      return 'wardrobe';
    }
    if (
      x >= spots.bookshelf.x &&
      x <= spots.bookshelf.x + spots.bookshelf.w &&
      y >= spots.bookshelf.y &&
      y <= spots.bookshelf.y + spots.bookshelf.h
    ) {
      return 'bookshelf';
    }
    return null;
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const hit = hitTestHotspot(e.clientX, e.clientY);
    if (hit !== hoveredHotspot) {
      setHoveredHotspot(hit);
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const hit = hitTestHotspot(e.clientX, e.clientY);
    if (hit === 'wardrobe') {
      setActiveModal('wardrobe');
    } else if (hit === 'bookshelf') {
      setActiveModal('guide');
    }
  };

  const isSunset = timeOfDay === 'sunset';
  const isXianxia = uiTheme === 'xianxia';
  const topBtnBase = isXianxia
    ? 'border-[#C9A462]/45 bg-[#1D162B]/92 text-[#FAF2E6] hover:bg-[#2A203E] focus-visible:outline-[#E3BC70]'
    : 'border-[#3B251B]/18 bg-[#FFFCF5]/96 text-[#3B251B] hover:bg-white focus-visible:outline-[#C85E54]';

  return (
    <div className="relative h-screen w-screen overflow-hidden select-none">
      {/* Live animated home scene tailored to active theme */}
      <canvas
        ref={canvasRef}
        onPointerMove={handleCanvasPointerMove}
        onPointerLeave={() => setHoveredHotspot(null)}
        onPointerDown={handleCanvasPointerDown}
        className={`block h-full w-full ${hoveredHotspot ? 'cursor-pointer' : 'cursor-default'}`}
        aria-label={
          isXianxia
            ? 'Đình nguyệt môn hoa anh đào với tủ đồ, kệ sách và hai nhân vật'
            : 'Cảnh trong nhà ấm cúng với tủ đồ, kệ sách, bé gái và ba'
        }
      />

      {/* Top bar: Left Account + 7-day Login Gift, Right Rooms, Settings & Sound */}
      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-3.5 py-3.5 sm:px-7 sm:py-5">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Account login / profile button */}
          <button
            type="button"
            onClick={() => setActiveModal('account')}
            className={`inline-flex h-10 max-w-[195px] items-center gap-2 rounded-xl border px-2.5 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3 sm:text-[13px] ${topBtnBase}`}
            title={user ? 'Xem tài khoản & tiến độ đám mây' : 'Đăng nhập Google để lưu tiến độ'}
          >
            {user ? (
              <>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'Tài khoản'}
                    className="h-6 w-6 shrink-0 rounded-full border border-[#3B251B]/40 object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#3B251B]/30 bg-[#E2B45B] text-[11px] font-bold">
                    {(user.displayName ?? 'B').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="truncate">{user.displayName || 'Tài khoản'}</span>
                <span className="hidden items-center gap-0.5 text-[11px] font-bold text-[#9E670B] tabular-nums sm:inline-flex">
                  <Star className="h-3 w-3 fill-[#F5B935] text-[#C68610]" />
                  {totalStars}
                </span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4 shrink-0 text-[#C85E54]" />
                <span className="whitespace-nowrap">Đăng nhập</span>
              </>
            )}
          </button>

          {/* 7-day login event button (shown once signed in) */}
          {user && (
            <button
              type="button"
              onClick={() => setActiveModal('daily')}
              className={`relative inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85E54] sm:text-[13px] ${
                dailyClaimable
                  ? 'border-[#C85E54] bg-[#FFF2DF] text-[#9E2E22] hover:bg-[#FFEAD0]'
                  : 'border-[#3B251B]/18 bg-[#FFFCF5]/96 text-[#3B251B] hover:bg-white'
              }`}
              title="Sự kiện quà đăng nhập 7 ngày"
            >
              <Gift className="h-4 w-4 shrink-0 text-[#C68610]" />
              <span className="hidden sm:inline">Quà 7 ngày</span>
              {dailyClaimable && (
                <span
                  className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#FFFCF5] bg-[#E04D5E]"
                  aria-label="Có quà hôm nay"
                />
              )}
            </button>
          )}

          {/* Daily quests button (unlocked only when signed in) */}
          <button
            type="button"
            onClick={() => setActiveModal(user ? 'quests' : 'account')}
            className={`relative inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85E54] sm:text-[13px] ${
              !user
                ? 'border-[#3B251B]/15 bg-[#EFEAE0]/95 text-[#6B5A4E] hover:bg-[#FFFCF5]'
                : claimableQuests > 0
                ? 'border-[#2E7D52] bg-[#EAF7EE] text-[#1E633D] hover:bg-[#DDF2E3]'
                : 'border-[#3B251B]/18 bg-[#FFFCF5]/96 text-[#3B251B] hover:bg-white'
            }`}
            title={
              user
                ? 'Mở nhiệm vụ ngày nhận thêm vật phẩm'
                : 'Đăng nhập Google để mở khóa nhiệm vụ ngày'
            }
          >
            {user ? (
              <ClipboardCheck className="h-4 w-4 shrink-0 text-[#2E7D52]" />
            ) : (
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#8A7566]" />
            )}
            <span className="hidden sm:inline">Nhiệm vụ</span>
            {claimableQuests > 0 && (
              <span
                className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#FFFCF5] bg-[#E04D5E]"
                aria-label="Có thưởng nhiệm vụ"
              />
            )}
          </button>
        </div>

        {/* Right cozy room actions + Settings + Sound */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveModal('wardrobe')}
            className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[13px] ${
              activeModal === 'wardrobe'
                ? isXianxia
                  ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6]'
                  : 'border-[#3B251B] bg-[#3B251B] text-[#FFFDF8]'
                : topBtnBase
            }`}
            title="Mở phòng thay đồ"
          >
            <Shirt className="h-4 w-4" />
            <span className="hidden md:inline">Phòng thay đồ</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('guide')}
            className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[13px] ${
              activeModal === 'guide'
                ? isXianxia
                  ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6]'
                  : 'border-[#3B251B] bg-[#3B251B] text-[#FFFDF8]'
                : topBtnBase
            }`}
            title="Mở kệ sách hướng dẫn trò chơi"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden md:inline">Kệ sách</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('settings')}
            className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3 sm:text-[13px] ${
              activeModal === 'settings'
                ? isXianxia
                  ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6]'
                  : 'border-[#3B251B] bg-[#3B251B] text-[#FFFDF8]'
                : topBtnBase
            }`}
            title="Cài đặt giao diện & âm thanh"
            aria-label="Cài đặt"
          >
            <Settings className="h-4 w-4" />
            <span className="hidden md:inline">Cài đặt</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 ${topBtnBase}`}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundEnabled ? (
              <Volume2 className={`h-4 w-4 ${isXianxia ? 'text-[#E3BC70]' : 'text-[#2F6A4A]'}`} />
            ) : (
              <VolumeX className={`h-4 w-4 ${isXianxia ? 'text-[#A697AB]' : 'text-[#6B5A4E]'}`} />
            )}
          </button>
        </div>
      </div>

      {/* Top-center title framed cleanly over upper wall / moon gate */}
      <header className="pointer-events-none fixed inset-x-0 top-16 z-10 flex flex-col items-center px-4 text-center sm:top-12">
        <h1
          className={`font-display text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl ${
            isXianxia
              ? 'text-[#FFF4E0] drop-shadow-[0_3px_10px_rgba(18,10,28,0.8)]'
              : isSunset
                ? 'text-[#FFF7EA] drop-shadow-[0_3px_0_rgba(59,37,27,0.7)]'
                : 'text-[#3B251B] drop-shadow-[0_2px_0_rgba(255,250,238,0.85)]'
          }`}
        >
          Bước Chân Nhỏ
        </h1>
        <p
          className={`mt-1 text-sm font-medium sm:text-base ${
            isXianxia
              ? 'text-[#F2D3C9] drop-shadow-[0_1px_4px_rgba(16,10,24,0.85)]'
              : isSunset
                ? 'text-[#FDEBD2] drop-shadow-[0_1px_3px_rgba(48,28,18,0.55)]'
                : 'text-[#6A4A35]'
          }`}
        >
          Hành trình tìm đường về nhà
        </p>
      </header>

      {/* Bottom-center mode dock */}
      <footer className="fixed inset-x-0 bottom-5 z-20 flex flex-col items-center gap-2.5 px-4 sm:bottom-7">
        <div className="flex w-full max-w-[460px] flex-col gap-2.5 sm:flex-row sm:items-stretch sm:justify-center">
          {/* Mode 1: Chế độ thường */}
          <button
            type="button"
            onClick={() => onStartNormal(displaySavedLevel)}
            className={`group flex flex-1 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isXianxia
                ? 'border-[#E3BC70] bg-[#A82734] text-[#FFF8EC] shadow-[0_4px_0_#4F101A] hover:bg-[#BC313F] active:shadow-[0_2px_0_#4F101A] focus-visible:outline-[#E3BC70]'
                : 'border-[#3B251B] bg-[#C85E54] text-[#FFFDF8] shadow-[0_4px_0_#3B251B] hover:bg-[#D46B60] active:shadow-[0_2px_0_#3B251B] focus-visible:outline-[#FFF7EA]'
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isXianxia
                  ? 'border-[#E3BC70]/45 bg-[#FFF4DC]/15'
                  : 'border-[#3B251B]/25 bg-[#FFF6E8]/20'
              }`}
            >
              <Compass className="h-5 w-5" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="font-display text-base font-bold whitespace-nowrap sm:text-[17px]">
                Chế độ thường
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#FFF4E8]/90 whitespace-nowrap tabular-nums">
                {displaySavedLevel > 1 ? `Tiếp tục · Map ${displaySavedLevel}` : 'Bắt đầu · Map 1'}
              </div>
            </div>
          </button>

          {/* Mode 2: Chế độ nhanh (Sói bao vây) */}
          <button
            type="button"
            onClick={onStartQuick}
            className={`group flex flex-1 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isXianxia
                ? 'border-[#C9A462]/80 bg-[#1F182F]/95 text-[#FAF2E6] shadow-[0_4px_0_#0D0916] hover:bg-[#2B2240] active:shadow-[0_2px_0_#0D0916] focus-visible:outline-[#E3BC70]'
                : 'border-[#3B251B] bg-[#FFFCF5]/95 text-[#3B251B] shadow-[0_4px_0_#3B251B] hover:bg-white active:shadow-[0_2px_0_#3B251B] focus-visible:outline-[#C85E54]'
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isXianxia
                  ? 'border-[#C9A462]/35 bg-[#C9A462]/15 text-[#F0CC82]'
                  : 'border-[#3B251B]/15 bg-[#FCE7D2] text-[#B84A24]'
              }`}
            >
              <Zap className="h-5 w-5" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="font-display text-base font-bold whitespace-nowrap sm:text-[17px]">
                Chế độ nhanh
              </div>
              <div
                className={`mt-0.5 text-xs font-medium whitespace-nowrap tabular-nums ${
                  isXianxia ? 'text-[#E3C89A]' : 'text-[#9A4220]'
                }`}
              >
                {quickBestLevel > 1 ? `Sói bao vây · Kỷ lục Map ${quickBestLevel}` : 'Sói bao vây'}
              </div>
            </div>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setActiveModal('maps')}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#FFF7EA] drop-shadow-[0_1px_2px_rgba(40,22,12,0.65)] transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF7EA]"
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>Chọn màn chơi</span>
          </button>
          {displaySavedLevel > 1 && (
            <button
              type="button"
              onClick={() => onStartNormal(1)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#FFF7EA] drop-shadow-[0_1px_2px_rgba(40,22,12,0.65)] transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF7EA]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Chơi lại từ Map 1</span>
            </button>
          )}
        </div>
      </footer>

      {/* Interactive Modals */}
      {activeModal === 'account' && (
        <AccountModal
          user={user}
          authLoading={authLoading}
          syncStatus={syncStatus}
          authError={authError}
          savedLevel={savedLevel}
          bestLevel={bestLevel}
          totalStars={totalStars}
          onSignIn={onSignIn}
          onSignOut={onSignOut}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'daily' && user && (
        <DailyLoginModal
          loginStreakDay={loginStreakDay}
          lastClaimDate={lastClaimDate}
          bonusShoes={bonusItems.shoes}
          bonusDad={bonusItems.dad}
          bonusRewind={bonusItems.rewind}
          bonusDisguise={bonusItems.disguise}
          bonusMeat={bonusItems.meat}
          claiming={claimingReward}
          onClaim={onClaimDailyReward}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'quests' && user && (
        <DailyQuestsModal
          questState={questState}
          bag={bonusItems}
          claimingQuestId={claimingQuestId}
          onClaimQuest={onClaimQuest}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          uiTheme={uiTheme}
          timeOfDay={timeOfDay}
          soundEnabled={soundEnabled}
          paletteId={paletteId}
          hairStyle={hairStyle}
          onChangeUiTheme={onChangeUiTheme}
          onChangeTimeOfDay={onChangeTimeOfDay}
          onToggleSound={onToggleSound}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'wardrobe' && (
        <WardrobeModal
          uiTheme={uiTheme}
          paletteId={paletteId}
          hairStyle={hairStyle}
          timeOfDay={timeOfDay}
          onChangePalette={onChangePalette}
          onChangeHairStyle={onChangeHairStyle}
          onChangeTimeOfDay={onChangeTimeOfDay}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'guide' && <GuideBookModal uiTheme={uiTheme} onClose={() => setActiveModal('none')} />}

      {activeModal === 'maps' && (
        <MapSelectModal
          isSignedIn={user !== null}
          currentLevel={displaySavedLevel}
          bestLevel={user ? bestLevel : Math.min(bestLevel, GUEST_MAX_LEVEL)}
          mapStars={mapStars}
          authLoading={authLoading}
          onSelectLevel={(level) => {
            setActiveModal('none');
            onStartNormal(level);
          }}
          onSignIn={onSignIn}
          onClose={() => setActiveModal('none')}
        />
      )}
    </div>
  );
}
