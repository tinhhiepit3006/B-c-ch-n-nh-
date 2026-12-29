import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { OUTFIT_PALETTES, type HairStyle, type TimeOfDay } from '../game/types';
import {
  STARTER_ITEMS_BAG,
  createFreshQuestState,
  normalizeDailyQuestState,
  type AccountItemsBag,
  type DailyQuestState,
} from './dailyQuests';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface CloudUserProgress {
  ownerId: string;
  displayName: string;
  savedLevel: number;
  bestLevel: number;
  totalStars: number;
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
  soundEnabled: boolean;
  bonusShoes: number;
  bonusDad: number;
  bonusRewind: number;
  bonusDisguise: number;
  bonusMeat: number;
  starterPackGranted: boolean;
  loginStreakDay: number;
  lastClaimDate: string;
  questDate: string;
  questNormalWins: number;
  questQuickWins: number;
  questAnyWins: number;
  questThreeStarWins: number;
  questClaimedMask: string;
}

export interface CloudPrefsInput {
  savedLevel: number;
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
  soundEnabled: boolean;
}

const VALID_PALETTES = new Set(OUTFIT_PALETTES.map((p) => p.id));

function sanitizeDisplayName(name: string | null | undefined): string {
  const trimmed = (name ?? '').trim();
  if (!trimmed) return 'Bé nhỏ';
  return trimmed.slice(0, 60);
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.floor(value)));
}

function sanitizePalette(id: string): string {
  return VALID_PALETTES.has(id) ? id : OUTFIT_PALETTES[0].id;
}

function sanitizeHair(style: HairStyle): HairStyle {
  return style === 'bob' ? 'bob' : 'pigtails';
}

function sanitizeTime(tod: TimeOfDay): TimeOfDay {
  return tod === 'sunset' ? 'sunset' : 'day';
}

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

function sanitizeDateString(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(raw) ? raw : '';
}

export async function loadOrCreateUserProgress(
  user: User,
  localPrefs: CloudPrefsInput
): Promise<{ progress: CloudUserProgress; mapStars: Record<number, number> }> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  let progress: CloudUserProgress;
  if (!snap.exists()) {
    const initialLevel = clampInt(localPrefs.savedLevel, 1, 999);
    const freshQuest = createFreshQuestState();
    progress = {
      ownerId: user.uid,
      displayName: sanitizeDisplayName(user.displayName),
      savedLevel: initialLevel,
      bestLevel: initialLevel,
      totalStars: 0,
      paletteId: sanitizePalette(localPrefs.paletteId),
      hairStyle: sanitizeHair(localPrefs.hairStyle),
      timeOfDay: sanitizeTime(localPrefs.timeOfDay),
      soundEnabled: Boolean(localPrefs.soundEnabled),
      bonusShoes: STARTER_ITEMS_BAG.shoes,
      bonusDad: STARTER_ITEMS_BAG.dad,
      bonusRewind: STARTER_ITEMS_BAG.rewind,
      bonusDisguise: STARTER_ITEMS_BAG.disguise,
      bonusMeat: STARTER_ITEMS_BAG.meat,
      starterPackGranted: true,
      loginStreakDay: 0,
      lastClaimDate: '',
      questDate: freshQuest.questDate,
      questNormalWins: 0,
      questQuickWins: 0,
      questAnyWins: 0,
      questThreeStarWins: 0,
      questClaimedMask: '0000',
    };
    try {
      await setDoc(userRef, {
        ...progress,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
    return { progress, mapStars: {} };
  }

  const data = snap.data() as Partial<CloudUserProgress>;
  const needsStarterMigration =
    data.starterPackGranted !== true ||
    typeof data.bonusDisguise !== 'number' ||
    typeof data.bonusMeat !== 'number' ||
    typeof data.questDate !== 'string' ||
    typeof data.questClaimedMask !== 'string';

  const grantStarter = data.starterPackGranted !== true;
  const rawQuest = normalizeDailyQuestState({
    questDate: sanitizeDateString(data.questDate),
    normalWins: typeof data.questNormalWins === 'number' ? data.questNormalWins : 0,
    quickWins: typeof data.questQuickWins === 'number' ? data.questQuickWins : 0,
    anyWins: typeof data.questAnyWins === 'number' ? data.questAnyWins : 0,
    threeStarWins: typeof data.questThreeStarWins === 'number' ? data.questThreeStarWins : 0,
    claimedMask: typeof data.questClaimedMask === 'string' ? data.questClaimedMask : '0000',
  });

  const existingShoes = clampInt(data.bonusShoes ?? 0, 0, 999);
  const existingDad = clampInt(data.bonusDad ?? 0, 0, 999);
  const existingRewind = clampInt(data.bonusRewind ?? 0, 0, 999);
  const existingDisguise = clampInt(data.bonusDisguise ?? 0, 0, 999);
  const existingMeat = clampInt(data.bonusMeat ?? 0, 0, 999);

  progress = {
    ownerId: user.uid,
    displayName: sanitizeDisplayName(data.displayName ?? user.displayName),
    savedLevel: clampInt(data.savedLevel ?? 1, 1, 999),
    bestLevel: clampInt(data.bestLevel ?? data.savedLevel ?? 1, 1, 999),
    totalStars: clampInt(data.totalStars ?? 0, 0, 9999),
    paletteId: sanitizePalette(data.paletteId ?? localPrefs.paletteId),
    hairStyle: sanitizeHair((data.hairStyle as HairStyle) ?? localPrefs.hairStyle),
    timeOfDay: sanitizeTime((data.timeOfDay as TimeOfDay) ?? localPrefs.timeOfDay),
    soundEnabled:
      typeof data.soundEnabled === 'boolean' ? data.soundEnabled : Boolean(localPrefs.soundEnabled),
    bonusShoes: grantStarter ? Math.max(existingShoes, STARTER_ITEMS_BAG.shoes) : existingShoes,
    bonusDad: grantStarter ? Math.max(existingDad, STARTER_ITEMS_BAG.dad) : existingDad,
    bonusRewind: grantStarter ? Math.max(existingRewind, STARTER_ITEMS_BAG.rewind) : existingRewind,
    bonusDisguise: grantStarter ? Math.max(existingDisguise, STARTER_ITEMS_BAG.disguise) : existingDisguise,
    bonusMeat: grantStarter ? Math.max(existingMeat, STARTER_ITEMS_BAG.meat) : existingMeat,
    starterPackGranted: true,
    loginStreakDay: clampInt(data.loginStreakDay ?? 0, 0, 7),
    lastClaimDate: sanitizeDateString(data.lastClaimDate),
    questDate: rawQuest.questDate,
    questNormalWins: rawQuest.normalWins,
    questQuickWins: rawQuest.quickWins,
    questAnyWins: rawQuest.anyWins,
    questThreeStarWins: rawQuest.threeStarWins,
    questClaimedMask: rawQuest.claimedMask,
  };

  if (needsStarterMigration) {
    try {
      await updateDoc(userRef, {
        bonusShoes: progress.bonusShoes,
        bonusDad: progress.bonusDad,
        bonusRewind: progress.bonusRewind,
        bonusDisguise: progress.bonusDisguise,
        bonusMeat: progress.bonusMeat,
        starterPackGranted: true,
        loginStreakDay: progress.loginStreakDay,
        lastClaimDate: progress.lastClaimDate,
        questDate: progress.questDate,
        questNormalWins: progress.questNormalWins,
        questQuickWins: progress.questQuickWins,
        questAnyWins: progress.questAnyWins,
        questThreeStarWins: progress.questThreeStarWins,
        questClaimedMask: progress.questClaimedMask,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  const mapPath = `users/${user.uid}/mapProgress`;
  const mapStars: Record<number, number> = {};
  try {
    const q = query(
      collection(db, 'users', user.uid, 'mapProgress'),
      where('ownerId', '==', user.uid),
      limit(500)
    );
    const listSnap = await getDocs(q);
    for (const d of listSnap.docs) {
      const m = d.data() as { level?: number; bestStars?: number };
      if (typeof m.level === 'number' && typeof m.bestStars === 'number') {
        mapStars[m.level] = clampInt(m.bestStars, 1, 3);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, mapPath);
  }

  return { progress, mapStars };
}

export async function saveCloudPreferences(
  user: User,
  prefs: Pick<CloudPrefsInput, 'paletteId' | 'hairStyle' | 'timeOfDay' | 'soundEnabled'>
): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    await updateDoc(userRef, {
      displayName: sanitizeDisplayName(user.displayName),
      paletteId: sanitizePalette(prefs.paletteId),
      hairStyle: sanitizeHair(prefs.hairStyle),
      timeOfDay: sanitizeTime(prefs.timeOfDay),
      soundEnabled: Boolean(prefs.soundEnabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function saveCloudLevel(
  user: User,
  prefs: CloudPrefsInput,
  bestLevel: number,
  totalStars: number
): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const savedLevel = clampInt(prefs.savedLevel, 1, 999);
  const clampedBest = clampInt(Math.max(bestLevel, savedLevel), 1, 999);
  try {
    await updateDoc(userRef, {
      displayName: sanitizeDisplayName(user.displayName),
      savedLevel,
      bestLevel: clampedBest,
      totalStars: clampInt(totalStars, 0, 9999),
      paletteId: sanitizePalette(prefs.paletteId),
      hairStyle: sanitizeHair(prefs.hairStyle),
      timeOfDay: sanitizeTime(prefs.timeOfDay),
      soundEnabled: Boolean(prefs.soundEnabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function recordCloudMapVictory(
  user: User,
  level: number,
  stars: number,
  remainingSteps: number,
  currentPrefs: CloudPrefsInput,
  currentBestLevel: number,
  currentTotalStars: number,
  prevMapBestStars: number
): Promise<{ bestLevel: number; totalStars: number; mapBestStars: number }> {
  const safeLevel = clampInt(level, 1, 999);
  const safeStars = clampInt(stars, 1, 3);
  const safeRemaining = clampInt(remainingSteps, 0, 99);
  const mapId = `map_${safeLevel}`;
  const mapRef = doc(db, 'users', user.uid, 'mapProgress', mapId);
  const userRef = doc(db, 'users', user.uid);

  let existingBestRemaining = 0;
  let mapExists = false;
  try {
    const existingSnap = await getDoc(mapRef);
    if (existingSnap.exists()) {
      mapExists = true;
      const d = existingSnap.data() as { bestRemaining?: number };
      existingBestRemaining = clampInt(d.bestRemaining ?? 0, 0, 99);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${user.uid}/mapProgress/${mapId}`);
  }

  const nextMapBestStars = Math.max(prevMapBestStars, safeStars);
  const nextBestRemaining = Math.max(existingBestRemaining, safeRemaining);
  const nextTotalStars = clampInt(
    currentTotalStars + Math.max(0, nextMapBestStars - prevMapBestStars),
    0,
    9999
  );
  const nextBestLevel = clampInt(Math.max(currentBestLevel, safeLevel + 1), 1, 999);

  const batch = writeBatch(db);
  if (mapExists) {
    batch.update(mapRef, {
      bestStars: nextMapBestStars,
      bestRemaining: nextBestRemaining,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(mapRef, {
      ownerId: user.uid,
      level: safeLevel,
      bestStars: nextMapBestStars,
      bestRemaining: nextBestRemaining,
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(userRef, {
    displayName: sanitizeDisplayName(user.displayName),
    savedLevel: clampInt(currentPrefs.savedLevel, 1, 999),
    bestLevel: nextBestLevel,
    totalStars: nextTotalStars,
    paletteId: sanitizePalette(currentPrefs.paletteId),
    hairStyle: sanitizeHair(currentPrefs.hairStyle),
    timeOfDay: sanitizeTime(currentPrefs.timeOfDay),
    soundEnabled: Boolean(currentPrefs.soundEnabled),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/mapProgress/${mapId}`);
  }

  return {
    bestLevel: nextBestLevel,
    totalStars: nextTotalStars,
    mapBestStars: nextMapBestStars,
  };
}

export async function claimCloudDailyReward(
  user: User,
  nextBag: AccountItemsBag,
  nextStreakDay: number,
  claimDate: string
): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    await updateDoc(userRef, {
      bonusShoes: clampInt(nextBag.shoes, 0, 999),
      bonusDad: clampInt(nextBag.dad, 0, 999),
      bonusRewind: clampInt(nextBag.rewind, 0, 999),
      bonusDisguise: clampInt(nextBag.disguise, 0, 999),
      bonusMeat: clampInt(nextBag.meat, 0, 999),
      loginStreakDay: clampInt(nextStreakDay, 0, 7),
      lastClaimDate: sanitizeDateString(claimDate),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function consumeCloudBonusItem(
  user: User,
  nextBag: AccountItemsBag
): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    await updateDoc(userRef, {
      bonusShoes: clampInt(nextBag.shoes, 0, 999),
      bonusDad: clampInt(nextBag.dad, 0, 999),
      bonusRewind: clampInt(nextBag.rewind, 0, 999),
      bonusDisguise: clampInt(nextBag.disguise, 0, 999),
      bonusMeat: clampInt(nextBag.meat, 0, 999),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function saveCloudDailyQuestProgress(
  user: User,
  questState: DailyQuestState
): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const safe = normalizeDailyQuestState(questState);
  try {
    await updateDoc(userRef, {
      questDate: safe.questDate,
      questNormalWins: clampInt(safe.normalWins, 0, 999),
      questQuickWins: clampInt(safe.quickWins, 0, 999),
      questAnyWins: clampInt(safe.anyWins, 0, 999),
      questThreeStarWins: clampInt(safe.threeStarWins, 0, 999),
      questClaimedMask: safe.claimedMask,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function claimCloudDailyQuestReward(
  user: User,
  nextBag: AccountItemsBag,
  nextQuestState: DailyQuestState
): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const safe = normalizeDailyQuestState(nextQuestState);
  try {
    await updateDoc(userRef, {
      bonusShoes: clampInt(nextBag.shoes, 0, 999),
      bonusDad: clampInt(nextBag.dad, 0, 999),
      bonusRewind: clampInt(nextBag.rewind, 0, 999),
      bonusDisguise: clampInt(nextBag.disguise, 0, 999),
      bonusMeat: clampInt(nextBag.meat, 0, 999),
      questDate: safe.questDate,
      questNormalWins: clampInt(safe.normalWins, 0, 999),
      questQuickWins: clampInt(safe.quickWins, 0, 999),
      questAnyWins: clampInt(safe.anyWins, 0, 999),
      questThreeStarWins: clampInt(safe.threeStarWins, 0, 999),
      questClaimedMask: safe.claimedMask,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}
