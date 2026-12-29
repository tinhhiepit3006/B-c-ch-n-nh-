/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Drumstick,
  Footprints,
  Home,
  Leaf,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Star,
  Undo2,
  UserRoundCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CustomizationDrawer } from './components/CustomizationDrawer';
import { HomeMenu } from './components/HomeMenu';
import { HomeQuestEngine } from './game/engine';
import {
  auth,
  claimCloudDailyQuestReward,
  claimCloudDailyReward,
  consumeCloudBonusItem,
  loadOrCreateUserProgress,
  recordCloudMapVictory,
  saveCloudDailyQuestProgress,
  saveCloudLevel,
  saveCloudPreferences,
  signInWithGoogle,
  signOutAccount,
} from './lib/firebase';
import {
  EMPTY_ITEMS_BAG,
  GUEST_MAX_LEVEL,
  addBags,
  createFreshQuestState,
  isQuestClaimed,
  normalizeDailyQuestState,
  setQuestClaimed,
  type AccountItemsBag,
  type DailyQuestDef,
  type DailyQuestState,
} from './lib/dailyQuests';
import {
  DAILY_REWARDS,
  canClaimDailyReward,
  getTodayLocalDateKey,
} from './lib/dailyRewards';
import {
  OUTFIT_PALETTES,
  type GameSnapshot,
  type HairStyle,
  type TileTerrain,
  type TimeOfDay,
  type UiTheme,
} from './game/types';

type ScreenMode = 'menu' | 'normal' | 'quick';

interface StoredPrefs {
  savedLevel: number;
  quickBestLevel: number;
  guestMapStars: Record<number, number>;
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
  uiTheme: UiTheme;
  soundEnabled: boolean;
}

const PREFS_KEY = 'buoc_chan_nho_prefs_v1';

const DEFAULT_PREFS: StoredPrefs = {
  savedLevel: 1,
  quickBestLevel: 1,
  guestMapStars: {},
  paletteId: OUTFIT_PALETTES[0].id,
  hairStyle: 'pigtails',
  timeOfDay: 'day',
  uiTheme: 'xianxia',
  soundEnabled: true,
};

function sanitizeMapStars(raw: unknown): Record<number, number> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<number, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const lvl = Number(k);
    if (Number.isInteger(lvl) && lvl >= 1 && lvl <= GUEST_MAX_LEVEL && typeof v === 'number' && v >= 1) {
      result[lvl] = Math.min(3, Math.floor(v));
    }
  }
  return result;
}

function loadPrefs(): StoredPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    const savedLevel =
      typeof parsed.savedLevel === 'number' && Number.isFinite(parsed.savedLevel) && parsed.savedLevel >= 1
        ? Math.floor(parsed.savedLevel)
        : 1;
    const quickBestLevel =
      typeof parsed.quickBestLevel === 'number' &&
      Number.isFinite(parsed.quickBestLevel) &&
      parsed.quickBestLevel >= 1
        ? Math.floor(parsed.quickBestLevel)
        : 1;
    const guestMapStars = sanitizeMapStars(parsed.guestMapStars);
    const paletteId =
      typeof parsed.paletteId === 'string' && OUTFIT_PALETTES.some((p) => p.id === parsed.paletteId)
        ? parsed.paletteId
        : DEFAULT_PREFS.paletteId;
    const hairStyle: HairStyle =
      parsed.hairStyle === 'bob' || parsed.hairStyle === 'pigtails' ? parsed.hairStyle : 'pigtails';
    const timeOfDay: TimeOfDay =
      parsed.timeOfDay === 'sunset' || parsed.timeOfDay === 'day' ? parsed.timeOfDay : 'day';
    const uiTheme: UiTheme =
      parsed.uiTheme === 'cute' || parsed.uiTheme === 'xianxia' ? parsed.uiTheme : 'xianxia';
    const soundEnabled = typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;
    return {
      savedLevel,
      quickBestLevel,
      guestMapStars,
      paletteId,
      hairStyle,
      timeOfDay,
      uiTheme,
      soundEnabled,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(prefs: StoredPrefs): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

const TERRAIN_LABELS: Record<TileTerrain, string> = {
  grass: 'Cỏ',
  river: 'Sông',
  mountain: 'Núi',
  tree: 'Cây',
  bush: 'Bụi cỏ',
  mud: 'Bùn lầy (2 bước)',
};

const INITIAL_SNAPSHOT: GameSnapshot = {
  mode: 'normal',
  phase: 'playing',
  winReason: null,
  lossReason: null,
  level: 1,
  difficulty: 'Dễ',
  layoutType: 'river_twin',
  layoutLabel: 'Sông 2 cầu',
  stepsRemaining: 6,
  initialSteps: 6,
  stepsTaken: 0,
  starsEarned: 0,
  optimalRemaining: 6,
  directDistance: 8,
  routeCount: 2,
  safePointsCollected: 0,
  safePointsTotal: 4,
  requiresKey: false,
  keyCollected: false,
  fogEnabled: false,
  giftsCollected: 0,
  giftsTotal: 0,
  inStealth: false,
  hasPatrolWolf: false,
  moving: false,
  soundEnabled: true,
  paletteId: OUTFIT_PALETTES[0].id,
  hairStyle: 'pigtails',
  timeOfDay: 'day',
  uiTheme: 'xianxia',
  items: { shoes: 0, dad: 0, rewind: 0 },
  quickItems: { disguise: 0, meat: 0 },
  disguiseActive: false,
  meatActive: false,
  hunterWolvesCount: 0,
  hunterWolvesPaused: false,
  hunterWolvesConfused: false,
  hunterTickProgress: 0,
  dadActive: false,
  canRewind: false,
  hoveredTile: null,
  stats: {
    riverCount: 0,
    mountainCount: 0,
    mountainClusters: 0,
    treeCount: 0,
    bushCount: 0,
    mudCount: 0,
    fragileBridgeCount: 0,
  },
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<HomeQuestEngine | null>(null);

  const [prefs, setPrefs] = useState<StoredPrefs>(() => loadPrefs());
  const prefsRef = useRef<StoredPrefs>(prefs);
  prefsRef.current = prefs;

  const [user, setUser] = useState<User | null>(null);
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [bestLevel, setBestLevel] = useState<number>(() => prefs.savedLevel);
  const [totalStars, setTotalStars] = useState<number>(0);
  const [cloudReady, setCloudReady] = useState(false);
  const [bonusItems, setBonusItems] = useState<AccountItemsBag>(() => ({ ...EMPTY_ITEMS_BAG }));
  const bonusItemsRef = useRef<AccountItemsBag>(bonusItems);
  bonusItemsRef.current = bonusItems;
  const [questState, setQuestState] = useState<DailyQuestState>(() => createFreshQuestState());
  const questStateRef = useRef<DailyQuestState>(questState);
  questStateRef.current = questState;
  const [claimingQuestId, setClaimingQuestId] = useState<string | null>(null);
  const [loginStreakDay, setLoginStreakDay] = useState<number>(0);
  const [lastClaimDate, setLastClaimDate] = useState<string>('');
  const [claimingReward, setClaimingReward] = useState(false);
  const [autoOpenDaily, setAutoOpenDaily] = useState(false);

  const cloudReadyRef = useRef(false);
  const bestLevelRef = useRef(bestLevel);
  bestLevelRef.current = bestLevel;
  const totalStarsRef = useRef(totalStars);
  totalStarsRef.current = totalStars;
  const [mapStars, setMapStars] = useState<Record<number, number>>(() => prefs.guestMapStars);
  const mapStarsRef = useRef<Record<number, number>>(mapStars);
  const hunterProgressBarRef = useRef<HTMLDivElement | null>(null);
  const prefSyncTimerRef = useRef<number | null>(null);
  const lastVictoryKeyRef = useRef<string>('');
  const lastQuestWinKeyRef = useRef<string>('');

  const [screen, setScreen] = useState<ScreenMode>('menu');
  const [startLevel, setStartLevel] = useState<number>(() => Math.min(GUEST_MAX_LEVEL, prefs.savedLevel));
  const [quickStartLevel, setQuickStartLevel] = useState<number>(1);
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => ({
    ...INITIAL_SNAPSHOT,
    level: prefs.savedLevel,
    paletteId: prefs.paletteId,
    hairStyle: prefs.hairStyle,
    timeOfDay: prefs.timeOfDay,
    soundEnabled: prefs.soundEnabled,
  }));
  const [panelOpen, setPanelOpen] = useState(false);

  const scheduleCloudPrefSync = useCallback((next: StoredPrefs) => {
    const activeUser = userRef.current;
    if (!activeUser || !cloudReadyRef.current) return;
    if (prefSyncTimerRef.current !== null) {
      window.clearTimeout(prefSyncTimerRef.current);
    }
    setSyncStatus('syncing');
    prefSyncTimerRef.current = window.setTimeout(() => {
      prefSyncTimerRef.current = null;
      const u = userRef.current;
      if (!u || !cloudReadyRef.current) return;
      saveCloudPreferences(u, {
        paletteId: next.paletteId,
        hairStyle: next.hairStyle,
        timeOfDay: next.timeOfDay,
        soundEnabled: next.soundEnabled,
      })
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }, 1000);
  }, []);

  const updatePrefs = useCallback(
    (patch: Partial<StoredPrefs>) => {
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        savePrefs(next);
        const prefChanged =
          prev.paletteId !== next.paletteId ||
          prev.hairStyle !== next.hairStyle ||
          prev.timeOfDay !== next.timeOfDay ||
          prev.soundEnabled !== next.soundEnabled;
        if (prefChanged) {
          scheduleCloudPrefSync(next);
        }
        return next;
      });
    },
    [scheduleCloudPrefSync]
  );

  // Listen to Firebase Auth state & hydrate cloud progress once signed in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);

      if (!nextUser) {
        cloudReadyRef.current = false;
        setCloudReady(false);
        const guestStars = prefsRef.current.guestMapStars;
        mapStarsRef.current = guestStars;
        setMapStars(guestStars);
        setTotalStars(0);
        const clampedGuestLevel = Math.min(GUEST_MAX_LEVEL, prefsRef.current.savedLevel);
        setBestLevel(clampedGuestLevel);
        setStartLevel(clampedGuestLevel);
        setBonusItems({ ...EMPTY_ITEMS_BAG });
        setQuestState(createFreshQuestState());
        setClaimingQuestId(null);
        setLoginStreakDay(0);
        setLastClaimDate('');
        setAutoOpenDaily(false);
        setSyncStatus('idle');
        return;
      }

      setSyncStatus('syncing');
      try {
        const { progress, mapStars: loadedStars } = await loadOrCreateUserProgress(
          nextUser,
          prefsRef.current
        );
        cloudReadyRef.current = true;
        mapStarsRef.current = loadedStars;
        setMapStars(loadedStars);
        setBestLevel(progress.bestLevel);
        setTotalStars(progress.totalStars);
        setBonusItems({
          shoes: progress.bonusShoes,
          dad: progress.bonusDad,
          rewind: progress.bonusRewind,
          disguise: progress.bonusDisguise,
          meat: progress.bonusMeat,
        });
        setQuestState(
          normalizeDailyQuestState({
            questDate: progress.questDate,
            normalWins: progress.questNormalWins,
            quickWins: progress.questQuickWins,
            anyWins: progress.questAnyWins,
            threeStarWins: progress.questThreeStarWins,
            claimedMask: progress.questClaimedMask,
          })
        );
        setLoginStreakDay(progress.loginStreakDay);
        setLastClaimDate(progress.lastClaimDate);
        if (canClaimDailyReward(progress.loginStreakDay, progress.lastClaimDate)) {
          setAutoOpenDaily(true);
        }
        const syncedPrefs: StoredPrefs = {
          savedLevel: progress.savedLevel,
          quickBestLevel: prefsRef.current.quickBestLevel,
          guestMapStars: prefsRef.current.guestMapStars,
          paletteId: progress.paletteId,
          hairStyle: progress.hairStyle,
          timeOfDay: progress.timeOfDay,
          uiTheme: prefsRef.current.uiTheme,
          soundEnabled: progress.soundEnabled,
        };
        savePrefs(syncedPrefs);
        setPrefs(syncedPrefs);
        setStartLevel(progress.savedLevel);
        setCloudReady(true);
        setSyncStatus('synced');
      } catch {
        cloudReadyRef.current = false;
        setCloudReady(false);
        setSyncStatus('error');
        setAuthError('Không thể tải dữ liệu đám mây lúc này. Tiến độ vẫn được lưu trên máy.');
      }
    });

    return () => {
      unsubscribe();
      if (prefSyncTimerRef.current !== null) {
        window.clearTimeout(prefSyncTimerRef.current);
      }
    };
  }, []);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Đăng nhập chưa thành công. Vui lòng thử lại hoặc kiểm tra cửa sổ bật lên.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    try {
      await signOutAccount();
    } catch {
      setAuthError('Không thể đăng xuất lúc này.');
    }
  };

  const handleClaimDailyReward = async () => {
    const activeUser = userRef.current;
    if (!activeUser || !cloudReadyRef.current || claimingReward) return;
    if (!canClaimDailyReward(loginStreakDay, lastClaimDate)) return;

    const nextDay = Math.min(7, loginStreakDay + 1);
    const reward = DAILY_REWARDS[nextDay - 1];
    if (!reward) return;

    const todayKey = getTodayLocalDateKey();
    const nextBag: AccountItemsBag = addBags(bonusItemsRef.current, {
      shoes: reward.shoes,
      dad: reward.dad,
      rewind: reward.rewind,
      disguise: reward.disguise,
      meat: reward.meat,
    });

    setClaimingReward(true);
    setSyncStatus('syncing');
    try {
      await claimCloudDailyReward(activeUser, nextBag, nextDay, todayKey);
      setBonusItems(nextBag);
      setLoginStreakDay(nextDay);
      setLastClaimDate(todayKey);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    } finally {
      setClaimingReward(false);
    }
  };

  const handleClaimQuest = async (quest: DailyQuestDef) => {
    const activeUser = userRef.current;
    if (!activeUser || !cloudReadyRef.current || claimingQuestId !== null) return;

    const current = normalizeDailyQuestState(questStateRef.current);
    if (isQuestClaimed(current, quest.index) || current[quest.metric] < quest.target) {
      return;
    }

    const nextQuest = setQuestClaimed(current, quest.index);
    const nextBag = addBags(bonusItemsRef.current, quest.reward);

    setClaimingQuestId(quest.id);
    setSyncStatus('syncing');
    try {
      await claimCloudDailyQuestReward(activeUser, nextBag, nextQuest);
      setBonusItems(nextBag);
      setQuestState(nextQuest);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    } finally {
      setClaimingQuestId(null);
    }
  };

  const handleConsumeAutoOpenDaily = useCallback(() => {
    setAutoOpenDaily(false);
  }, []);

  useEffect(() => {
    if (screen !== 'normal' && screen !== 'quick') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isQuick = screen === 'quick';
    lastVictoryKeyRef.current = '';
    lastQuestWinKeyRef.current = '';
    const isUnlocked = Boolean(userRef.current && cloudReadyRef.current);
    const currentPrefs = prefsRef.current;
    const engine = new HomeQuestEngine(
      canvas,
      (nextSnapshot) => {
        setSnapshot(nextSnapshot);

        if (nextSnapshot.phase === 'won') {
          const activeUser = userRef.current;
          // Track daily quests once per victory (both Normal and Quick Mode) when signed in
          if (activeUser && cloudReadyRef.current) {
            const qKey = `${isQuick ? 'q' : 'n'}:${nextSnapshot.level}:${nextSnapshot.stepsTaken}:${nextSnapshot.starsEarned}`;
            if (lastQuestWinKeyRef.current !== qKey) {
              lastQuestWinKeyRef.current = qKey;
              const currentQuest = normalizeDailyQuestState(questStateRef.current);
              const updatedQuest: DailyQuestState = {
                ...currentQuest,
                normalWins: Math.min(999, currentQuest.normalWins + (isQuick ? 0 : 1)),
                quickWins: Math.min(999, currentQuest.quickWins + (isQuick ? 1 : 0)),
                anyWins: Math.min(999, currentQuest.anyWins + 1),
                threeStarWins: Math.min(
                  999,
                  currentQuest.threeStarWins + (nextSnapshot.starsEarned === 3 ? 1 : 0)
                ),
              };
              questStateRef.current = updatedQuest;
              setQuestState(updatedQuest);
              saveCloudDailyQuestProgress(activeUser, updatedQuest).catch(() =>
                setSyncStatus('error')
              );
            }
          }

          // Save Quick Mode personal best locally
          if (isQuick && nextSnapshot.level > prefsRef.current.quickBestLevel) {
            const updatedQuick: StoredPrefs = {
              ...prefsRef.current,
              quickBestLevel: nextSnapshot.level,
            };
            savePrefs(updatedQuick);
            setPrefs(updatedQuick);
          }

          // Save best stars and remaining steps once per victory transition (Normal Mode only)
          if (!isQuick) {
            const vKey = `${nextSnapshot.level}:${nextSnapshot.stepsTaken}:${nextSnapshot.starsEarned}`;
            if (lastVictoryKeyRef.current !== vKey) {
              lastVictoryKeyRef.current = vKey;
              const prevMapStars = mapStarsRef.current[nextSnapshot.level] ?? 0;
              const nextBestMapStars = Math.max(prevMapStars, nextSnapshot.starsEarned);
              mapStarsRef.current = {
                ...mapStarsRef.current,
                [nextSnapshot.level]: nextBestMapStars,
              };
              setMapStars(mapStarsRef.current);
              const localDelta = Math.max(0, nextBestMapStars - prevMapStars);
              const optimisticBestLevel = Math.max(bestLevelRef.current, nextSnapshot.level + 1);
              const optimisticTotalStars = totalStarsRef.current + localDelta;
              setBestLevel(optimisticBestLevel);
              setTotalStars(optimisticTotalStars);

              if (activeUser && cloudReadyRef.current) {
                setSyncStatus('syncing');
                recordCloudMapVictory(
                  activeUser,
                  nextSnapshot.level,
                  nextSnapshot.starsEarned,
                  nextSnapshot.stepsRemaining,
                  {
                    savedLevel: nextSnapshot.level,
                    paletteId: nextSnapshot.paletteId,
                    hairStyle: nextSnapshot.hairStyle,
                    timeOfDay: nextSnapshot.timeOfDay,
                    soundEnabled: nextSnapshot.soundEnabled,
                  },
                  bestLevelRef.current,
                  totalStarsRef.current,
                  prevMapStars
                )
                  .then((res) => {
                    mapStarsRef.current = {
                      ...mapStarsRef.current,
                      [nextSnapshot.level]: res.mapBestStars,
                    };
                    setMapStars(mapStarsRef.current);
                    setBestLevel(res.bestLevel);
                    setTotalStars(res.totalStars);
                    setSyncStatus('synced');
                  })
                  .catch(() => setSyncStatus('error'));
              } else if (nextSnapshot.level <= GUEST_MAX_LEVEL) {
                const updatedGuest: StoredPrefs = {
                  ...prefsRef.current,
                  guestMapStars: {
                    ...prefsRef.current.guestMapStars,
                    [nextSnapshot.level]: nextBestMapStars,
                  },
                };
                savePrefs(updatedGuest);
                setPrefs(updatedGuest);
              }
            }
          }
        } else if (nextSnapshot.phase === 'playing') {
          lastVictoryKeyRef.current = '';
          lastQuestWinKeyRef.current = '';
        }

        setPrefs((prev) => {
          const nextSavedLevel = isQuick ? prev.savedLevel : nextSnapshot.level;
          if (
            prev.savedLevel === nextSavedLevel &&
            prev.paletteId === nextSnapshot.paletteId &&
            prev.hairStyle === nextSnapshot.hairStyle &&
            prev.timeOfDay === nextSnapshot.timeOfDay &&
            prev.uiTheme === nextSnapshot.uiTheme &&
            prev.soundEnabled === nextSnapshot.soundEnabled
          ) {
            return prev;
          }
          const levelChanged = !isQuick && prev.savedLevel !== nextSavedLevel;
          const updated: StoredPrefs = {
            ...prev,
            savedLevel: nextSavedLevel,
            paletteId: nextSnapshot.paletteId,
            hairStyle: nextSnapshot.hairStyle,
            timeOfDay: nextSnapshot.timeOfDay,
            uiTheme: nextSnapshot.uiTheme,
            soundEnabled: nextSnapshot.soundEnabled,
          };
          savePrefs(updated);

          const activeUser = userRef.current;
          if (activeUser && cloudReadyRef.current) {
            if (levelChanged) {
              const nextBest = Math.max(bestLevelRef.current, updated.savedLevel);
              setBestLevel(nextBest);
              setSyncStatus('syncing');
              saveCloudLevel(activeUser, updated, nextBest, totalStarsRef.current)
                .then(() => setSyncStatus('synced'))
                .catch(() => setSyncStatus('error'));
            } else {
              scheduleCloudPrefSync(updated);
            }
          }

          return updated;
        });
      },
      {
        mode: isQuick ? 'quick' : 'normal',
        initialLevel: isQuick ? quickStartLevel : startLevel,
        maxLevel: isUnlocked ? 999 : GUEST_MAX_LEVEL,
        itemsLocked: !isUnlocked,
        paletteId: currentPrefs.paletteId,
        hairStyle: currentPrefs.hairStyle,
        timeOfDay: currentPrefs.timeOfDay,
        uiTheme: currentPrefs.uiTheme,
        soundEnabled: currentPrefs.soundEnabled,
        bonusItems: bonusItemsRef.current,
        onConsumeBonusItem: (_item, remainingBonus) => {
          setBonusItems(remainingBonus);
          const activeUser = userRef.current;
          if (activeUser && cloudReadyRef.current) {
            setSyncStatus('syncing');
            consumeCloudBonusItem(activeUser, remainingBonus)
              .then(() => setSyncStatus('synced'))
              .catch(() => setSyncStatus('error'));
          }
        },
        onHunterProgress: (progress, paused) => {
          const el = hunterProgressBarRef.current;
          if (!el) return;
          const pct = paused ? 0 : Math.round(progress * 100);
          el.style.width = `${pct}%`;
        },
      }
    );
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [screen, startLevel, quickStartLevel, cloudReady, scheduleCloudPrefSync]);

  const handleStartNormal = (level: number) => {
    const cap = userRef.current && cloudReadyRef.current ? 999 : GUEST_MAX_LEVEL;
    const safeLevel = Math.min(cap, Math.max(1, Math.floor(level)));
    setPanelOpen(false);
    setStartLevel(safeLevel);
    updatePrefs({ savedLevel: safeLevel });
    const activeUser = userRef.current;
    if (activeUser && cloudReadyRef.current) {
      setSyncStatus('syncing');
      saveCloudLevel(
        activeUser,
        { ...prefsRef.current, savedLevel: safeLevel },
        bestLevelRef.current,
        totalStarsRef.current
      )
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }
    setScreen('normal');
  };

  const handleStartQuick = () => {
    setPanelOpen(false);
    setQuickStartLevel(1);
    setScreen('quick');
  };

  const handleReturnHome = () => {
    setPanelOpen(false);
    setScreen('menu');
  };

  if (screen === 'menu') {
    return (
      <HomeMenu
        savedLevel={prefs.savedLevel}
        bestLevel={bestLevel}
        totalStars={totalStars}
        mapStars={mapStars}
        quickBestLevel={prefs.quickBestLevel}
        paletteId={prefs.paletteId}
        hairStyle={prefs.hairStyle}
        timeOfDay={prefs.timeOfDay}
        uiTheme={prefs.uiTheme}
        soundEnabled={prefs.soundEnabled}
        user={user}
        authLoading={authLoading}
        syncStatus={syncStatus}
        authError={authError}
        bonusItems={bonusItems}
        questState={questState}
        claimingQuestId={claimingQuestId}
        loginStreakDay={loginStreakDay}
        lastClaimDate={lastClaimDate}
        claimingReward={claimingReward}
        autoOpenDaily={autoOpenDaily}
        onConsumeAutoOpenDaily={handleConsumeAutoOpenDaily}
        onClaimDailyReward={handleClaimDailyReward}
        onClaimQuest={handleClaimQuest}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onStartNormal={handleStartNormal}
        onStartQuick={handleStartQuick}
        onChangePalette={(paletteId) => updatePrefs({ paletteId })}
        onChangeHairStyle={(hairStyle) => updatePrefs({ hairStyle })}
        onChangeTimeOfDay={(timeOfDay) => updatePrefs({ timeOfDay })}
        onChangeUiTheme={(uiTheme) => updatePrefs({ uiTheme })}
        onToggleSound={() => updatePrefs({ soundEnabled: !prefsRef.current.soundEnabled })}
      />
    );
  }

  const isSunset = snapshot.timeOfDay === 'sunset';
  const isXianxia = snapshot.uiTheme === 'xianxia';
  const hudBtnClass = isXianxia
    ? 'border-[#C9A462]/45 bg-[#1D162B]/92 text-[#FAF2E6] hover:bg-[#2A203E] focus-visible:outline-[#E3BC70]'
    : 'border-black/10 bg-[#FFFCF5]/95 text-[#24322A] hover:bg-white focus-visible:outline-[#D94B5B]';
  const lowSteps = snapshot.stepsRemaining <= 2 && snapshot.phase === 'playing';
  const criticalSteps = snapshot.stepsRemaining === 1 && snapshot.phase === 'playing';

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    engineRef.current?.handlePointerMove(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    engineRef.current?.handlePointerDown(e.clientX, e.clientY);
  };

  const renderStatusLine = () => {
    const h = snapshot.hoveredTile;
    if (!h) {
      if (snapshot.dadActive) {
        return snapshot.mode === 'quick'
          ? 'Ba đang đứng bảo vệ (bán kính 2 ô sói không vào được) · Đi tới gặp ba để về nhà!'
          : 'Ba đang đợi gần nhà · Đi tới gặp ba để hoàn thành Map!';
      }
      if (snapshot.mode === 'quick' && snapshot.hunterWolvesPaused) {
        return 'Đang trong trạm nghỉ · Toàn bộ sói săn đứng yên!';
      }
      if (snapshot.mode === 'quick' && snapshot.meatActive) {
        return 'Miếng thịt heo đang dẫn dụ sói · Mau tranh thủ về nhà!';
      }
      if (snapshot.mode === 'quick' && snapshot.hunterWolvesConfused) {
        return 'Sói đã mất dấu và đi lang thang gần bé · Đợi chúng tản ra rồi chạy về nhà!';
      }
      if (snapshot.inStealth) {
        return 'Đang ẩn thân trong bụi cỏ · Sói tuần tra không phát hiện được bé';
      }
      const extras: string[] = [];
      if (snapshot.requiresKey) {
        extras.push(`Chìa khóa: ${snapshot.keyCollected ? '1/1' : '0/1'}`);
      }
      if (snapshot.giftsTotal > 0) {
        extras.push(`Quà 3 sao: ${snapshot.giftsCollected}/${snapshot.giftsTotal}`);
      }
      if (snapshot.hasPatrolWolf) extras.push('Núp bụi cỏ để né sói');
      if (snapshot.fogEnabled) extras.push('Sương mù');
      const goalHint =
        snapshot.giftsTotal > 0 ? 'Đủ quà + dư ≥ 3 bước: 3 sao' : 'Dư ≥ 5 bước: 3 sao';
      return extras.length > 0
        ? `Map ${snapshot.level} (${snapshot.layoutLabel}) · ${extras.join(' · ')} · ${goalHint}`
        : `Map ${snapshot.level} (${snapshot.difficulty}) · Trạm nghỉ: ${snapshot.safePointsCollected}/${snapshot.safePointsTotal} · ${goalHint}`;
    }
    if (h.isDad) {
      if (h.previewStepsCost !== null && h.previewEndSteps !== null) {
        return h.previewEndSteps >= 0
          ? `Chỗ ba đứng · Tốn ${h.previewStepsCost} bước · Dự kiến dư ${h.previewEndSteps} bước`
          : `Chỗ ba đứng · Tốn ${h.previewStepsCost} bước · Thiếu bước!`;
      }
      return 'Chỗ ba đang đứng đợi đón bé';
    }
    if (h.isHome) {
      if (snapshot.requiresKey && !snapshot.keyCollected) {
        return 'Nhà đang khóa · Hãy tìm chìa khóa trước!';
      }
      if (h.previewStepsCost !== null && h.previewEndSteps !== null) {
        return h.previewEndSteps >= 0
          ? `Nhà · Tốn ${h.previewStepsCost} bước · Dự kiến dư ${h.previewEndSteps} bước`
          : `Nhà · Tốn ${h.previewStepsCost} bước · Thiếu bước nếu đi thẳng`;
      }
      return 'Nhà · Đích đến';
    }
    if (h.hasKey) {
      return h.previewStepsCost !== null && h.previewEndSteps !== null
        ? `Chìa khóa mở cửa nhà · Tốn ${h.previewStepsCost} bước · Còn lại ${h.previewEndSteps} bước`
        : 'Chìa khóa · Dùng để mở cửa nhà';
    }
    if (h.hasGift) {
      return h.previewStepsCost !== null && h.previewEndSteps !== null
        ? `Quà cho mẹ (3 sao) · Tốn ${h.previewStepsCost} bước · Còn lại ${h.previewEndSteps} bước`
        : 'Quà cho mẹ · Gom đủ để lấy 3 sao';
    }
    if (h.safeBonus !== null) {
      const status = h.safeCollected ? 'Đã nhận' : `+${h.safeBonus} bước`;
      if (h.previewStepsCost !== null && h.previewEndSteps !== null) {
        return `Trạm nghỉ (${status}) · Tốn ${h.previewStepsCost} bước · Còn lại ${h.previewEndSteps} bước`;
      }
      return `Trạm nghỉ · ${status}`;
    }
    if (h.bridge) {
      if (h.bridgeBroken) return 'Cầu gỗ đã gãy · Không thể đi qua';
      const label = h.fragileBridge ? 'Cầu gỗ yếu (qua 1 lần là gãy)' : 'Cầu gỗ qua sông';
      return h.previewStepsCost !== null && h.previewEndSteps !== null
        ? `${label} · Tốn ${h.previewStepsCost} bước · Còn lại ${h.previewEndSteps} bước`
        : label;
    }
    if (!h.reachable) {
      return `${TERRAIN_LABELS[h.terrain]} · Không thể đi qua`;
    }
    if (h.previewStepsCost !== null && h.previewEndSteps !== null) {
      const stealthNote = snapshot.hasPatrolWolf && h.terrain === 'bush' ? ' (ẩn thân)' : '';
      return h.previewEndSteps <= 0
        ? `${TERRAIN_LABELS[h.terrain]}${stealthNote} · Tốn ${h.previewStepsCost} bước · Cảnh báo hết bước!`
        : `${TERRAIN_LABELS[h.terrain]}${stealthNote} · Tốn ${h.previewStepsCost} bước · Còn lại ${h.previewEndSteps} bước`;
    }
    return `Ô (${h.gx + 1}, ${h.gy + 1}) · ${TERRAIN_LABELS[h.terrain]}`;
  };

  const isQuick = snapshot.mode === 'quick';
  const isGuest = !user || !cloudReady;
  const hitGuestCap = isGuest && snapshot.level >= GUEST_MAX_LEVEL;
  const shoesDisabled = isGuest || snapshot.phase !== 'playing' || snapshot.items.shoes <= 0;
  const dadDisabled =
    isGuest || snapshot.phase !== 'playing' || snapshot.items.dad <= 0 || snapshot.dadActive;
  const rewindDisabled = isGuest || snapshot.phase !== 'playing' || !snapshot.canRewind;
  const disguiseDisabled =
    isGuest ||
    snapshot.phase !== 'playing' ||
    snapshot.quickItems.disguise <= 0 ||
    snapshot.disguiseActive;
  const meatDisabled =
    isGuest ||
    snapshot.phase !== 'playing' ||
    snapshot.quickItems.meat <= 0 ||
    snapshot.meatActive ||
    snapshot.hunterWolvesCount <= 0;

  return (
    <div className="relative h-screen w-screen overflow-hidden select-none">
      {/* Full-viewport 10x10 angled diorama canvas */}
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => engineRef.current?.handlePointerLeave()}
        onPointerDown={handlePointerDown}
        className="block h-full w-full cursor-pointer"
        aria-label="Trò chơi tìm đường về nhà trên bản đồ 10x10"
      />

      {/* Minimal top bar with clear Map number & difficulty */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-4 py-3.5 sm:px-7 sm:py-5">
        <div className="min-w-0">
          <h1
            className={`font-display text-lg font-bold tracking-tight tabular-nums sm:text-2xl ${
              isXianxia || isSunset
                ? 'text-[#FFF6E9] drop-shadow-[0_1px_4px_rgba(20,12,28,0.65)]'
                : 'text-[#223228]'
            }`}
          >
            {isQuick ? `Sói bao vây · Map ${snapshot.level}` : `Map ${snapshot.level}`}
          </h1>
          <p
            className={`mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium sm:text-[13px] ${
              isXianxia || isSunset
                ? 'text-[#F6DFCF]/92 drop-shadow-[0_1px_3px_rgba(20,12,28,0.65)]'
                : 'text-[#314A3B]/85'
            }`}
          >
            <span>{snapshot.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{snapshot.layoutLabel}</span>
            {snapshot.requiresKey && (
              <>
                <span aria-hidden="true">·</span>
                <span className={snapshot.keyCollected ? 'text-[#2E7D52] font-semibold' : ''}>
                  Khóa {snapshot.keyCollected ? '1/1' : '0/1'}
                </span>
              </>
            )}
            {snapshot.giftsTotal > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className={snapshot.giftsCollected >= snapshot.giftsTotal ? 'text-[#B84B3E] font-semibold' : ''}>
                  Quà {snapshot.giftsCollected}/{snapshot.giftsTotal}
                </span>
              </>
            )}
            {snapshot.inStealth && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#2E7D52]">Đang ẩn thân</span>
              </>
            )}
          </p>
        </div>

        {/* Remaining steps counter + Quick Mode hunter wolf indicator */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 shadow-sm transition-colors sm:px-4 ${
              criticalSteps
                ? 'border-[#C9443A]/45 bg-[#FFF1EE]/96 text-[#9E261E]'
                : lowSteps
                  ? 'border-[#D18B1A]/40 bg-[#FFF8E6]/96 text-[#8C5604]'
                  : isXianxia
                    ? 'border-[#C9A462]/45 bg-[#1D162B]/92 text-[#FAF2E6]'
                    : 'border-black/10 bg-[#FFFCF5]/95 text-[#223228]'
            }`}
          >
            <Footprints className="h-4 w-4 shrink-0" />
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-[11px] font-semibold opacity-80 sm:text-xs">Bước còn lại:</span>
              <span className="font-display text-lg font-bold tabular-nums leading-none sm:text-xl">
                {snapshot.stepsRemaining}
              </span>
            </div>
            {criticalSteps && (
              <span className="hidden border-l border-[#C9443A]/25 pl-2 text-[11px] font-semibold sm:inline">
                Sắp hết bước
              </span>
            )}
          </div>

          {isQuick && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 shadow-sm ${
                snapshot.hunterWolvesPaused
                  ? 'border-[#3A6D9C]/35 bg-[#EEF6FD]/95 text-[#2F5F8E]'
                  : snapshot.hunterWolvesConfused
                  ? 'border-[#D18B1A]/40 bg-[#FFF8E6]/96 text-[#8C5604]'
                  : snapshot.meatActive
                  ? 'border-[#C86D24]/40 bg-[#FFF3E8]/96 text-[#9A4220]'
                  : 'border-[#C9443A]/35 bg-[#FFF1EE]/96 text-[#9E261E]'
              }`}
              title="Trạng thái đàn sói săn đuổi"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <div className="flex flex-col gap-0.5 leading-none">
                <span className="text-[11px] font-bold whitespace-nowrap tabular-nums">
                  {snapshot.hunterWolvesCount} sói ·{' '}
                  {snapshot.hunterWolvesPaused
                    ? 'Đứng yên'
                    : snapshot.meatActive
                    ? 'Đuổi thịt'
                    : snapshot.hunterWolvesConfused
                    ? 'Lạc hướng'
                    : 'Đang đuổi'}
                </span>
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-black/10">
                  <div
                    ref={hunterProgressBarRef}
                    className={`h-full ${
                      snapshot.hunterWolvesPaused
                        ? 'bg-[#3A6D9C]'
                        : snapshot.meatActive
                        ? 'bg-[#D17B2A]'
                        : snapshot.hunterWolvesConfused
                        ? 'bg-[#D1A126]'
                        : 'bg-[#C9443A]'
                    }`}
                    style={{ width: '0%' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top-right actions */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleReturnHome}
            className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[13px] ${hudBtnClass}`}
            title="Quay về menu nhà chính"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Trang chủ</span>
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.retryMap()}
            className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[13px] ${hudBtnClass}`}
            title="Chơi lại màn này (R)"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Chơi lại</span>
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.newMap()}
            className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[13px] ${hudBtnClass}`}
            title="Đổi bản đồ khác cùng độ khó"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Đổi map</span>
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.toggleSound()}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 ${hudBtnClass}`}
            aria-label={snapshot.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {snapshot.soundEnabled ? (
              <Volume2 className={`h-4 w-4 ${isXianxia ? 'text-[#E3BC70]' : 'text-[#2F6A4A]'}`} />
            ) : (
              <VolumeX className={`h-4 w-4 ${isXianxia ? 'text-[#A697AB]' : 'text-[#5A655E]'}`} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[13px] ${
              panelOpen
                ? isXianxia
                  ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6]'
                  : 'border-[#24322A] bg-[#24322A] text-[#FFFDF8]'
                : hudBtnClass
            }`}
            aria-expanded={panelOpen}
          >
            {panelOpen ? <X className="h-3.5 w-3.5" /> : <SlidersHorizontal className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">Tùy chỉnh</span>
          </button>
        </div>
      </header>

      {/* Collapsible customization drawer */}
      {panelOpen && (
        <CustomizationDrawer
          uiTheme={snapshot.uiTheme}
          paletteId={snapshot.paletteId}
          hairStyle={snapshot.hairStyle}
          timeOfDay={snapshot.timeOfDay}
          onChangeUiTheme={(uiTheme) => engineRef.current?.setUiTheme(uiTheme)}
          onChangePalette={(paletteId) => engineRef.current?.setPalette(paletteId)}
          onChangeHairStyle={(style) => engineRef.current?.setHairStyle(style)}
          onChangeTimeOfDay={(timeOfDay) => engineRef.current?.setTimeOfDay(timeOfDay)}
          footerNote={
            isGuest
              ? 'Dư ≥ 5 bước: 3 sao · ≥ 3 bước: 2 sao. Đăng nhập Google để mở khóa vật phẩm (1–5) & Nhiệm vụ ngày.'
              : isQuick
              ? 'Chế độ nhanh: phím 1 / 2 / 3 (cơ bản) · phím 4 (Ngụy trang) · phím 5 (Thịt heo). Vật phẩm tiêu hao theo tài khoản.'
              : 'Dư ≥ 5 bước: 3 sao · ≥ 3 bước: 2 sao · Dưới 3 bước: 1 sao. Phím 1 / 2 / 3 để dùng item (tiêu hao theo tài khoản).'
          }
        />
      )}

      {/* Centered bottom dock: Live hover hint + 3 tactile support items */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-3.5 z-20 flex flex-col items-center gap-2 px-3 sm:bottom-5">
        <p
          className={`hidden text-xs font-medium tabular-nums md:block ${
            isXianxia || isSunset
              ? 'text-[#FFF2DE]/95 drop-shadow-[0_1px_2px_rgba(20,12,28,0.75)]'
              : 'text-[#243429]/90'
          }`}
        >
          {isGuest ? 'Đăng nhập Google để mở khóa vật phẩm hỗ trợ & nhận 5 mỗi loại' : renderStatusLine()}
        </p>

        <div
          className={`pointer-events-auto flex max-w-full flex-wrap items-stretch justify-center gap-1 rounded-2xl border p-1.5 shadow-lg sm:flex-nowrap sm:gap-2 sm:p-2 ${
            isXianxia
              ? 'border-[#C9A462]/45 bg-[#1D162B]/94'
              : 'border-black/10 bg-[#FFFCF5]/96'
          }`}
        >
          {/* Item 1: Đôi giày (+2 bước) */}
          <button
            type="button"
            disabled={!isGuest && shoesDisabled}
            onClick={() => (isGuest ? handleSignIn() : engineRef.current?.useShoesItem())}
            className={`group flex min-w-[82px] items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6F4E] sm:min-w-[138px] sm:gap-2.5 sm:px-3.5 sm:py-2 ${
              isGuest
                ? 'cursor-pointer border-[#3B251B]/12 bg-[#F4F0E8] hover:-translate-y-0.5 hover:border-[#2F6F4E]/45 hover:bg-white'
                : shoesDisabled
                ? 'cursor-not-allowed border-transparent bg-black/[0.04] opacity-55'
                : 'border-black/[0.08] bg-white hover:-translate-y-0.5 hover:border-[#2F6F4E]/45 hover:shadow-sm active:translate-y-0'
            }`}
            title={isGuest ? 'Bấm để đăng nhập Google và mở khóa vật phẩm' : 'Phím 1: Tăng thêm 2 bước đi'}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E4F3EA] text-[#2F6F4E] sm:h-9 sm:w-9">
              {isGuest ? <Lock className="h-3.5 w-3.5 text-[#6B766F] sm:h-4 sm:w-4" /> : <Footprints className="h-4 w-4 sm:h-4.5 sm:w-4.5" />}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#223228] whitespace-nowrap sm:gap-1.5 sm:text-xs">
                <span>Đôi giày</span>
                {!isGuest && snapshot.items.shoes > 0 && (
                  <span className="text-[11px] font-bold text-[#2F6F4E] tabular-nums">
                    ×{snapshot.items.shoes}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#58665E] whitespace-nowrap tabular-nums sm:text-[11px]">
                {isGuest ? 'Đăng nhập' : snapshot.items.shoes > 0 ? '+2 bước · [1]' : 'Hết'}
              </div>
            </div>
          </button>

          {/* Item 2: Ba đến đón */}
          <button
            type="button"
            disabled={!isGuest && dadDisabled}
            onClick={() => (isGuest ? handleSignIn() : engineRef.current?.useDadItem())}
            className={`group flex min-w-[82px] items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C68610] sm:min-w-[144px] sm:gap-2.5 sm:px-3.5 sm:py-2 ${
              isGuest
                ? 'cursor-pointer border-[#3B251B]/12 bg-[#F4F0E8] hover:-translate-y-0.5 hover:border-[#C68610]/45 hover:bg-white'
                : dadDisabled
                ? 'cursor-not-allowed border-transparent bg-black/[0.04] opacity-55'
                : 'border-black/[0.08] bg-white hover:-translate-y-0.5 hover:border-[#C68610]/45 hover:shadow-sm active:translate-y-0'
            }`}
            title={isGuest ? 'Bấm để đăng nhập Google và mở khóa vật phẩm' : 'Phím 2: Gọi ba ra gần nhà đón bé'}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FDF1D6] text-[#9E670B] sm:h-9 sm:w-9">
              {isGuest ? <Lock className="h-3.5 w-3.5 text-[#6B766F] sm:h-4 sm:w-4" /> : <UserRoundCheck className="h-4 w-4 sm:h-4.5 sm:w-4.5" />}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#223228] whitespace-nowrap sm:gap-1.5 sm:text-xs">
                <span>Ba đến đón</span>
                {!isGuest && snapshot.items.dad > 0 && (
                  <span className="text-[11px] font-bold text-[#9E670B] tabular-nums">
                    ×{snapshot.items.dad}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#58665E] whitespace-nowrap tabular-nums sm:text-[11px]">
                {isGuest
                  ? 'Đăng nhập'
                  : snapshot.dadActive
                  ? 'Đang đợi'
                  : snapshot.items.dad > 0
                  ? 'Gần nhà · [2]'
                  : 'Hết'}
              </div>
            </div>
          </button>

          {/* Item 3: Lùi về safe point gần nhất */}
          <button
            type="button"
            disabled={!isGuest && rewindDisabled}
            onClick={() => (isGuest ? handleSignIn() : engineRef.current?.useRewindItem())}
            className={`group flex min-w-[82px] items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A6D9C] sm:min-w-[146px] sm:gap-2.5 sm:px-3.5 sm:py-2 ${
              isGuest
                ? 'cursor-pointer border-[#3B251B]/12 bg-[#F4F0E8] hover:-translate-y-0.5 hover:border-[#3A6D9C]/45 hover:bg-white'
                : rewindDisabled
                ? 'cursor-not-allowed border-transparent bg-black/[0.04] opacity-55'
                : 'border-black/[0.08] bg-white hover:-translate-y-0.5 hover:border-[#3A6D9C]/45 hover:shadow-sm active:translate-y-0'
            }`}
            title={isGuest ? 'Bấm để đăng nhập Google và mở khóa vật phẩm' : 'Phím 3: Lùi về trạm nghỉ gần nhất'}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E4EFFA] text-[#2F5F8E] sm:h-9 sm:w-9">
              {isGuest ? <Lock className="h-3.5 w-3.5 text-[#6B766F] sm:h-4 sm:w-4" /> : <Undo2 className="h-4 w-4 sm:h-4.5 sm:w-4.5" />}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#223228] whitespace-nowrap sm:gap-1.5 sm:text-xs">
                <span>Lùi trạm</span>
                {!isGuest && snapshot.items.rewind > 0 && (
                  <span className="text-[11px] font-bold text-[#2F5F8E] tabular-nums">
                    ×{snapshot.items.rewind}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#58665E] whitespace-nowrap tabular-nums sm:text-[11px]">
                {isGuest ? 'Đăng nhập' : snapshot.items.rewind > 0 ? 'Safe point · [3]' : 'Hết'}
              </div>
            </div>
          </button>

          {isQuick && (
            <>
              {/* Quick Mode Item 4: Ngụy trang */}
              <button
                type="button"
                disabled={!isGuest && disguiseDisabled}
                onClick={() => (isGuest ? handleSignIn() : engineRef.current?.useDisguiseItem())}
                className={`group flex min-w-[82px] items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D52] sm:min-w-[138px] sm:gap-2.5 sm:px-3.5 sm:py-2 ${
                  isGuest
                    ? 'cursor-pointer border-[#3B251B]/12 bg-[#F4F0E8] hover:-translate-y-0.5 hover:border-[#2E7D52]/45 hover:bg-white'
                    : disguiseDisabled
                    ? 'cursor-not-allowed border-transparent bg-black/[0.04] opacity-55'
                    : 'border-black/[0.08] bg-white hover:-translate-y-0.5 hover:border-[#2E7D52]/45 hover:shadow-sm active:translate-y-0'
                }`}
                title={
                  isGuest
                    ? 'Bấm để đăng nhập Google và mở khóa vật phẩm'
                    : 'Phím 4: Tự tạo bụi cây tạm thời tại chỗ (biến mất khi di chuyển)'
                }
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E3F4E7] text-[#2B7A4B] sm:h-9 sm:w-9">
                  {isGuest ? <Lock className="h-3.5 w-3.5 text-[#6B766F] sm:h-4 sm:w-4" /> : <Leaf className="h-4 w-4 sm:h-4.5 sm:w-4.5" />}
                </div>
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#223228] whitespace-nowrap sm:gap-1.5 sm:text-xs">
                    <span>Ngụy trang</span>
                    {!isGuest && snapshot.quickItems.disguise > 0 && (
                      <span className="text-[11px] font-bold text-[#2B7A4B] tabular-nums">
                        ×{snapshot.quickItems.disguise}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-[#58665E] whitespace-nowrap tabular-nums sm:text-[11px]">
                    {isGuest
                      ? 'Đăng nhập'
                      : snapshot.disguiseActive
                      ? 'Đang núp'
                      : snapshot.quickItems.disguise > 0
                      ? 'Bụi cây · [4]'
                      : 'Hết'}
                  </div>
                </div>
              </button>

              {/* Quick Mode Item 5: Miếng thịt heo */}
              <button
                type="button"
                disabled={!isGuest && meatDisabled}
                onClick={() => (isGuest ? handleSignIn() : engineRef.current?.useMeatItem())}
                className={`group flex min-w-[82px] items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2453C] sm:min-w-[136px] sm:gap-2.5 sm:px-3.5 sm:py-2 ${
                  isGuest
                    ? 'cursor-pointer border-[#3B251B]/12 bg-[#F4F0E8] hover:-translate-y-0.5 hover:border-[#C2453C]/45 hover:bg-white'
                    : meatDisabled
                    ? 'cursor-not-allowed border-transparent bg-black/[0.04] opacity-55'
                    : 'border-black/[0.08] bg-white hover:-translate-y-0.5 hover:border-[#C2453C]/45 hover:shadow-sm active:translate-y-0'
                }`}
                title={
                  isGuest
                    ? 'Bấm để đăng nhập Google và mở khóa vật phẩm'
                    : 'Phím 5: Ném miếng thịt heo dụ đàn sói (con đầu tiên ăn sẽ biến mất)'
                }
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FCEAE6] text-[#B84136] sm:h-9 sm:w-9">
                  {isGuest ? <Lock className="h-3.5 w-3.5 text-[#6B766F] sm:h-4 sm:w-4" /> : <Drumstick className="h-4 w-4 sm:h-4.5 sm:w-4.5" />}
                </div>
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#223228] whitespace-nowrap sm:gap-1.5 sm:text-xs">
                    <span>Thịt heo</span>
                    {!isGuest && snapshot.quickItems.meat > 0 && (
                      <span className="text-[11px] font-bold text-[#B84136] tabular-nums">
                        ×{snapshot.quickItems.meat}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-[#58665E] whitespace-nowrap tabular-nums sm:text-[11px]">
                    {isGuest
                      ? 'Đăng nhập'
                      : snapshot.meatActive
                      ? 'Đang dụ'
                      : snapshot.quickItems.meat > 0
                      ? 'Dụ sói · [5]'
                      : 'Hết'}
                  </div>
                </div>
              </button>
            </>
          )}
        </div>
      </footer>

      {/* VICTORY MODAL */}
      {snapshot.phase === 'won' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/28 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-2xl border border-black/10 bg-[#FFFCF5] p-6 text-center text-[#24322A] shadow-2xl">
            <p className="text-xs font-semibold text-[#5E6E64]">
              Map {snapshot.level} · {snapshot.difficulty}
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#24322A]">
              {snapshot.winReason === 'dad' ? 'Gặp được ba rồi!' : 'Về nhà an toàn rồi!'}
            </h2>
            <p className="mt-1 text-sm text-[#56635B]">
              Còn dư <strong className="tabular-nums text-[#24322A]">{snapshot.stepsRemaining} bước</strong> sau{' '}
              <span className="tabular-nums">{snapshot.stepsTaken}</span> bước đi
            </p>

            <div className="my-5 flex items-center justify-center gap-3">
              {[1, 2, 3].map((idx) => {
                const earned = idx <= snapshot.starsEarned;
                return (
                  <Star
                    key={idx}
                    className={`h-11 w-11 transition-transform ${
                      earned
                        ? 'scale-105 fill-[#F5B935] text-[#C68610]'
                        : 'fill-black/[0.06] text-black/15'
                    }`}
                  />
                );
              })}
            </div>

            <p className="mb-5 text-xs text-[#647068]">
              {snapshot.giftsTotal > 0 ? (
                <>
                  Đã nhặt <strong>{snapshot.giftsCollected}/{snapshot.giftsTotal} quà</strong> · Đủ quà &amp; dư ≥ 3 bước: 3 sao
                </>
              ) : (
                <>Dư ≥ 5 bước: 3 sao · Dư ≥ 3 bước: 2 sao · Còn lại: 1 sao</>
              )}
              {snapshot.starsEarned < 3 && (
                <span className="mt-1 block font-medium text-[#9A630A]">
                  Màn này có đường đạt tối đa {snapshot.optimalRemaining} bước dư!
                </span>
              )}
            </p>

            {hitGuestCap && (
              <p className="mb-4 rounded-xl border border-[#C68610]/25 bg-[#FFF6E0] px-3 py-2 text-xs leading-relaxed text-[#7E5207]">
                Bạn đã hoàn thành <strong>Map {GUEST_MAX_LEVEL}</strong> (tối đa khi chưa đăng nhập). Đăng nhập Google để mở khóa Map {GUEST_MAX_LEVEL + 1}+ và nhận ngay <strong>5 mỗi loại vật phẩm</strong>!
              </p>
            )}

            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.retryMap()}
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-black/12 bg-white px-4 text-sm font-semibold text-[#24322A] transition hover:bg-[#F5F2EA]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Chơi lại</span>
              </button>
              {hitGuestCap ? (
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={authLoading}
                  className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-[#24322A] px-4 text-sm font-semibold text-[#FFFDF8] transition hover:bg-[#33463B] disabled:opacity-60"
                >
                  {authLoading ? 'Đang mở...' : 'Đăng nhập chơi tiếp'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => engineRef.current?.nextLevel()}
                  className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-[#24322A] px-4 text-sm font-semibold text-[#FFFDF8] transition hover:bg-[#33463B]"
                >
                  Map {snapshot.level + 1}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleReturnHome}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#56635B] transition hover:text-[#24322A]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Quay về Trang chủ</span>
            </button>
          </div>
        </div>
      )}

      {/* WOLF AMBUSH GAME OVER MODAL */}
      {snapshot.phase === 'lost' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/36 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-2xl border border-[#C9443A]/20 bg-[#FFFCF5] p-6 text-center text-[#24322A] shadow-2xl">
            <p className="text-xs font-semibold text-[#9E261E]/80">
              {isQuick ? `Chế độ nhanh · Map ${snapshot.level}` : `Map ${snapshot.level} · ${snapshot.difficulty}`}
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#9E261E]">
              {snapshot.lossReason === 'siege'
                ? 'Bị sói bao vây rồi!'
                : snapshot.lossReason === 'patrol'
                ? 'Bị sói tuần tra phát hiện!'
                : 'Bị sói bắt mất rồi!'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#56635B]">
              {snapshot.lossReason === 'siege' ? (
                <>
                  Đàn sói đã bắt kịp bé. Hãy tận dụng <strong>trạm nghỉ</strong>, <strong>bụi cỏ</strong> hoặc ném <strong>thịt heo</strong> để đánh lạc hướng!
                </>
              ) : snapshot.lossReason === 'patrol' ? (
                <>Bé đã đi vào tầm nhìn của sói tuần tra. Hãy núp vào <strong>bụi cỏ</strong> hoặc tính nhịp bước tránh sói!</>
              ) : (
                <>
                  Bé đã đi hết <strong className="tabular-nums text-[#24322A]">{snapshot.stepsTaken} bước</strong> trước khi kịp về nhà hoặc trạm nghỉ.
                </>
              )}
            </p>
            <p className="mt-1.5 text-xs text-[#6B776F]">
              {isGuest ? (
                <>
                  Mẹo: Đăng nhập Google ở <strong>Trang chủ</strong> để nhận <strong>5 mỗi loại vật phẩm</strong> và mở khóa Nhiệm vụ ngày!
                </>
              ) : isQuick ? (
                <>
                  Mẹo: Dùng <strong>Ngụy trang [4]</strong>, <strong>Thịt heo [5]</strong> hoặc gọi <strong>Ba đến đón [2]</strong> để tạo vùng an toàn!
                </>
              ) : (
                <>
                  Mẹo: Dùng <strong>Đôi giày</strong>, <strong>Ba đến đón</strong> hoặc <strong>Lùi trạm</strong> ở phía dưới để vượt qua!
                </>
              )}
            </p>

            <div className="mt-6 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.retryMap()}
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#9E261E] px-4 text-sm font-semibold text-[#FFFDF8] transition hover:bg-[#821E17]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Thử lại Map {snapshot.level}</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.newMap()}
                className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-black/12 bg-white px-4 text-sm font-semibold text-[#24322A] transition hover:bg-[#F5F2EA]"
              >
                Đổi map
              </button>
            </div>
            <button
              type="button"
              onClick={handleReturnHome}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#56635B] transition hover:text-[#24322A]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Quay về Trang chủ</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
