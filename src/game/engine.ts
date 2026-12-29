import { SoundEffects } from './audio';
import {
  computeIsoMetrics,
  drawIsoWorld,
  gridToScreen,
  screenToGrid,
  type IsoMetrics,
} from './drawIsoMap';
import {
  cloneMapData,
  computeStars,
  findGridPath,
  generateTileMap,
  getTileStepCost,
  isWalkable,
} from './mapGen';
import {
  OUTFIT_PALETTES,
  type CharacterPhysics,
  type DadState,
  type DustParticle,
  type FloatingText,
  type GameMode,
  type GamePhase,
  type GameSnapshot,
  type GridPoint,
  type HairStyle,
  type HunterWolfData,
  type ItemsInventory,
  type LossReason,
  type MeatBaitState,
  type PatrolWolfData,
  type QuickItemsInventory,
  type TileMapData,
  type TimeOfDay,
  type UiTheme,
  type WinReason,
  type WolfState,
} from './types';

import {
  EMPTY_ITEMS_BAG,
  type AccountItemsBag,
} from '../lib/dailyQuests';

const STEP_DURATION = 0.25;
const DAD_STEP_DURATION = 0.2;
const WOLF_STEP_DURATION = 0.22;

export interface EngineOptions {
  mode?: GameMode;
  initialLevel?: number;
  maxLevel?: number;
  itemsLocked?: boolean;
  paletteId?: string;
  hairStyle?: HairStyle;
  timeOfDay?: TimeOfDay;
  uiTheme?: UiTheme;
  soundEnabled?: boolean;
  bonusItems?: AccountItemsBag;
  onConsumeBonusItem?: (item: keyof AccountItemsBag, remainingBonus: AccountItemsBag) => void;
  onHunterProgress?: (progress: number, paused: boolean) => void;
}

export class HomeQuestEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound = new SoundEffects();
  private onSnapshot: (snapshot: GameSnapshot) => void;
  private onConsumeBonusItem?: (item: keyof AccountItemsBag, remainingBonus: AccountItemsBag) => void;
  private onHunterProgress?: (progress: number, paused: boolean) => void;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsedTime = 0;
  private width = 1280;
  private height = 720;
  private metrics: IsoMetrics;

  private mode: GameMode = 'normal';
  private maxLevel = 999;
  private itemsLocked = true;
  private baseMap: TileMapData;
  private map: TileMapData;
  private level = 1;
  private phase: GamePhase = 'playing';
  private winReason: WinReason = null;
  private lossReason: LossReason = null;
  private stepsRemaining = 5;
  private stepsTaken = 0;
  private starsEarned = 0;
  private keyCollected = false;
  private giftsCollected = 0;
  private patrolWolves: PatrolWolfData[] = [];

  // Quick Mode ("Sói bao vây") state
  private hunterWolves: HunterWolfData[] = [];
  private hunterTickTimer = 0;
  private disguisePos: GridPoint | null = null;
  private meatBait: MeatBaitState = {
    active: false,
    gx: 0,
    gy: 0,
    fromGX: 0,
    fromGY: 0,
    throwProgress: 1,
  };
  private hunterPaused = false;
  private hunterConfused = false;
  private lastProgressBucket = -1;

  // Strictly consumable account bag (no free refill per map!)
  private bag: AccountItemsBag = { ...EMPTY_ITEMS_BAG };
  private lastVisitedSafePoint: GridPoint | null = null;

  private char: CharacterPhysics;
  private dad: DadState = {
    active: false,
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

  private wolf: WolfState = {
    active: false,
    progress: 0,
    fromGX: 0,
    fromGY: 0,
    targetGX: 0,
    targetGY: 0,
    facing: 1,
    screenShake: 0,
  };

  private stepActive = false;
  private stepFrom: GridPoint = { gx: 0, gy: 0 };
  private stepTo: GridPoint = { gx: 0, gy: 0 };
  private stepTimer = 0;
  private queuedPath: GridPoint[] = [];

  private hoveredTile: GridPoint | null = null;
  private previewPath: Array<{ gx: number; gy: number; safe: boolean }> = [];
  private previewCost: number | null = null;
  private previewEndSteps: number | null = null;
  private particles: DustParticle[] = [];
  private floatingTexts: FloatingText[] = [];
  private smokeTimer = 0;

  private paletteId = OUTFIT_PALETTES[0].id;
  private hairStyle: HairStyle = 'pigtails';
  private timeOfDay: TimeOfDay = 'day';
  private uiTheme: UiTheme = 'xianxia';
  private heldKey: string | null = null;

  private lastSnapshotKey = '';

  constructor(
    canvas: HTMLCanvasElement,
    onSnapshot: (snapshot: GameSnapshot) => void,
    options?: EngineOptions
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D rendering context');
    }
    this.ctx = context;
    this.onSnapshot = onSnapshot;
    this.onHunterProgress = options?.onHunterProgress;

    if (options?.mode === 'quick' || options?.mode === 'normal') {
      this.mode = options.mode;
    }
    if (typeof options?.maxLevel === 'number' && options.maxLevel >= 1) {
      this.maxLevel = Math.floor(options.maxLevel);
    }
    if (typeof options?.itemsLocked === 'boolean') {
      this.itemsLocked = options.itemsLocked;
    }
    if (options?.initialLevel && options.initialLevel >= 1) {
      this.level = Math.min(this.maxLevel, Math.floor(options.initialLevel));
    }
    if (options?.paletteId && OUTFIT_PALETTES.some((p) => p.id === options.paletteId)) {
      this.paletteId = options.paletteId;
    }
    if (options?.hairStyle) {
      this.hairStyle = options.hairStyle;
    }
    if (options?.timeOfDay) {
      this.timeOfDay = options.timeOfDay;
    }
    if (options?.uiTheme === 'cute' || options?.uiTheme === 'xianxia') {
      this.uiTheme = options.uiTheme;
    }
    if (typeof options?.soundEnabled === 'boolean') {
      this.sound.setEnabled(options.soundEnabled);
    }
    if (options?.bonusItems && !this.itemsLocked) {
      this.bag = {
        shoes: Math.max(0, Math.floor(options.bonusItems.shoes)),
        dad: Math.max(0, Math.floor(options.bonusItems.dad)),
        rewind: Math.max(0, Math.floor(options.bonusItems.rewind)),
        disguise: Math.max(0, Math.floor(options.bonusItems.disguise)),
        meat: Math.max(0, Math.floor(options.bonusItems.meat)),
      };
    } else {
      this.bag = { ...EMPTY_ITEMS_BAG };
    }
    this.onConsumeBonusItem = options?.onConsumeBonusItem;

    this.baseMap = generateTileMap(this.level);
    this.map = cloneMapData(this.baseMap);
    this.metrics = computeIsoMetrics(this.width, this.height, this.map.size);
    this.stepsRemaining = this.map.initialSteps;
    this.patrolWolves = this.map.patrolWolves.map((w) => ({ ...w, path: w.path.map((p) => ({ ...p })) }));
    this.char = this.createCharacterAtSpawn();
    if (this.mode === 'quick') {
      this.spawnHunterWolves();
    }
    this.revealFog(this.map.spawn.gx, this.map.spawn.gy);

    this.handleResize();
    this.bindEvents();
    this.emitSnapshot(true);
  }

  private createCharacterAtSpawn(): CharacterPhysics {
    const s = this.map.spawn;
    const homeDir = this.map.home.gx - s.gx - (this.map.home.gy - s.gy);
    return {
      gx: s.gx,
      gy: s.gy,
      facing: homeDir >= 0 ? 1 : -1,
      moving: false,
      animState: 'idle',
      phase: 0,
      blinkTimer: 2.5,
      blinkDuration: 0,
      stepSoundCooldown: 0,
      pigtailAngle: 0,
      pigtailVel: 0,
      hopZ: 0,
      scared: false,
    };
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      if (document.hidden) {
        this.lastTime = now;
        this.rafId = requestAnimationFrame(tick);
        return;
      }
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      this.update(dt);
      this.render();
      if (this.onHunterProgress && this.mode === 'quick') {
        const interval = this.getHunterInterval();
        const prog =
          this.hunterWolves.length > 0 && !this.hunterPaused && this.phase === 'playing'
            ? Math.min(1, Math.max(0, this.hunterTickTimer / interval))
            : 0;
        this.onHunterProgress(prog, this.hunterPaused);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  // Public UI actions
  public retryMap(): void {
    this.sound.unlock();
    this.map = cloneMapData(this.baseMap);
    this.resetRunState();
    this.emitSnapshot(true);
  }

  public newMap(): void {
    this.sound.unlock();
    this.baseMap = generateTileMap(this.level);
    this.map = cloneMapData(this.baseMap);
    this.metrics = computeIsoMetrics(this.width, this.height, this.map.size);
    this.resetRunState();
    this.emitSnapshot(true);
  }

  public nextLevel(): void {
    this.sound.unlock();
    if (this.level >= this.maxLevel) {
      this.sound.playBlocked();
      return;
    }
    this.level++;
    this.newMap();
  }

  private resetRunState(): void {
    this.phase = 'playing';
    this.winReason = null;
    this.lossReason = null;
    this.stepsRemaining = this.map.initialSteps;
    this.stepsTaken = 0;
    this.starsEarned = 0;
    this.keyCollected = false;
    this.giftsCollected = 0;
    this.patrolWolves = this.map.patrolWolves.map((w) => ({
      ...w,
      path: w.path.map((p) => ({ ...p })),
    }));
    // Consumable account items are intentionally NOT refilled on retry / next map
    this.disguisePos = null;
    this.meatBait = { active: false, gx: 0, gy: 0, fromGX: 0, fromGY: 0, throwProgress: 1 };
    this.hunterTickTimer = 0;
    this.hunterPaused = false;
    this.hunterConfused = false;
    this.lastProgressBucket = -1;
    this.lastVisitedSafePoint = null;
    this.stepActive = false;
    this.queuedPath = [];
    this.heldKey = null;
    this.previewPath = [];
    this.previewCost = null;
    this.previewEndSteps = null;
    this.particles = [];
    this.floatingTexts = [];
    this.dad = {
      active: false,
      walking: false,
      gx: this.map.home.gx,
      gy: this.map.home.gy,
      targetGX: this.map.home.gx,
      targetGY: this.map.home.gy,
      path: [],
      stepFrom: { ...this.map.home },
      stepTo: { ...this.map.home },
      stepTimer: 0,
      facing: 1,
      phase: 0,
    };
    this.wolf = {
      active: false,
      progress: 0,
      fromGX: 0,
      fromGY: 0,
      targetGX: 0,
      targetGY: 0,
      facing: 1,
      screenShake: 0,
    };
    this.char = this.createCharacterAtSpawn();
    if (this.mode === 'quick') {
      this.spawnHunterWolves();
    } else {
      this.hunterWolves = [];
    }
    this.revealFog(this.map.spawn.gx, this.map.spawn.gy);
  }

  private getHunterInterval(): number {
    return Math.max(1.85, 2.5 - Math.min(0.65, (this.level - 1) * 0.08));
  }

  private isDisguisedAt(gx: number, gy: number): boolean {
    return !!(this.disguisePos && this.disguisePos.gx === gx && this.disguisePos.gy === gy);
  }

  private isInsideDadSafeZone(gx: number, gy: number): boolean {
    if (this.mode !== 'quick' || !this.dad.active) return false;
    return Math.abs(gx - Math.round(this.dad.targetGX)) + Math.abs(gy - Math.round(this.dad.targetGY)) <= 2;
  }

  private spawnHunterWolves(): void {
    const count = Math.random() < 0.5 ? 2 : 3;
    const spawn = this.map.spawn;
    const home = this.map.home;
    const chosen: GridPoint[] = [];

    const collectPool = (minDist: number): GridPoint[] => {
      const pool: GridPoint[] = [];
      for (let gy = 0; gy < this.map.size; gy++) {
        for (let gx = 0; gx < this.map.size; gx++) {
          if (gx === spawn.gx && gy === spawn.gy) continue;
          if (gx === home.gx && gy === home.gy) continue;
          const tile = this.map.tiles[gy][gx];
          if (!isWalkable(tile) || tile.safePoint) continue;
          const dist = Math.abs(gx - spawn.gx) + Math.abs(gy - spawn.gy);
          if (dist < minDist) continue;
          pool.push({ gx, gy });
        }
      }
      return pool;
    };

    let pool = collectPool(5);
    if (pool.length < count) pool = collectPool(4);
    if (pool.length < count) pool = collectPool(3);

    for (let i = 0; i < count && pool.length > 0; i++) {
      // Prefer spreading wolves out to surround the girl from different angles
      const spreadPool = pool.filter((pt) =>
        chosen.every((c) => Math.abs(c.gx - pt.gx) + Math.abs(c.gy - pt.gy) >= 3)
      );
      const pickFrom = spreadPool.length > 0 ? spreadPool : pool;
      const pick = pickFrom[Math.floor(Math.random() * pickFrom.length)];
      chosen.push(pick);
      pool = pool.filter((pt) => !(pt.gx === pick.gx && pt.gy === pick.gy));
    }

    this.hunterWolves = chosen.map((pt, idx) => {
      const sdx = spawn.gx - pt.gx - (spawn.gy - pt.gy);
      return {
        id: idx + 1,
        gx: pt.gx,
        gy: pt.gy,
        fromGX: pt.gx,
        fromGY: pt.gy,
        toGX: pt.gx,
        toGY: pt.gy,
        moveTimer: WOLF_STEP_DURATION,
        facing: sdx >= 0 ? 1 : -1,
        confused: false,
        paused: false,
      };
    });
    this.hunterTickTimer = 0;
  }

  private pushWolvesOutOfDadZone(): void {
    if (this.mode !== 'quick' || !this.dad.active) return;
    const dadX = Math.round(this.dad.targetGX);
    const dadY = Math.round(this.dad.targetGY);
    let pushedAny = false;

    for (const hw of this.hunterWolves) {
      const curDist = Math.abs(hw.toGX - dadX) + Math.abs(hw.toGY - dadY);
      if (curDist > 2) continue;

      let best: { gx: number; gy: number; dist: number } | null = null;
      for (let gy = 0; gy < this.map.size; gy++) {
        for (let gx = 0; gx < this.map.size; gx++) {
          if (!isWalkable(this.map.tiles[gy][gx])) continue;
          const dDad = Math.abs(gx - dadX) + Math.abs(gy - dadY);
          if (dDad <= 2) continue;
          if (gx === Math.round(this.char.gx) && gy === Math.round(this.char.gy)) continue;
          const dWolf = Math.abs(gx - hw.toGX) + Math.abs(gy - hw.toGY);
          if (!best || dWolf < best.dist) {
            best = { gx, gy, dist: dWolf };
          }
        }
      }

      if (best) {
        hw.fromGX = hw.toGX;
        hw.fromGY = hw.toGY;
        hw.toGX = best.gx;
        hw.toGY = best.gy;
        hw.moveTimer = 0;
        pushedAny = true;
      }
    }

    if (pushedAny) {
      this.floatingTexts.push({
        gx: dadX,
        gy: dadY,
        z: 92,
        text: 'Sói tránh xa ba!',
        color: '#9E670B',
        life: 0,
        maxLife: 1.25,
      });
    }
  }

  private revealFog(cx: number, cy: number): void {
    if (!this.map.fogEnabled) return;
    for (let y = 0; y < this.map.size; y++) {
      for (let x = 0; x < this.map.size; x++) {
        if (Math.hypot(x - cx, y - cy) <= 2.75) {
          this.map.tiles[y][x].explored = true;
        }
      }
    }
  }

  // --- 5 CONSUMABLE ITEMS (Require login; never refill between maps) ---

  private consumeItem(kind: keyof AccountItemsBag): boolean {
    if (this.itemsLocked) {
      this.sound.playBlocked();
      return false;
    }
    if (this.bag[kind] > 0) {
      this.bag[kind] -= 1;
      this.onConsumeBonusItem?.(kind, { ...this.bag });
      return true;
    }
    this.sound.playBlocked();
    return false;
  }

  /** Item 1: Đôi giày (+2 bước ngay lập tức) */
  public useShoesItem(): void {
    this.sound.unlock();
    if (this.phase !== 'playing' || !this.consumeItem('shoes')) return;

    this.stepsRemaining += 2;
    this.sound.playShoesBoost();

    this.floatingTexts.push({
      gx: this.char.gx,
      gy: this.char.gy,
      z: 64,
      text: '+2 bước!',
      color: '#2F6F4E',
      life: 0,
      maxLife: 1.15,
    });

    for (let i = 0; i < 8; i++) {
      this.particles.push({
        gx: this.char.gx + (Math.random() - 0.5) * 0.35,
        gy: this.char.gy + (Math.random() - 0.5) * 0.35,
        z: 8 + Math.random() * 14,
        vx: (Math.random() - 0.5) * 1.1,
        vy: (Math.random() - 0.5) * 1.1,
        vz: 32 + Math.random() * 22,
        size: 4.5 + Math.random() * 2.5,
        life: 0,
        maxLife: 0.55,
        color: i % 2 === 0 ? '#79D99B' : '#FFF4C4',
        kind: 'sparkle',
      });
    }

    this.recomputePreview();
    this.emitSnapshot(true);
  }

  /** Item 2: Ba đến đón (Ba từ nhà bước ra một ô ngẫu nhiên gần nhà để đón bé) */
  public useDadItem(): void {
    this.sound.unlock();
    if (this.phase !== 'playing' || this.itemsLocked || this.bag.dad <= 0 || this.dad.active) {
      if (this.itemsLocked) this.sound.playBlocked();
      return;
    }

    const home = this.map.home;
    const girlPos = { gx: Math.round(this.char.gx), gy: Math.round(this.char.gy) };
    const girlDistToHome = findGridPath(this.map.tiles, girlPos, home).length || 99;

    // Collect reachable walkable tiles near Home (distance 2–4 tiles from Home), preferring closer to girl
    const candidates: Array<{ pt: GridPoint; homeDist: number; girlDist: number }> = [];
    for (let gy = 0; gy < this.map.size; gy++) {
      for (let gx = 0; gx < this.map.size; gx++) {
        if (gx === home.gx && gy === home.gy) continue;
        if (gx === girlPos.gx && gy === girlPos.gy) continue;
        if (!isWalkable(this.map.tiles[gy][gx])) continue;

        const homePath = findGridPath(this.map.tiles, home, { gx, gy });
        if (homePath.length === 0 || homePath.length > 4) continue;
        if (homePath.length < 2) continue;

        const gPath = findGridPath(this.map.tiles, girlPos, { gx, gy });
        if (gPath.length === 0) continue;

        candidates.push({
          pt: { gx, gy },
          homeDist: homePath.length,
          girlDist: gPath.length,
        });
      }
    }

    // Prefer tiles strictly closer to the girl than Home is!
    let pool = candidates.filter((c) => c.girlDist < girlDistToHome);
    if (pool.length === 0) pool = candidates;
    if (pool.length === 0) {
      // Fallback: nearest adjacent walkable tile to Home
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = home.gx + dx;
        const ny = home.gy + dy;
        if (nx >= 0 && ny >= 0 && nx < this.map.size && ny < this.map.size && isWalkable(this.map.tiles[ny][nx])) {
          pool.push({ pt: { gx: nx, gy: ny }, homeDist: 1, girlDist: 1 });
        }
      }
    }
    if (pool.length === 0) return;

    const chosen = pool[Math.floor(Math.random() * pool.length)].pt;
    const dadPath = findGridPath(this.map.tiles, home, chosen);

    this.consumeItem('dad');
    this.dad = {
      active: true,
      walking: dadPath.length > 0,
      gx: home.gx,
      gy: home.gy,
      targetGX: chosen.gx,
      targetGY: chosen.gy,
      path: dadPath,
      stepFrom: { ...home },
      stepTo: dadPath[0] ?? { ...chosen },
      stepTimer: 0,
      facing: chosen.gx - home.gx - (chosen.gy - home.gy) >= 0 ? 1 : -1,
      phase: 0,
    };

    this.sound.playDadCall();
    this.floatingTexts.push({
      gx: home.gx,
      gy: home.gy,
      z: 76,
      text: this.mode === 'quick' ? 'Ba ra bảo vệ con!' : 'Ba ra đón con!',
      color: '#2E6244',
      life: 0,
      maxLife: 1.5,
    });

    if (this.mode === 'quick') {
      this.pushWolvesOutOfDadZone();
    }

    this.recomputePreview();
    this.emitSnapshot(true);
  }

  private findRewindTarget(): GridPoint | null {
    const cur = { gx: Math.round(this.char.gx), gy: Math.round(this.char.gy) };
    // Prefer nearest safe point (either uncollected or visited), excluding current exact tile
    let best: { pt: GridPoint; dist: number } | null = null;

    for (const sp of this.map.safePoints) {
      if (sp.gx === cur.gx && sp.gy === cur.gy) continue;
      const p = findGridPath(this.map.tiles, cur, { gx: sp.gx, gy: sp.gy });
      const dist = p.length > 0 ? p.length : Math.abs(sp.gx - cur.gx) + Math.abs(sp.gy - cur.gy) + 20;
      if (!best || dist < best.dist) {
        best = { pt: { gx: sp.gx, gy: sp.gy }, dist };
      }
    }

    if (best) return best.pt;
    if (this.lastVisitedSafePoint && (this.lastVisitedSafePoint.gx !== cur.gx || this.lastVisitedSafePoint.gy !== cur.gy)) {
      return { ...this.lastVisitedSafePoint };
    }
    return null;
  }

  /** Item 3: Lùi về safe point gần nhất */
  public useRewindItem(): void {
    this.sound.unlock();
    if (this.phase !== 'playing' || this.itemsLocked || this.bag.rewind <= 0) {
      if (this.itemsLocked) this.sound.playBlocked();
      return;
    }

    const target = this.findRewindTarget();
    if (!target) {
      this.sound.playBlocked();
      return;
    }

    this.consumeItem('rewind');
    this.queuedPath = [];
    this.stepActive = false;
    this.char.moving = false;
    this.char.animState = 'idle';
    this.char.phase = 0;
    this.char.hopZ = 0;

    // Swirl dust at old tile
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        gx: this.char.gx + (Math.random() - 0.5) * 0.3,
        gy: this.char.gy + (Math.random() - 0.5) * 0.3,
        z: 10 + Math.random() * 14,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        vz: 24 + Math.random() * 18,
        size: 4.5,
        life: 0,
        maxLife: 0.5,
        color: '#D4E8FF',
        kind: 'sparkle',
      });
    }

    this.char.gx = target.gx;
    this.char.gy = target.gy;
    this.revealFog(target.gx, target.gy);
    this.sound.playRewind();

    const destTile = this.map.tiles[target.gy][target.gx];
    let bonusMsg = 'Đã về trạm!';
    if (destTile.safePoint && !destTile.safePoint.collected) {
      destTile.safePoint.collected = true;
      destTile.safePoint.collectAnim = 1;
      this.lastVisitedSafePoint = { ...target };
      this.stepsRemaining += destTile.safePoint.bonusSteps;
      bonusMsg = `Về trạm (+${destTile.safePoint.bonusSteps} bước!)`;
      this.sound.playSafePoint();
    }

    this.floatingTexts.push({
      gx: target.gx,
      gy: target.gy,
      z: 66,
      text: bonusMsg,
      color: '#2B5B8C',
      life: 0,
      maxLife: 1.35,
    });

    for (let i = 0; i < 10; i++) {
      this.particles.push({
        gx: target.gx + (Math.random() - 0.5) * 0.35,
        gy: target.gy + (Math.random() - 0.5) * 0.35,
        z: 14 + Math.random() * 20,
        vx: (Math.random() - 0.5) * 1.1,
        vy: (Math.random() - 0.5) * 1.1,
        vz: 34 + Math.random() * 20,
        size: 5,
        life: 0,
        maxLife: 0.6,
        color: i % 2 === 0 ? '#FFE278' : '#BCE0FF',
        kind: 'sparkle',
      });
    }

    this.recomputePreview();
    this.emitSnapshot(true);
  }

  /** Quick Mode Item 4: Ngụy trang — tự tạo bụi cây tạm thời và núp vào (di chuyển sẽ biến mất) */
  public useDisguiseItem(): void {
    this.sound.unlock();
    if (this.mode !== 'quick' || this.phase !== 'playing') return;
    if (this.itemsLocked || this.bag.disguise <= 0 || this.stepActive || this.disguisePos) {
      if (this.itemsLocked) this.sound.playBlocked();
      return;
    }

    if (!this.consumeItem('disguise')) return;
    const gx = Math.round(this.char.gx);
    const gy = Math.round(this.char.gy);
    this.queuedPath = [];
    this.disguisePos = { gx, gy };
    this.sound.playDisguise();

    this.floatingTexts.push({
      gx,
      gy,
      z: 66,
      text: 'Đã ngụy trang!',
      color: '#2E7D52',
      life: 0,
      maxLife: 1.2,
    });
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        gx: gx + (Math.random() - 0.5) * 0.45,
        gy: gy + (Math.random() - 0.5) * 0.45,
        z: 10 + Math.random() * 14,
        vx: (Math.random() - 0.5) * 1.1,
        vy: (Math.random() - 0.5) * 1.1,
        vz: 24 + Math.random() * 20,
        size: 4.5 + Math.random() * 2,
        life: 0,
        maxLife: 0.55,
        color: i % 2 === 0 ? '#5BB06E' : '#CBE8B4',
        kind: 'sparkle',
      });
    }

    this.emitSnapshot(true);
  }

  /** Quick Mode Item 5: Miếng thịt heo — dụ tất cả sói về miếng thịt, sói chạm đầu tiên sẽ biến mất cùng miếng thịt */
  public useMeatItem(): void {
    this.sound.unlock();
    if (this.mode !== 'quick' || this.phase !== 'playing') return;
    if (this.itemsLocked || this.bag.meat <= 0 || this.meatBait.active || this.hunterWolves.length === 0) {
      if (this.itemsLocked) this.sound.playBlocked();
      return;
    }

    const girlX = Math.round(this.char.gx);
    const girlY = Math.round(this.char.gy);

    // Find nearest active hunter wolf so we toss the meat slightly toward it (away from Home if possible)
    let nearestWolf = this.hunterWolves[0];
    let bestWolfDist = Infinity;
    for (const hw of this.hunterWolves) {
      const d = Math.abs(hw.toGX - girlX) + Math.abs(hw.toGY - girlY);
      if (d < bestWolfDist) {
        bestWolfDist = d;
        nearestWolf = hw;
      }
    }

    let bestTile: GridPoint = { gx: girlX, gy: girlY };
    let bestScore = -Infinity;
    for (let gy = 0; gy < this.map.size; gy++) {
      for (let gx = 0; gx < this.map.size; gx++) {
        if (gx === girlX && gy === girlY) continue;
        if (gx === this.map.home.gx && gy === this.map.home.gy) continue;
        if (!isWalkable(this.map.tiles[gy][gx])) continue;
        if (this.isInsideDadSafeZone(gx, gy)) continue;

        const dGirl = Math.abs(gx - girlX) + Math.abs(gy - girlY);
        if (dGirl < 1 || dGirl > 3) continue;
        const dWolf = Math.abs(gx - nearestWolf.toGX) + Math.abs(gy - nearestWolf.toGY);
        const dHome = Math.abs(gx - this.map.home.gx) + Math.abs(gy - this.map.home.gy);
        const occupied = this.hunterWolves.some((hw) => hw.toGX === gx && hw.toGY === gy);
        const score = (occupied ? -10 : 0) - dWolf * 2 + dHome * 0.6 + (dGirl === 2 ? 2.5 : dGirl === 3 ? 1.5 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestTile = { gx, gy };
        }
      }
    }

    if (!this.consumeItem('meat')) return;
    this.meatBait = {
      active: true,
      gx: bestTile.gx,
      gy: bestTile.gy,
      fromGX: girlX,
      fromGY: girlY,
      throwProgress: 0,
    };
    this.sound.playMeatThrow();

    this.floatingTexts.push({
      gx: bestTile.gx,
      gy: bestTile.gy,
      z: 66,
      text: 'Miếng thịt heo!',
      color: '#C2453C',
      life: 0,
      maxLife: 1.25,
    });

    this.emitSnapshot(true);
  }

  public setPalette(paletteId: string): void {
    this.paletteId = paletteId;
    this.emitSnapshot(true);
  }

  public setHairStyle(style: HairStyle): void {
    this.hairStyle = style;
    this.emitSnapshot(true);
  }

  public setTimeOfDay(timeOfDay: TimeOfDay): void {
    this.timeOfDay = timeOfDay;
    this.emitSnapshot(true);
  }

  public setUiTheme(uiTheme: UiTheme): void {
    this.uiTheme = uiTheme;
    this.emitSnapshot(true);
  }

  public toggleSound(): void {
    this.sound.setEnabled(!this.sound.isEnabled());
    if (this.sound.isEnabled()) {
      this.sound.playSafePoint();
    }
    this.emitSnapshot(true);
  }

  public stepDirection(dx: number, dy: number): void {
    this.sound.unlock();
    if (this.phase !== 'playing' || this.stepActive) return;

    const cur = { gx: Math.round(this.char.gx), gy: Math.round(this.char.gy) };
    const next = { gx: cur.gx + dx, gy: cur.gy + dy };
    if (next.gx < 0 || next.gy < 0 || next.gx >= this.map.size || next.gy >= this.map.size) {
      this.sound.playBlocked();
      return;
    }
    if (!isWalkable(this.map.tiles[next.gy][next.gx])) {
      this.sound.playBlocked();
      return;
    }
    this.queuedPath = [next];
    this.beginNextStep();
  }

  public handlePointerMove(clientX: number, clientY: number): void {
    const rect = this.canvas.getBoundingClientRect();
    const g = screenToGrid(clientX - rect.left, clientY - rect.top, this.metrics);
    const gx = Math.round(g.gx);
    const gy = Math.round(g.gy);

    if (gx >= 0 && gy >= 0 && gx < this.map.size && gy < this.map.size) {
      if (!this.hoveredTile || this.hoveredTile.gx !== gx || this.hoveredTile.gy !== gy) {
        this.hoveredTile = { gx, gy };
        this.recomputePreview();
        this.emitSnapshot(true);
      }
    } else if (this.hoveredTile !== null) {
      this.hoveredTile = null;
      this.previewPath = [];
      this.previewCost = null;
      this.previewEndSteps = null;
      this.emitSnapshot(true);
    }
  }

  public handlePointerLeave(): void {
    if (this.hoveredTile !== null) {
      this.hoveredTile = null;
      this.previewPath = [];
      this.previewCost = null;
      this.previewEndSteps = null;
      this.emitSnapshot(true);
    }
  }

  public handlePointerDown(clientX: number, clientY: number): void {
    this.sound.unlock();
    if (this.phase !== 'playing') return;

    const rect = this.canvas.getBoundingClientRect();
    const g = screenToGrid(clientX - rect.left, clientY - rect.top, this.metrics);
    const gx = Math.round(g.gx);
    const gy = Math.round(g.gy);

    if (gx < 0 || gy < 0 || gx >= this.map.size || gy >= this.map.size) return;
    if (!isWalkable(this.map.tiles[gy][gx])) {
      this.sound.playBlocked();
      return;
    }

    const start = this.stepActive
      ? { gx: this.stepTo.gx, gy: this.stepTo.gy }
      : { gx: Math.round(this.char.gx), gy: Math.round(this.char.gy) };

    const path = findGridPath(this.map.tiles, start, { gx, gy });
    if (path.length === 0) return;

    this.queuedPath = path;
    if (!this.stepActive) {
      this.beginNextStep();
    }
  }

  private recomputePreview(): void {
    this.previewPath = [];
    this.previewCost = null;
    this.previewEndSteps = null;

    if (!this.hoveredTile || this.phase !== 'playing') return;
    const targetTile = this.map.tiles[this.hoveredTile.gy][this.hoveredTile.gx];
    if (!isWalkable(targetTile)) return;

    const start = { gx: Math.round(this.char.gx), gy: Math.round(this.char.gy) };
    const path = findGridPath(this.map.tiles, start, this.hoveredTile);
    if (path.length === 0) return;

    let simSteps = this.stepsRemaining;
    const seenSP = new Set<number>();
    let totalCost = 0;
    let failed = false;

    for (const pt of path) {
      const t = this.map.tiles[pt.gy][pt.gx];
      totalCost += getTileStepCost(t);
      if (failed) {
        this.previewPath.push({ gx: pt.gx, gy: pt.gy, safe: false });
        continue;
      }
      simSteps -= getTileStepCost(t);
      const isDadTile =
        this.dad.active && pt.gx === this.dad.targetGX && pt.gy === this.dad.targetGY;
      if (t.safePoint && !t.safePoint.collected && !seenSP.has(t.safePoint.id)) {
        seenSP.add(t.safePoint.id);
        simSteps += t.safePoint.bonusSteps;
      }
      if (simSteps <= 0 && !t.isHome && !isDadTile) {
        failed = true;
        this.previewPath.push({ gx: pt.gx, gy: pt.gy, safe: false });
      } else {
        this.previewPath.push({ gx: pt.gx, gy: pt.gy, safe: true });
      }
    }

    this.previewCost = totalCost;
    this.previewEndSteps = simSteps;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private handleResize = (): void => {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.metrics = computeIsoMetrics(w, h, this.map.size);
  };

  private keyToDelta(key: string): { dx: number; dy: number } | null {
    if (key === 'arrowright' || key === 'd') return { dx: 1, dy: 0 };
    if (key === 'arrowleft' || key === 'a') return { dx: -1, dy: 0 };
    if (key === 'arrowdown' || key === 's') return { dx: 0, dy: 1 };
    if (key === 'arrowup' || key === 'w') return { dx: 0, dy: -1 };
    return null;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.sound.unlock();
    const k = e.key.toLowerCase();
    if (k === 'r') {
      this.retryMap();
      return;
    }
    if (k === '1') {
      this.useShoesItem();
      return;
    }
    if (k === '2') {
      this.useDadItem();
      return;
    }
    if (k === '3') {
      this.useRewindItem();
      return;
    }
    if (k === '4') {
      this.useDisguiseItem();
      return;
    }
    if (k === '5') {
      this.useMeatItem();
      return;
    }
    const delta = this.keyToDelta(k);
    if (!delta) return;
    e.preventDefault();
    this.heldKey = k;
    if (!this.stepActive && this.phase === 'playing') {
      this.stepDirection(delta.dx, delta.dy);
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    const k = e.key.toLowerCase();
    if (this.heldKey === k) this.heldKey = null;
  };

  private beginNextStep(): void {
    if (this.queuedPath.length === 0 || this.phase !== 'playing') return;
    const next = this.queuedPath.shift()!;
    this.stepFrom = { gx: Math.round(this.char.gx), gy: Math.round(this.char.gy) };
    this.stepTo = next;
    this.stepTimer = 0;
    this.stepActive = true;

    if (this.disguisePos && (next.gx !== this.disguisePos.gx || next.gy !== this.disguisePos.gy)) {
      const oldPos = this.disguisePos;
      this.disguisePos = null;
      for (let i = 0; i < 6; i++) {
        this.particles.push({
          gx: oldPos.gx + (Math.random() - 0.5) * 0.4,
          gy: oldPos.gy + (Math.random() - 0.5) * 0.4,
          z: 8 + Math.random() * 10,
          vx: (Math.random() - 0.5) * 1.1,
          vy: (Math.random() - 0.5) * 1.1,
          vz: 20 + Math.random() * 14,
          size: 4,
          life: 0,
          maxLife: 0.45,
          color: '#6BBF7A',
          kind: 'dust',
        });
      }
    }

    const screenDX = next.gx - this.stepFrom.gx - (next.gy - this.stepFrom.gy);
    if (screenDX !== 0) {
      this.char.facing = screenDX > 0 ? 1 : -1;
    }
    this.char.moving = true;
    this.char.animState = 'walk';
    this.sound.playFootstep(this.stepsRemaining <= 2);
    this.emitSnapshot(true);
  }

  private triggerVictory(reason: WinReason, gx: number, gy: number): void {
    this.queuedPath = [];
    this.char.moving = false;
    this.char.animState = 'idle';
    this.char.phase = 0;
    this.char.hopZ = 0;
    this.phase = 'won';
    this.winReason = reason;
    this.starsEarned = computeStars(this.stepsRemaining, this.giftsCollected, this.map.giftsTotal);
    this.sound.playVictory(this.starsEarned);

    this.floatingTexts.push({
      gx,
      gy,
      z: 84,
      text: reason === 'dad' ? `Gặp ba rồi! (${this.starsEarned}★)` : `Về nhà rồi! (${this.starsEarned}★)`,
      color: reason === 'dad' ? '#2E6244' : '#B83D32',
      life: 0,
      maxLife: 1.8,
    });

    for (let i = 0; i < 16; i++) {
      this.particles.push({
        gx: gx + (Math.random() - 0.5) * 0.5,
        gy: gy + (Math.random() - 0.5) * 0.5,
        z: 28 + Math.random() * 26,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        vz: 40 + Math.random() * 34,
        size: 6 + Math.random() * 4,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.45,
        color: i % 2 === 0 ? '#E85D70' : '#FFE06E',
        kind: i % 3 === 0 ? 'heart' : 'sparkle',
      });
    }
    this.emitSnapshot(true);
  }

  private triggerWolfAmbush(reason: LossReason, fromGX?: number, fromGY?: number): void {
    this.queuedPath = [];
    this.char.moving = false;
    this.char.animState = 'idle';
    this.char.phase = 0;
    this.char.hopZ = 0;
    this.char.scared = true;
    this.phase = 'wolf_attack';
    this.lossReason = reason;

    const fromSide = -this.char.facing;
    this.wolf = {
      active: true,
      progress: 0,
      fromGX: fromGX ?? this.char.gx + fromSide * 1.9,
      fromGY: fromGY ?? this.char.gy - fromSide * 1.9,
      targetGX: this.char.gx,
      targetGY: this.char.gy,
      facing: this.char.facing,
      screenShake: 0,
    };
    this.sound.playWolfAttack();

    this.floatingTexts.push({
      gx: this.char.gx,
      gy: this.char.gy,
      z: 68,
      text:
        reason === 'siege'
          ? 'Bị sói bao vây!'
          : reason === 'patrol'
          ? 'Bị sói phát hiện!'
          : 'Hết bước rồi!',
      color: '#B83232',
      life: 0,
      maxLife: 1.3,
    });

    this.emitSnapshot(true);
  }

  private advancePatrolWolves(): void {
    for (const pw of this.patrolWolves) {
      if (pw.path.length < 2) continue;
      pw.fromGX = pw.toGX;
      pw.fromGY = pw.toGY;
      let nextIdx = pw.index + pw.dir;
      if (nextIdx >= pw.path.length || nextIdx < 0) {
        pw.dir = (pw.dir * -1) as 1 | -1;
        nextIdx = pw.index + pw.dir;
      }
      pw.index = nextIdx;
      const target = pw.path[pw.index];
      pw.toGX = target.gx;
      pw.toGY = target.gy;
      pw.moveTimer = 0;

      // Update gaze direction along next patrol step
      let aheadIdx = pw.index + pw.dir;
      if (aheadIdx >= pw.path.length || aheadIdx < 0) {
        aheadIdx = pw.index - pw.dir;
      }
      const ahead = pw.path[aheadIdx] ?? target;
      pw.lookDX = ahead.gx - target.gx;
      pw.lookDY = ahead.gy - target.gy;
      const sdx = pw.lookDX - pw.lookDY;
      if (sdx !== 0) pw.facing = sdx > 0 ? 1 : -1;
    }
  }

  private checkPatrolWolfCaught(girlFrom: GridPoint, girlTo: GridPoint): PatrolWolfData | null {
    if (this.patrolWolves.length === 0) return null;
    const tile = this.map.tiles[girlTo.gy]?.[girlTo.gx];
    const inBush = tile?.terrain === 'bush';
    for (const pw of this.patrolWolves) {
      const sameTile = pw.toGX === girlTo.gx && pw.toGY === girlTo.gy;
      const swapped =
        pw.toGX === girlFrom.gx &&
        pw.toGY === girlFrom.gy &&
        pw.fromGX === girlTo.gx &&
        pw.fromGY === girlTo.gy;
      const inSight =
        pw.toGX + pw.lookDX === girlTo.gx && pw.toGY + pw.lookDY === girlTo.gy;

      if (inBush) {
        if (sameTile || inSight) {
          this.floatingTexts.push({
            gx: girlTo.gx,
            gy: girlTo.gy,
            z: 62,
            text: 'Ẩn thân an toàn!',
            color: '#2E7D52',
            life: 0,
            maxLife: 0.9,
          });
        }
        continue;
      }

      if (sameTile || swapped || inSight) {
        return pw;
      }
    }
    return null;
  }

  private onStepArrived(): void {
    const prevPos = { gx: this.stepFrom.gx, gy: this.stepFrom.gy };
    const fromTile = this.map.tiles[prevPos.gy]?.[prevPos.gx];

    this.char.gx = this.stepTo.gx;
    this.char.gy = this.stepTo.gy;
    this.stepActive = false;

    const tile = this.map.tiles[this.stepTo.gy][this.stepTo.gx];
    const cost = getTileStepCost(tile);
    this.stepsTaken += cost;
    this.stepsRemaining -= cost;

    if (tile.terrain === 'mud') {
      this.sound.playMudStep();
      this.floatingTexts.push({
        gx: tile.gx,
        gy: tile.gy,
        z: 50,
        text: 'Bùn (-2 bước)',
        color: '#6E4B2B',
        life: 0,
        maxLife: 0.85,
      });
    }

    // Fragile bridge collapses right after stepping off it!
    if (fromTile && fromTile.fragileBridge && !fromTile.bridgeBroken) {
      fromTile.bridgeBroken = true;
      this.sound.playBridgeCrack();
      this.floatingTexts.push({
        gx: fromTile.gx,
        gy: fromTile.gy,
        z: 52,
        text: 'Cầu gãy rồi!',
        color: '#8F4D07',
        life: 0,
        maxLife: 1.05,
      });
      for (let i = 0; i < 8; i++) {
        this.particles.push({
          gx: fromTile.gx + (Math.random() - 0.5) * 0.4,
          gy: fromTile.gy + (Math.random() - 0.5) * 0.4,
          z: 8 + Math.random() * 8,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          vz: 24 + Math.random() * 20,
          size: 4 + Math.random() * 2,
          life: 0,
          maxLife: 0.6,
          color: i % 2 === 0 ? '#C99B6B' : '#7D512C',
          kind: 'splinter',
        });
      }
    }

    this.revealFog(tile.gx, tile.gy);

    if (tile.terrain === 'bush') {
      tile.rustleVel += 5.5;
    }

    for (let i = 0; i < 3; i++) {
      this.particles.push({
        gx: this.char.gx + (Math.random() - 0.5) * 0.25,
        gy: this.char.gy + (Math.random() - 0.5) * 0.25,
        z: 3,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        vz: 16 + Math.random() * 14,
        size: 3.4,
        life: 0,
        maxLife: 0.35,
        color: tile.terrain === 'mud' ? '#9C734B' : '#F2E7CF',
        kind: 'dust',
      });
    }

    // 1. Key pickup check
    if (tile.hasKey && !tile.keyCollected) {
      tile.keyCollected = true;
      this.keyCollected = true;
      this.sound.playKeyPickup();
      this.floatingTexts.push({
        gx: tile.gx,
        gy: tile.gy,
        z: 62,
        text: 'Nhặt chìa khóa!',
        color: '#9C6B0A',
        life: 0,
        maxLife: 1.25,
      });
      for (let i = 0; i < 10; i++) {
        this.particles.push({
          gx: tile.gx + (Math.random() - 0.5) * 0.35,
          gy: tile.gy + (Math.random() - 0.5) * 0.35,
          z: 20 + Math.random() * 16,
          vx: (Math.random() - 0.5) * 1.1,
          vy: (Math.random() - 0.5) * 1.1,
          vz: 36 + Math.random() * 24,
          size: 5,
          life: 0,
          maxLife: 0.6,
          color: '#FFE066',
          kind: 'sparkle',
        });
      }
    }

    // 2. Gift pickup check (for 3-star objective)
    if (tile.hasGift && !tile.giftCollected) {
      tile.giftCollected = true;
      this.giftsCollected += 1;
      this.sound.playGiftPickup();
      this.floatingTexts.push({
        gx: tile.gx,
        gy: tile.gy,
        z: 60,
        text: `Quà ${this.giftsCollected}/${this.map.giftsTotal}!`,
        color: '#C24558',
        life: 0,
        maxLife: 1.15,
      });
      for (let i = 0; i < 8; i++) {
        this.particles.push({
          gx: tile.gx + (Math.random() - 0.5) * 0.3,
          gy: tile.gy + (Math.random() - 0.5) * 0.3,
          z: 18 + Math.random() * 14,
          vx: (Math.random() - 0.5) * 1.0,
          vy: (Math.random() - 0.5) * 1.0,
          vz: 32 + Math.random() * 22,
          size: 5,
          life: 0,
          maxLife: 0.65,
          color: i % 2 === 0 ? '#E85D70' : '#FFE074',
          kind: i % 2 === 0 ? 'heart' : 'sparkle',
        });
      }
    }

    // 3. Safe Point check (saves player even at 0 steps!)
    if (tile.safePoint) {
      this.lastVisitedSafePoint = { gx: tile.gx, gy: tile.gy };
      if (!tile.safePoint.collected) {
        tile.safePoint.collected = true;
        tile.safePoint.collectAnim = 1;
        const bonus = tile.safePoint.bonusSteps;
        this.stepsRemaining += bonus;
        this.sound.playSafePoint();

        this.floatingTexts.push({
          gx: tile.gx,
          gy: tile.gy,
          z: 58,
          text: `+${bonus} bước!`,
          color: '#B87209',
          life: 0,
          maxLife: 1.15,
        });

        for (let i = 0; i < 10; i++) {
          this.particles.push({
            gx: tile.gx + (Math.random() - 0.5) * 0.3,
            gy: tile.gy + (Math.random() - 0.5) * 0.3,
            z: 22 + Math.random() * 18,
            vx: (Math.random() - 0.5) * 1.1,
            vy: (Math.random() - 0.5) * 1.1,
            vz: 38 + Math.random() * 28,
            size: 5 + Math.random() * 3,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.25,
            color: i % 2 === 0 ? '#FFE169' : '#FFF7D6',
            kind: 'sparkle',
          });
        }
      }
    }

    // 4. Check meeting Dad! (rescues safely even if Home is still locked!)
    if (
      this.dad.active &&
      Math.round(this.dad.targetGX) === tile.gx &&
      Math.round(this.dad.targetGY) === tile.gy
    ) {
      this.dad.walking = false;
      this.dad.gx = tile.gx;
      this.dad.gy = tile.gy;
      this.triggerVictory('dad', tile.gx, tile.gy);
      return;
    }

    // 5. Check Home cottage victory (requires key if locked!)
    if (tile.isHome) {
      if (this.map.requiresKey && !this.keyCollected) {
        this.sound.playBlocked();
        this.queuedPath = [];
        this.floatingTexts.push({
          gx: tile.gx,
          gy: tile.gy,
          z: 74,
          text: 'Cần chìa khóa trước!',
          color: '#9C6B0A',
          life: 0,
          maxLife: 1.35,
        });
      } else {
        this.stepsRemaining = Math.max(0, this.stepsRemaining);
        this.triggerVictory('home', tile.gx, tile.gy);
        return;
      }
    }

    // 6. Step exhaustion check
    if (this.stepsRemaining <= 0) {
      this.stepsRemaining = 0;
      this.triggerWolfAmbush('steps');
      return;
    }

    // 7. Advance patrol wolves & check stealth/detection!
    this.advancePatrolWolves();
    const caughtBy = this.checkPatrolWolfCaught(prevPos, { gx: tile.gx, gy: tile.gy });
    if (caughtBy) {
      this.triggerWolfAmbush('patrol', caughtBy.toGX, caughtBy.toGY);
      return;
    }

    // 8. Quick Mode: check stepping directly onto a chasing hunter wolf
    if (this.mode === 'quick' && this.hunterWolves.length > 0) {
      const inSafe = tile.safePoint !== null;
      const hidden = tile.terrain === 'bush' || this.isDisguisedAt(tile.gx, tile.gy);
      const protectedByDad = this.isInsideDadSafeZone(tile.gx, tile.gy);
      if (!inSafe && !hidden && !protectedByDad) {
        const hit = this.hunterWolves.find((hw) => hw.toGX === tile.gx && hw.toGY === tile.gy);
        if (hit) {
          this.triggerWolfAmbush('siege', hit.toGX, hit.toGY);
          return;
        }
      }
    }

    this.recomputePreview();
    if (this.queuedPath.length > 0) {
      this.beginNextStep();
    } else if (this.heldKey) {
      const d = this.keyToDelta(this.heldKey);
      if (d) {
        this.stepDirection(d.dx, d.dy);
      } else {
        this.char.moving = false;
        this.char.animState = 'idle';
        this.char.phase = 0;
        this.char.hopZ = 0;
      }
    } else {
      this.char.moving = false;
      this.char.animState = 'idle';
      this.char.phase = 0;
      this.char.hopZ = 0;
    }

    this.emitSnapshot(true);
  }

  private getAllowedHunterNeighbors(gx: number, gy: number): GridPoint[] {
    const out: GridPoint[] = [];
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = gx + dx;
      const ny = gy + dy;
      if (nx < 0 || ny < 0 || nx >= this.map.size || ny >= this.map.size) continue;
      if (!isWalkable(this.map.tiles[ny][nx])) continue;
      if (this.isInsideDadSafeZone(nx, ny)) continue;
      out.push({ gx: nx, gy: ny });
    }
    return out;
  }

  private findHunterStepToward(from: GridPoint, target: GridPoint): GridPoint | null {
    const neighbors = this.getAllowedHunterNeighbors(from.gx, from.gy);
    if (neighbors.length === 0) return null;

    // BFS shortest path respecting Dad's 2-tile forbidden zone
    const size = this.map.size;
    const key = (p: GridPoint) => p.gy * size + p.gx;
    const visited = new Set<number>([key(from)]);
    const parent = new Map<number, GridPoint>();
    const queue: GridPoint[] = [from];
    let found = false;

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur.gx === target.gx && cur.gy === target.gy) {
        found = true;
        break;
      }
      for (const nxt of this.getAllowedHunterNeighbors(cur.gx, cur.gy)) {
        const nk = key(nxt);
        if (visited.has(nk)) continue;
        visited.add(nk);
        parent.set(nk, cur);
        queue.push(nxt);
      }
    }

    if (found) {
      let step: GridPoint = target;
      while (true) {
        const p = parent.get(key(step));
        if (!p || (p.gx === from.gx && p.gy === from.gy)) {
          return step;
        }
        step = p;
      }
    }

    // Fallback: pick allowed neighbor minimizing Manhattan distance to target
    let best = neighbors[0];
    let bestDist = Infinity;
    for (const n of neighbors) {
      const d = Math.abs(n.gx - target.gx) + Math.abs(n.gy - target.gy);
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return best;
  }

  private advanceHunterWolves(): void {
    if (this.mode !== 'quick' || this.phase !== 'playing' || this.hunterWolves.length === 0) return;

    const girlPos = { gx: Math.round(this.char.gx), gy: Math.round(this.char.gy) };
    const girlTile = this.map.tiles[girlPos.gy]?.[girlPos.gx];
    const inSafePoint = girlTile?.safePoint !== null;
    const hiddenInBush =
      !inSafePoint && (girlTile?.terrain === 'bush' || this.isDisguisedAt(girlPos.gx, girlPos.gy));

    let meatEatenByIdx = -1;
    const takenKeys = new Set<string>();

    for (let i = 0; i < this.hunterWolves.length; i++) {
      const hw = this.hunterWolves[i];
      hw.fromGX = hw.toGX;
      hw.fromGY = hw.toGY;

      // Priority 1: Irresistible pork meat bait!
      let nextStep: GridPoint | null = null;
      if (this.meatBait.active) {
        const meatPos = { gx: this.meatBait.gx, gy: this.meatBait.gy };
        nextStep = this.findHunterStepToward({ gx: hw.toGX, gy: hw.toGY }, meatPos);
      } else if (hiddenInBush) {
        // Priority 2: Confused — wander randomly nearby around the girl (staying close!)
        const candidates = this.getAllowedHunterNeighbors(hw.toGX, hw.toGY).filter(
          (pt) => !(pt.gx === girlPos.gx && pt.gy === girlPos.gy)
        );
        const nearby = candidates.filter(
          (pt) => Math.abs(pt.gx - girlPos.gx) + Math.abs(pt.gy - girlPos.gy) <= 5
        );
        const pool = nearby.length > 0 ? nearby : candidates;
        if (pool.length > 0) {
          // Slight bias to keep them lingering near (<=4) without locking onto her
          const freePool = pool.filter((pt) => !takenKeys.has(`${pt.gx},${pt.gy}`));
          const finalPool = freePool.length > 0 ? freePool : pool;
          nextStep = finalPool[Math.floor(Math.random() * finalPool.length)];
        }
      } else {
        // Priority 3: Chase directly toward the girl
        nextStep = this.findHunterStepToward({ gx: hw.toGX, gy: hw.toGY }, girlPos);
        if (
          nextStep &&
          takenKeys.has(`${nextStep.gx},${nextStep.gy}`) &&
          !(nextStep.gx === girlPos.gx && nextStep.gy === girlPos.gy)
        ) {
          const alt = this.getAllowedHunterNeighbors(hw.toGX, hw.toGY).filter(
            (pt) => !takenKeys.has(`${pt.gx},${pt.gy}`)
          );
          if (alt.length > 0) {
            alt.sort(
              (a, b) =>
                Math.abs(a.gx - girlPos.gx) + Math.abs(a.gy - girlPos.gy) -
                (Math.abs(b.gx - girlPos.gx) + Math.abs(b.gy - girlPos.gy))
            );
            nextStep = alt[0];
          }
        }
      }

      if (nextStep) {
        const sdx = nextStep.gx - hw.toGX - (nextStep.gy - hw.toGY);
        if (sdx !== 0) hw.facing = sdx > 0 ? 1 : -1;
        hw.toGX = nextStep.gx;
        hw.toGY = nextStep.gy;
        hw.moveTimer = 0;
        takenKeys.add(`${hw.toGX},${hw.toGY}`);

        // Check if this wolf reached the pork meat bait!
        if (
          this.meatBait.active &&
          hw.toGX === this.meatBait.gx &&
          hw.toGY === this.meatBait.gy &&
          meatEatenByIdx === -1
        ) {
          meatEatenByIdx = i;
        }
      }
    }

    // First wolf touching the meat disappears together with the meat!
    if (meatEatenByIdx !== -1) {
      const eatenWolf = this.hunterWolves[meatEatenByIdx];
      const mx = this.meatBait.gx;
      const my = this.meatBait.gy;
      this.meatBait.active = false;
      this.hunterWolves.splice(meatEatenByIdx, 1);
      this.sound.playWolfEatMeat();

      this.floatingTexts.push({
        gx: mx,
        gy: my,
        z: 70,
        text: 'Sói ăn thịt rồi!',
        color: '#B8541A',
        life: 0,
        maxLife: 1.4,
      });

      for (let k = 0; k < 14; k++) {
        this.particles.push({
          gx: eatenWolf.toGX + (Math.random() - 0.5) * 0.45,
          gy: eatenWolf.toGY + (Math.random() - 0.5) * 0.45,
          z: 10 + Math.random() * 16,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          vz: 24 + Math.random() * 24,
          size: 5 + Math.random() * 3,
          life: 0,
          maxLife: 0.65,
          color: k % 2 === 0 ? '#FFE29E' : '#F2C0AA',
          kind: k % 3 === 0 ? 'sparkle' : 'dust',
        });
      }
    }

    // Check if any remaining hunter wolf caught the girl (when NOT hidden, NOT in safe point, NOT in Dad zone)
    if (!inSafePoint && !hiddenInBush && !this.isInsideDadSafeZone(girlPos.gx, girlPos.gy)) {
      const catcher = this.hunterWolves.find((hw) => hw.toGX === girlPos.gx && hw.toGY === girlPos.gy);
      if (catcher) {
        this.triggerWolfAmbush('siege', catcher.toGX, catcher.toGY);
        return;
      }
    }

    this.emitSnapshot(true);
  }

  private update(dt: number): void {
    this.elapsedTime += dt;
    const c = this.char;

    if (c.blinkDuration > 0) {
      c.blinkDuration = Math.max(0, c.blinkDuration - dt);
    } else {
      c.blinkTimer -= dt;
      if (c.blinkTimer <= 0) {
        c.blinkDuration = 0.13;
        c.blinkTimer = 2.6 + Math.random() * 3.0;
      }
    }

    // Chimney smoke drifting gently from Home cottage
    this.smokeTimer -= dt;
    if (this.smokeTimer <= 0) {
      this.smokeTimer = 0.65;
      this.particles.push({
        gx: this.map.home.gx - 0.1,
        gy: this.map.home.gy - 0.2,
        z: 48 * (this.metrics.halfW / 46),
        vx: -0.15 + Math.random() * 0.1,
        vy: -0.18 + Math.random() * 0.08,
        vz: 16 + Math.random() * 8,
        size: 5.5 + Math.random() * 2.5,
        life: 0,
        maxLife: 1.8,
        color: '#FFFBF2',
        kind: 'smoke',
      });
    }

    // Dad walking out from Home cottage to pick up his daughter!
    if (this.dad.active && this.dad.walking) {
      this.dad.stepTimer += dt;
      const t = Math.min(1, this.dad.stepTimer / DAD_STEP_DURATION);
      this.dad.gx = this.dad.stepFrom.gx + (this.dad.stepTo.gx - this.dad.stepFrom.gx) * t;
      this.dad.gy = this.dad.stepFrom.gy + (this.dad.stepTo.gy - this.dad.stepFrom.gy) * t;
      this.dad.phase = t * Math.PI * 2;
      if (t >= 1) {
        this.dad.gx = this.dad.stepTo.gx;
        this.dad.gy = this.dad.stepTo.gy;
        this.dad.path.shift();
        if (this.dad.path.length > 0) {
          this.dad.stepFrom = { gx: this.dad.gx, gy: this.dad.gy };
          this.dad.stepTo = this.dad.path[0];
          this.dad.stepTimer = 0;
          const sdx = this.dad.stepTo.gx - this.dad.stepFrom.gx - (this.dad.stepTo.gy - this.dad.stepFrom.gy);
          if (sdx !== 0) this.dad.facing = sdx > 0 ? 1 : -1;
        } else {
          this.dad.walking = false;
          this.dad.phase = 0;
          // Face toward daughter!
          const toGirl = this.char.gx - this.dad.gx - (this.char.gy - this.dad.gy);
          if (toGirl !== 0) this.dad.facing = toGirl > 0 ? 1 : -1;
        }
      }
    }

    // Smooth patrol wolf interpolation
    for (const pw of this.patrolWolves) {
      if (pw.gx !== pw.toGX || pw.gy !== pw.toGY) {
        pw.moveTimer = Math.min(WOLF_STEP_DURATION, pw.moveTimer + dt);
        const t = pw.moveTimer / WOLF_STEP_DURATION;
        pw.gx = pw.fromGX + (pw.toGX - pw.fromGX) * t;
        pw.gy = pw.fromGY + (pw.toGY - pw.fromGY) * t;
      }
    }

    // Quick Mode: meat throw arc + hunter wolf chase timer & smooth movement
    if (this.mode === 'quick') {
      if (this.meatBait.active && this.meatBait.throwProgress < 1) {
        this.meatBait.throwProgress = Math.min(1, this.meatBait.throwProgress + dt * 3.0);
      }

      const gx = Math.round(this.char.gx);
      const gy = Math.round(this.char.gy);
      const curTile = this.map.tiles[gy]?.[gx];
      const inSafe = curTile?.safePoint !== null;
      const inBush = !inSafe && (curTile?.terrain === 'bush' || this.isDisguisedAt(gx, gy));
      this.hunterPaused = inSafe;
      this.hunterConfused = inBush && !this.meatBait.active;

      for (const hw of this.hunterWolves) {
        hw.paused = this.hunterPaused;
        hw.confused = this.hunterConfused;
        if (hw.gx !== hw.toGX || hw.gy !== hw.toGY) {
          hw.moveTimer = Math.min(WOLF_STEP_DURATION, hw.moveTimer + dt);
          const t = hw.moveTimer / WOLF_STEP_DURATION;
          hw.gx = hw.fromGX + (hw.toGX - hw.fromGX) * t;
          hw.gy = hw.fromGY + (hw.toGY - hw.fromGY) * t;
        }
      }

      if (this.phase === 'playing' && !this.hunterPaused && this.hunterWolves.length > 0) {
        const interval = this.getHunterInterval();
        this.hunterTickTimer += dt;
        if (this.hunterTickTimer >= interval) {
          this.hunterTickTimer -= interval;
          this.advanceHunterWolves();
        }
        const bucket = Math.floor((this.hunterTickTimer / interval) * 10);
        if (bucket !== this.lastProgressBucket) {
          this.lastProgressBucket = bucket;
          this.emitSnapshot(false);
        }
      }
    }

    // Smooth discrete girl step animation
    if (this.stepActive && this.phase === 'playing') {
      this.stepTimer += dt;
      const t = Math.min(1, this.stepTimer / STEP_DURATION);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      c.gx = this.stepFrom.gx + (this.stepTo.gx - this.stepFrom.gx) * eased;
      c.gy = this.stepFrom.gy + (this.stepTo.gy - this.stepFrom.gy) * eased;
      c.phase = t * Math.PI * 2;
      c.hopZ = Math.sin(t * Math.PI) * 9 * this.metrics.charScale;

      if (t >= 1) {
        this.onStepArrived();
      }
    } else if (this.phase === 'playing') {
      c.moving = false;
      c.animState = 'idle';
      c.phase = 0;
      c.hopZ = 0;
    }

    // Wolf ambush leap cutscene
    if (this.phase === 'wolf_attack' && this.wolf.active) {
      this.wolf.progress = Math.min(1, this.wolf.progress + dt * 1.45);
      if (this.wolf.progress > 0.72) {
        this.wolf.screenShake = Math.max(this.wolf.screenShake, 1);
      }
      if (this.wolf.progress >= 1) {
        for (let i = 0; i < 14; i++) {
          this.particles.push({
            gx: this.char.gx + (Math.random() - 0.5) * 0.6,
            gy: this.char.gy + (Math.random() - 0.5) * 0.6,
            z: 8 + Math.random() * 14,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4,
            vz: 24 + Math.random() * 24,
            size: 6 + Math.random() * 5,
            life: 0,
            maxLife: 0.75,
            color: i % 2 === 0 ? '#EAE2D0' : '#CBC6B8',
            kind: 'dust',
          });
        }
        this.phase = 'lost';
        this.emitSnapshot(true);
      }
    }

    if (this.wolf.screenShake > 0) {
      this.wolf.screenShake = Math.max(0, this.wolf.screenShake - dt * 2.8);
    }

    const targetPigtail = c.moving ? 0.25 + Math.sin(c.phase * 2) * 0.12 : 0;
    const pForce = (targetPigtail - c.pigtailAngle) * 150 - c.pigtailVel * 14;
    c.pigtailVel += pForce * dt;
    c.pigtailAngle += c.pigtailVel * dt;
    if (!c.moving && Math.abs(c.pigtailAngle) < 0.005) c.pigtailAngle = 0;

    for (let gy = 0; gy < this.map.size; gy++) {
      for (let gx = 0; gx < this.map.size; gx++) {
        const tile = this.map.tiles[gy][gx];
        if (tile.terrain !== 'bush') continue;
        const force = -tile.rustle * 42 - tile.rustleVel * 5.6;
        tile.rustleVel += force * dt;
        tile.rustle += tile.rustleVel * dt;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.gx += p.vx * dt;
      p.gy += p.vy * dt;
      p.z += p.vz * dt;
      if (p.kind !== 'smoke') p.vz *= 0.94;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.z += 28 * dt;
      if (ft.life >= ft.maxLife) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private render(): void {
    const palette = OUTFIT_PALETTES.find((p) => p.id === this.paletteId) ?? OUTFIT_PALETTES[0];
    drawIsoWorld(
      this.ctx,
      this.width,
      this.height,
      this.map,
      this.metrics,
      this.char,
      this.dad,
      palette,
      this.hairStyle,
      this.timeOfDay,
      this.phase,
      this.stepsRemaining,
      this.hoveredTile,
      this.previewPath,
      this.queuedPath,
      this.wolf,
      this.patrolWolves,
      this.keyCollected,
      this.particles,
      this.floatingTexts,
      this.elapsedTime,
      this.mode === 'quick'
        ? {
            isQuickMode: true,
            hunterWolves: this.hunterWolves,
            meatBait: this.meatBait,
            disguisePos: this.disguisePos,
          }
        : undefined,
      this.uiTheme
    );
  }

  private emitSnapshot(force: boolean): void {
    const ht = this.hoveredTile ? this.map.tiles[this.hoveredTile.gy]?.[this.hoveredTile.gx] : null;
    const collectedCount = this.map.safePoints.filter(
      (s) => this.map.tiles[s.gy][s.gx].safePoint?.collected
    ).length;
    const totalItems: ItemsInventory = this.itemsLocked
      ? { shoes: 0, dad: 0, rewind: 0 }
      : {
          shoes: this.bag.shoes,
          dad: this.bag.dad,
          rewind: this.bag.rewind,
        };
    const quickItemsView: QuickItemsInventory = this.itemsLocked
      ? { disguise: 0, meat: 0 }
      : {
          disguise: this.bag.disguise,
          meat: this.bag.meat,
        };
    const canRewind = !this.itemsLocked && totalItems.rewind > 0 && this.findRewindTarget() !== null;
    const isDadHovered = !!(
      ht &&
      this.dad.active &&
      ht.gx === this.dad.targetGX &&
      ht.gy === this.dad.targetGY
    );
    const curTile = this.map.tiles[Math.round(this.char.gy)]?.[Math.round(this.char.gx)];
    const disguisedHere = this.isDisguisedAt(Math.round(this.char.gx), Math.round(this.char.gy));
    const inStealth =
      (this.patrolWolves.length > 0 || (this.mode === 'quick' && this.hunterWolves.length > 0)) &&
      (curTile?.terrain === 'bush' || disguisedHere) &&
      this.phase === 'playing';
    const interval = this.getHunterInterval();
    const hunterTickProgress =
      this.mode === 'quick' && this.hunterWolves.length > 0
        ? Math.min(1, Math.max(0, this.hunterTickTimer / interval))
        : 0;

    const key = `${this.mode}|${this.itemsLocked}|${this.phase}|${this.winReason}|${this.lossReason}|${this.level}|${this.stepsRemaining}|${this.stepsTaken}|${this.starsEarned}|${collectedCount}|${this.keyCollected}|${this.giftsCollected}|${inStealth}|${totalItems.shoes},${totalItems.dad},${totalItems.rewind}|${quickItemsView.disguise},${quickItemsView.meat}|${disguisedHere}|${this.meatBait.active}|${this.hunterWolves.length}|${this.hunterPaused}|${this.hunterConfused}|${this.dad.active}|${canRewind}|${this.char.moving}|${this.sound.isEnabled()}|${this.paletteId}|${this.hairStyle}|${this.timeOfDay}|${this.uiTheme}|${ht ? `${ht.gx},${ht.gy},${ht.bridgeBroken},${this.previewCost},${this.previewEndSteps}` : ''}`;
    if (!force && key === this.lastSnapshotKey) return;
    this.lastSnapshotKey = key;

    this.onSnapshot({
      mode: this.mode,
      phase: this.phase,
      winReason: this.winReason,
      lossReason: this.lossReason,
      level: this.level,
      difficulty: this.map.difficulty,
      layoutType: this.map.layoutType,
      layoutLabel: this.map.layoutLabel,
      stepsRemaining: this.stepsRemaining,
      initialSteps: this.map.initialSteps,
      stepsTaken: this.stepsTaken,
      starsEarned: this.starsEarned,
      optimalRemaining: this.map.optimalRemaining,
      directDistance: this.map.directDistance,
      routeCount: this.map.routeCount,
      safePointsCollected: collectedCount,
      safePointsTotal: this.map.safePoints.length,
      requiresKey: this.map.requiresKey,
      keyCollected: this.keyCollected,
      fogEnabled: this.map.fogEnabled,
      giftsCollected: this.giftsCollected,
      giftsTotal: this.map.giftsTotal,
      inStealth,
      hasPatrolWolf: this.patrolWolves.length > 0,
      moving: this.char.moving,
      soundEnabled: this.sound.isEnabled(),
      paletteId: this.paletteId,
      hairStyle: this.hairStyle,
      timeOfDay: this.timeOfDay,
      uiTheme: this.uiTheme,
      items: totalItems,
      quickItems: quickItemsView,
      disguiseActive: disguisedHere,
      meatActive: this.meatBait.active,
      hunterWolvesCount: this.hunterWolves.length,
      hunterWolvesPaused: this.hunterPaused,
      hunterWolvesConfused: this.hunterConfused,
      hunterTickProgress,
      dadActive: this.dad.active,
      canRewind,
      hoveredTile: ht
        ? {
            gx: ht.gx,
            gy: ht.gy,
            terrain: ht.terrain,
            bridge: ht.bridge,
            fragileBridge: ht.fragileBridge,
            bridgeBroken: ht.bridgeBroken,
            isHome: ht.isHome,
            isDad: isDadHovered,
            hasKey: ht.hasKey && !ht.keyCollected,
            hasGift: ht.hasGift && !ht.giftCollected,
            safeBonus: ht.safePoint ? ht.safePoint.bonusSteps : null,
            safeCollected: ht.safePoint ? ht.safePoint.collected : false,
            stepCost: getTileStepCost(ht),
            previewStepsCost: this.previewCost,
            previewEndSteps: this.previewEndSteps,
            reachable: isWalkable(ht),
          }
        : null,
      stats: {
        riverCount: this.map.riverCount,
        mountainCount: this.map.mountainCount,
        mountainClusters: this.map.mountainClusters,
        treeCount: this.map.treeCount,
        bushCount: this.map.bushCount,
        mudCount: this.map.mudCount,
        fragileBridgeCount: this.map.fragileBridgeCount,
      },
    });
  }
}

export { gridToScreen };
