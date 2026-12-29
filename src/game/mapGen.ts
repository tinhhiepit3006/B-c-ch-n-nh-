import {
  LAYOUT_LABELS,
  type DifficultyLabel,
  type GridPoint,
  type MapLayoutType,
  type MapTile,
  type PatrolWolfData,
  type TileMapData,
} from './types';

const MAP_SIZE = 10;
const KEY_BIT = 1 << 4;

const DIRS: Array<{ dx: number; dy: number }> = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: 0, dy: -1 },
];

export function getDifficultyForLevel(level: number): DifficultyLabel {
  if (level <= 2) return 'Dễ';
  if (level <= 4) return 'Trung bình';
  if (level <= 6) return 'Khó';
  return 'Thử thách';
}

interface LevelConfig {
  difficulty: DifficultyLabel;
  layoutType: MapLayoutType;
  preferredInitialSteps: number;
  targetOptMax: number;
  decoyMax: number;
  minHomeDist: number;
  wantMud: boolean;
  wantFragileBridge: boolean;
  wantKey: boolean;
  wantGifts: boolean;
  wantPatrolWolf: boolean;
  fogEnabled: boolean;
}

function getLevelConfig(level: number): LevelConfig {
  const difficulty = getDifficultyForLevel(level);

  // Curated onboarding sequence for Maps 1–5 so every single new map introduces something fresh!
  if (level === 1) {
    return {
      difficulty,
      layoutType: 'river_twin',
      preferredInitialSteps: 6,
      targetOptMax: 7,
      decoyMax: 3,
      minHomeDist: 9,
      wantMud: false,
      wantFragileBridge: false,
      wantKey: false,
      wantGifts: false,
      wantPatrolWolf: false,
      fogEnabled: false,
    };
  }
  if (level === 2) {
    return {
      difficulty,
      layoutType: 'mountain_maze',
      preferredInitialSteps: 6,
      targetOptMax: 7,
      decoyMax: 3,
      minHomeDist: 9,
      wantMud: true,
      wantFragileBridge: false,
      wantKey: false,
      wantGifts: false,
      wantPatrolWolf: false,
      fogEnabled: false,
    };
  }
  if (level === 3) {
    return {
      difficulty,
      layoutType: 'island_hub',
      preferredInitialSteps: 6,
      targetOptMax: 7,
      decoyMax: 3,
      minHomeDist: 9,
      wantMud: false,
      wantFragileBridge: true,
      wantKey: false,
      wantGifts: true,
      wantPatrolWolf: false,
      fogEnabled: false,
    };
  }
  if (level === 4) {
    return {
      difficulty,
      layoutType: 'dense_forest',
      preferredInitialSteps: 6,
      targetOptMax: 7,
      decoyMax: 3,
      minHomeDist: 9,
      wantMud: true,
      wantFragileBridge: false,
      wantKey: true,
      wantGifts: false,
      wantPatrolWolf: false,
      fogEnabled: false,
    };
  }
  if (level === 5) {
    return {
      difficulty,
      layoutType: 'river_twin',
      preferredInitialSteps: 5,
      targetOptMax: 7,
      decoyMax: 2,
      minHomeDist: 10,
      wantMud: true,
      wantFragileBridge: true,
      wantKey: false,
      wantGifts: false,
      wantPatrolWolf: true,
      fogEnabled: false,
    };
  }

  // Level 6+: cycle all 4 distinct layouts with rich escalating mechanic combos!
  const rotation: MapLayoutType[] = ['island_hub', 'mountain_maze', 'dense_forest', 'river_twin'];
  const layoutType = rotation[(level - 6) % rotation.length];
  const hasRiver = layoutType === 'river_twin' || layoutType === 'island_hub';
  const fogEnabled = level % 3 === 0;
  const wantKey = level % 2 === 0;
  const wantGifts = !wantKey && level % 2 === 1;

  return {
    difficulty,
    layoutType,
    preferredInitialSteps: 5,
    targetOptMax: 6,
    decoyMax: 2,
    minHomeDist: 10,
    wantMud: true,
    wantFragileBridge: hasRiver,
    wantKey,
    wantGifts,
    wantPatrolWolf: true,
    fogEnabled,
  };
}

function inBounds(gx: number, gy: number, size = MAP_SIZE): boolean {
  return gx >= 0 && gy >= 0 && gx < size && gy < size;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function keyOf(gx: number, gy: number): string {
  return `${gx},${gy}`;
}

function manhattan(a: GridPoint, b: GridPoint): number {
  return Math.abs(a.gx - b.gx) + Math.abs(a.gy - b.gy);
}

export function isWalkable(tile: MapTile | undefined): boolean {
  if (!tile) return false;
  if (tile.terrain === 'grass' || tile.terrain === 'bush' || tile.terrain === 'mud') return true;
  if (tile.terrain === 'river' && tile.bridge && !tile.bridgeBroken) return true;
  return false;
}

export function getTileStepCost(tile: MapTile | undefined): number {
  if (!tile) return 1;
  return tile.terrain === 'mud' ? 2 : 1;
}

function createEmptyGrid(size: number): MapTile[][] {
  const grid: MapTile[][] = [];
  for (let gy = 0; gy < size; gy++) {
    const row: MapTile[] = [];
    for (let gx = 0; gx < size; gx++) {
      row.push({
        gx,
        gy,
        terrain: 'grass',
        variant: (gx * 7 + gy * 13 + Math.floor(Math.random() * 4)) % 4,
        elevation: 0,
        bridge: false,
        fragileBridge: false,
        bridgeBroken: false,
        isStart: false,
        isHome: false,
        safePoint: null,
        hasKey: false,
        keyCollected: false,
        hasGift: false,
        giftKind: (gx + gy) % 2 === 0 ? 'berry' : 'flower',
        giftCollected: false,
        explored: false,
        clusterSize: 0,
        riverDirX: 0,
        riverDirY: 1,
        rustle: 0,
        rustleVel: 0,
      });
    }
    grid.push(row);
  }
  return grid;
}

/** Weighted Dijkstra shortest path respecting mud (cost 2) and broken bridges (blocked). */
export function findGridPath(
  tiles: MapTile[][],
  start: GridPoint,
  goal: GridPoint,
  penalized?: Set<string>
): GridPoint[] {
  const size = tiles.length;
  if (!inBounds(goal.gx, goal.gy, size) || !isWalkable(tiles[goal.gy][goal.gx])) return [];
  if (start.gx === goal.gx && start.gy === goal.gy) return [];

  const dist = new Map<string, number>();
  const cameFrom = new Map<string, GridPoint | null>();
  const queue: Array<{ p: GridPoint; cost: number }> = [{ p: start, cost: 0 }];
  dist.set(keyOf(start.gx, start.gy), 0);
  cameFrom.set(keyOf(start.gx, start.gy), null);

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const { p: cur, cost } = queue.shift()!;
    const ck = keyOf(cur.gx, cur.gy);
    if (cost > (dist.get(ck) ?? Infinity)) continue;

    if (cur.gx === goal.gx && cur.gy === goal.gy) {
      const path: GridPoint[] = [];
      let trace: GridPoint | null = cur;
      while (trace && !(trace.gx === start.gx && trace.gy === start.gy)) {
        path.push(trace);
        trace = cameFrom.get(keyOf(trace.gx, trace.gy)) ?? null;
      }
      path.reverse();
      return path;
    }

    for (const { dx, dy } of DIRS) {
      const next = { gx: cur.gx + dx, gy: cur.gy + dy };
      if (!inBounds(next.gx, next.gy, size)) continue;
      const nt = tiles[next.gy][next.gx];
      if (!isWalkable(nt)) continue;

      const nk = keyOf(next.gx, next.gy);
      const baseCost = getTileStepCost(nt);
      const stepCost = penalized && penalized.has(nk) ? baseCost + 6 : baseCost;
      const newCost = cost + stepCost;
      if (newCost < (dist.get(nk) ?? Infinity)) {
        dist.set(nk, newCost);
        cameFrom.set(nk, cur);
        queue.push({ p: next, cost: newCost });
      }
    }
  }

  return [];
}

/** Exact total step cost along a path (accounting for 2-step mud tiles). */
export function pathStepCost(tiles: MapTile[][], path: GridPoint[]): number {
  let total = 0;
  for (const pt of path) {
    total += getTileStepCost(tiles[pt.gy]?.[pt.gx]);
  }
  return total;
}

function minStepDist(tiles: MapTile[][], a: GridPoint, b: GridPoint): number {
  if (a.gx === b.gx && a.gy === b.gy) return 0;
  const p = findGridPath(tiles, a, b);
  return p.length === 0 ? Infinity : pathStepCost(tiles, p);
}

/**
 * Exact solver accounting for:
 * - Mud tiles (cost 2)
 * - Safe Points (bits 0..3)
 * - Optional key lock (KEY_BIT = 1 << 4): cannot finish at Home without picking up the key first!
 * - Optional allowedMask restricting which Safe Point IDs count.
 */
function solveOptimalRemaining(
  tiles: MapTile[][],
  spawn: GridPoint,
  home: GridPoint,
  initialSteps: number,
  requiresKey = false,
  allowedMask?: number
): number {
  const size = tiles.length;
  const best = new Map<string, number>();
  const queue: Array<{ gx: number; gy: number; mask: number; steps: number }> = [
    { gx: spawn.gx, gy: spawn.gy, mask: 0, steps: initialSteps },
  ];
  best.set(`${spawn.gx},${spawn.gy},0`, initialSteps);

  let maxAtHome = -1;
  let iterations = 0;

  while (queue.length > 0 && iterations < 22000) {
    iterations++;
    let bestIdx = 0;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i].steps > queue[bestIdx].steps) bestIdx = i;
    }
    const cur = queue.splice(bestIdx, 1)[0];
    const ck = `${cur.gx},${cur.gy},${cur.mask}`;
    if (cur.steps < (best.get(ck) ?? -1)) continue;

    if (cur.gx === home.gx && cur.gy === home.gy && (!requiresKey || (cur.mask & KEY_BIT) !== 0)) {
      if (cur.steps > maxAtHome) maxAtHome = cur.steps;
      continue;
    }

    if (cur.steps <= 0) continue;

    for (const { dx, dy } of DIRS) {
      const nx = cur.gx + dx;
      const ny = cur.gy + dy;
      if (!inBounds(nx, ny, size)) continue;
      const tile = tiles[ny][nx];
      if (!isWalkable(tile)) continue;

      let nextSteps = cur.steps - getTileStepCost(tile);
      let nextMask = cur.mask;
      if (tile.safePoint) {
        const bit = 1 << tile.safePoint.id;
        const allowed = allowedMask === undefined || (allowedMask & bit) !== 0;
        if (allowed && (nextMask & bit) === 0) {
          nextMask |= bit;
          nextSteps += tile.safePoint.bonusSteps;
        }
      }
      if (tile.hasKey && (nextMask & KEY_BIT) === 0) {
        nextMask |= KEY_BIT;
      }

      // If stepping on mud/grass pushes steps to 0, still allow winning on Home (if unlocked)
      const isWinTile =
        nx === home.gx && ny === home.gy && (!requiresKey || (nextMask & KEY_BIT) !== 0);
      if (nextSteps < 0 && !isWinTile) continue;
      if (nextSteps === 0 && !isWinTile && !tile.safePoint) continue;

      if (nextSteps > (best.get(`${nx},${ny},${nextMask}`) ?? -1)) {
        best.set(`${nx},${ny},${nextMask}`, nextSteps);
        queue.push({ gx: nx, gy: ny, mask: nextMask, steps: nextSteps });
      }
    }
  }

  return maxAtHome;
}

/** Verifies whether ALL gifts can be collected while still reaching Home with >= 3 steps left. */
function solveWithAllGifts(
  tiles: MapTile[][],
  spawn: GridPoint,
  home: GridPoint,
  initialSteps: number,
  requiresKey: boolean,
  giftCoords: GridPoint[]
): number {
  if (giftCoords.length === 0) return solveOptimalRemaining(tiles, spawn, home, initialSteps, requiresKey);
  const size = tiles.length;
  const giftBitMap = new Map<string, number>();
  let allGiftsMask = 0;
  giftCoords.forEach((g, idx) => {
    const bit = 1 << (5 + idx);
    giftBitMap.set(keyOf(g.gx, g.gy), bit);
    allGiftsMask |= bit;
  });

  const best = new Map<string, number>();
  const queue: Array<{ gx: number; gy: number; mask: number; steps: number }> = [
    { gx: spawn.gx, gy: spawn.gy, mask: 0, steps: initialSteps },
  ];
  best.set(`${spawn.gx},${spawn.gy},0`, initialSteps);

  let maxAtHome = -1;
  let iterations = 0;

  while (queue.length > 0 && iterations < 35000) {
    iterations++;
    let bestIdx = 0;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i].steps > queue[bestIdx].steps) bestIdx = i;
    }
    const cur = queue.splice(bestIdx, 1)[0];
    const ck = `${cur.gx},${cur.gy},${cur.mask}`;
    if (cur.steps < (best.get(ck) ?? -1)) continue;

    if (
      cur.gx === home.gx &&
      cur.gy === home.gy &&
      (!requiresKey || (cur.mask & KEY_BIT) !== 0) &&
      (cur.mask & allGiftsMask) === allGiftsMask
    ) {
      if (cur.steps > maxAtHome) maxAtHome = cur.steps;
      continue;
    }
    if (cur.steps <= 0) continue;

    for (const { dx, dy } of DIRS) {
      const nx = cur.gx + dx;
      const ny = cur.gy + dy;
      if (!inBounds(nx, ny, size)) continue;
      const tile = tiles[ny][nx];
      if (!isWalkable(tile)) continue;

      let nextSteps = cur.steps - getTileStepCost(tile);
      let nextMask = cur.mask;
      if (tile.safePoint) {
        const bit = 1 << tile.safePoint.id;
        if ((nextMask & bit) === 0) {
          nextMask |= bit;
          nextSteps += tile.safePoint.bonusSteps;
        }
      }
      if (tile.hasKey && (nextMask & KEY_BIT) === 0) nextMask |= KEY_BIT;
      const gBit = giftBitMap.get(keyOf(nx, ny));
      if (gBit && (nextMask & gBit) === 0) nextMask |= gBit;

      const isWin =
        nx === home.gx &&
        ny === home.gy &&
        (!requiresKey || (nextMask & KEY_BIT) !== 0) &&
        (nextMask & allGiftsMask) === allGiftsMask;
      if (nextSteps < 0 && !isWin) continue;
      if (nextSteps === 0 && !isWin && !tile.safePoint) continue;

      const nk = `${nx},${ny},${nextMask}`;
      if (nextSteps > (best.get(nk) ?? -1)) {
        best.set(nk, nextSteps);
        queue.push({ gx: nx, gy: ny, mask: nextMask, steps: nextSteps });
      }
    }
  }

  return maxAtHome;
}

// --- LAYOUT BUILDERS ---

interface LayoutResult {
  spawn: GridPoint;
  home: GridPoint;
  bridges: GridPoint[];
  reserved: Set<string>;
  mountainClusters: number;
  mountainCount: number;
}

function buildMountainClusters(
  tiles: MapTile[][],
  size: number,
  reserved: Set<string>,
  targetClusters: number,
  minSize: number,
  maxSize: number
): { count: number; clusters: number } {
  let totalMountains = 0;
  let actualClusters = 0;

  const isFree = (gx: number, gy: number) =>
    inBounds(gx, gy, size) && tiles[gy][gx].terrain === 'grass' && !reserved.has(keyOf(gx, gy));

  for (let c = 0; c < targetClusters; c++) {
    let seed: GridPoint | null = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      const gx = randInt(0, size - 1);
      const gy = randInt(0, size - 1);
      if (!isFree(gx, gy)) continue;
      const nearM = DIRS.some(({ dx, dy }) => {
        const nx = gx + dx;
        const ny = gy + dy;
        return inBounds(nx, ny, size) && tiles[ny][nx].terrain === 'mountain';
      });
      if (nearM) continue;
      seed = { gx, gy };
      break;
    }
    if (!seed) continue;

    const desiredSize = randInt(minSize, maxSize);
    const cluster: GridPoint[] = [seed];
    const used = new Set<string>([keyOf(seed.gx, seed.gy)]);
    const frontier: GridPoint[] = [seed];

    while (cluster.length < desiredSize && frontier.length > 0) {
      const idx = Math.floor(Math.random() * frontier.length);
      const cur = frontier[idx];
      const nbs = DIRS.map(({ dx, dy }) => ({ gx: cur.gx + dx, gy: cur.gy + dy })).filter(
        (n) => isFree(n.gx, n.gy) && !used.has(keyOf(n.gx, n.gy))
      );
      if (nbs.length === 0) {
        frontier.splice(idx, 1);
        continue;
      }
      const next = pick(nbs);
      used.add(keyOf(next.gx, next.gy));
      cluster.push(next);
      frontier.push(next);
    }

    if (cluster.length >= 3) {
      actualClusters++;
      for (const p of cluster) {
        const t = tiles[p.gy][p.gx];
        t.terrain = 'mountain';
        t.clusterSize = cluster.length;
        t.elevation = 6 + Math.random() * 4;
        totalMountains++;
      }
    }
  }

  return { count: totalMountains, clusters: actualClusters };
}

function carveRiverTwin(tiles: MapTile[][], size: number, minHomeDist: number): LayoutResult | null {
  const horizontalFlow = Math.random() < 0.5;
  const path: GridPoint[] = [];

  let gx = horizontalFlow ? 0 : randInt(3, size - 4);
  let gy = horizontalFlow ? randInt(3, size - 4) : 0;
  const visited = new Set<string>([keyOf(gx, gy)]);
  path.push({ gx, gy });

  let steps = 0;
  while (steps < 36) {
    steps++;
    if (horizontalFlow ? gx === size - 1 : gy === size - 1) break;
    const candidates: Array<{ nx: number; ny: number; weight: number }> = [];
    for (const { dx, dy } of DIRS) {
      const nx = gx + dx;
      const ny = gy + dy;
      if (!inBounds(nx, ny, size) || visited.has(keyOf(nx, ny))) continue;
      if (horizontalFlow ? dx === -1 : dy === -1) continue;
      if (horizontalFlow && (ny < 2 || ny > size - 3)) continue;
      if (!horizontalFlow && (nx < 2 || nx > size - 3)) continue;
      let adj = 0;
      for (const d2 of DIRS) if (visited.has(keyOf(nx + d2.dx, ny + d2.dy))) adj++;
      if (adj > 1) continue;
      candidates.push({ nx, ny, weight: (horizontalFlow ? dx === 1 : dy === 1) ? 3.2 : 1.1 });
    }
    if (candidates.length === 0) {
      const nx = horizontalFlow ? gx + 1 : gx;
      const ny = horizontalFlow ? gy : gy + 1;
      if (!inBounds(nx, ny, size)) break;
      gx = nx;
      gy = ny;
    } else {
      const total = candidates.reduce((s, c) => s + c.weight, 0);
      let r = Math.random() * total;
      let chosen = candidates[candidates.length - 1];
      for (const c of candidates) {
        r -= c.weight;
        if (r <= 0) {
          chosen = c;
          break;
        }
      }
      gx = chosen.nx;
      gy = chosen.ny;
    }
    path.push({ gx, gy });
    visited.add(keyOf(gx, gy));
  }

  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    const prev = path[Math.max(0, i - 1)];
    const next = path[Math.min(path.length - 1, i + 1)];
    const len = Math.hypot(next.gx - prev.gx, next.gy - prev.gy) || 1;
    const t = tiles[p.gy][p.gx];
    t.terrain = 'river';
    t.elevation = -5;
    t.riverDirX = (next.gx - prev.gx) / len;
    t.riverDirY = (next.gy - prev.gy) / len;
    t.clusterSize = path.length;
  }

  const isStraight = (p: GridPoint) => {
    const n = tiles[p.gy - 1]?.[p.gx]?.terrain === 'river';
    const s = tiles[p.gy + 1]?.[p.gx]?.terrain === 'river';
    const w = tiles[p.gy]?.[p.gx - 1]?.terrain === 'river';
    const e = tiles[p.gy]?.[p.gx + 1]?.terrain === 'river';
    return (!n && !s && w && e) || (!w && !e && n && s);
  };
  const straightInterior = path.filter(
    (p) => p.gx > 0 && p.gy > 0 && p.gx < size - 1 && p.gy < size - 1 && isStraight(p)
  );
  const bridges: GridPoint[] = [];
  if (straightInterior.length >= 2) {
    const first = straightInterior[0];
    const far = straightInterior.filter((p) => manhattan(p, first) >= 3);
    const second = far.length > 0 ? far[far.length - 1] : straightInterior[straightInterior.length - 1];
    if (first.gx !== second.gx || first.gy !== second.gy) {
      bridges.push(first, second);
      tiles[first.gy][first.gx].bridge = true;
      tiles[second.gy][second.gx].bridge = true;
    }
  }
  if (bridges.length < 2) return null;

  const reserved = new Set<string>();
  for (const b of bridges) {
    reserved.add(keyOf(b.gx, b.gy));
    for (const d of DIRS) reserved.add(keyOf(b.gx + d.dx, b.gy + d.dy));
  }

  const sideA: GridPoint[] = [];
  const sideB: GridPoint[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (tiles[y][x].terrain !== 'grass') continue;
      const pos = horizontalFlow ? y : x;
      if (pos <= 2) sideA.push({ gx: x, gy: y });
      else if (pos >= size - 3) sideB.push({ gx: x, gy: y });
    }
  }
  if (!sideA.length || !sideB.length) return null;

  const swap = Math.random() < 0.5;
  const spawn = pick(swap ? sideB : sideA);
  const homePool = (swap ? sideA : sideB).filter((p) => manhattan(p, spawn) >= minHomeDist);
  const home = homePool.length ? pick(homePool) : pick(swap ? sideA : sideB);

  reserved.add(keyOf(spawn.gx, spawn.gy));
  reserved.add(keyOf(home.gx, home.gy));
  for (const d of DIRS) {
    reserved.add(keyOf(spawn.gx + d.dx, spawn.gy + d.dy));
    reserved.add(keyOf(home.gx + d.dx, home.gy + d.dy));
  }

  const mInfo = buildMountainClusters(tiles, size, reserved, 2, 3, 4);
  if (mInfo.clusters < 1) return null;

  return {
    spawn,
    home,
    bridges,
    reserved,
    mountainClusters: mInfo.clusters,
    mountainCount: mInfo.count,
  };
}

function buildIslandHub(tiles: MapTile[][], size: number): LayoutResult | null {
  // Central cozy grass island surrounded by a continuous diamond-loop river moat + 3 bridges!
  const riverRing: Array<[number, number]> = [
    // Top & bottom banks around center (3..6, 3..6)
    [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2],
    [7, 3], [7, 4], [7, 5], [7, 6], [7, 7],
    [6, 7], [5, 7], [4, 7], [3, 7], [2, 7],
    [2, 6], [2, 5], [2, 4], [2, 3],
  ];
  for (let i = 0; i < riverRing.length; i++) {
    const [gx, gy] = riverRing[i];
    const [nx, ny] = riverRing[(i + 1) % riverRing.length];
    const t = tiles[gy][gx];
    t.terrain = 'river';
    t.elevation = -5;
    t.riverDirX = nx - gx;
    t.riverDirY = ny - gy;
    t.clusterSize = riverRing.length;
  }

  // Place 3 distinct bridges (one missing side creates a great detour dilemma!)
  const flip = Math.random() < 0.5;
  const bridgeCoords: GridPoint[] = flip
    ? [
        { gx: 2, gy: 4 }, // West bridge
        { gx: 5, gy: 2 }, // North bridge
        { gx: 7, gy: 5 }, // East bridge
      ]
    : [
        { gx: 4, gy: 2 }, // North bridge
        { gx: 2, gy: 5 }, // West bridge
        { gx: 5, gy: 7 }, // South bridge
      ];

  const reserved = new Set<string>();
  for (const b of bridgeCoords) {
    tiles[b.gy][b.gx].bridge = true;
    reserved.add(keyOf(b.gx, b.gy));
    for (const d of DIRS) reserved.add(keyOf(b.gx + d.dx, b.gy + d.dy));
  }

  // Spawn & Home sit on opposite outer corners for rich multi-bridge planning!
  const spawn = flip ? { gx: 0, gy: 1 } : { gx: 1, gy: 0 };
  const home = flip ? { gx: 9, gy: 8 } : { gx: 8, gy: 9 };
  reserved.add(keyOf(spawn.gx, spawn.gy));
  reserved.add(keyOf(home.gx, home.gy));
  for (const d of DIRS) {
    reserved.add(keyOf(spawn.gx + d.dx, spawn.gy + d.dy));
    reserved.add(keyOf(home.gx + d.dx, home.gy + d.dy));
  }

  // Cute inner-island rock/tree feature
  const innerRocks: Array<[number, number]> = flip
    ? [[4, 4], [4, 5], [5, 5]]
    : [[5, 4], [4, 4], [5, 5]];
  for (const [gx, gy] of innerRocks) {
    if (!reserved.has(keyOf(gx, gy))) {
      tiles[gy][gx].terrain = 'mountain';
      tiles[gy][gx].clusterSize = innerRocks.length;
      tiles[gy][gx].elevation = 7 + Math.random() * 2;
    }
  }

  // Corner outer mountain accent
  const cornerM: Array<[number, number]> = flip
    ? [[0, 8], [1, 8], [0, 9]]
    : [[8, 0], [9, 0], [9, 1]];
  for (const [gx, gy] of cornerM) {
    if (!reserved.has(keyOf(gx, gy))) {
      tiles[gy][gx].terrain = 'mountain';
      tiles[gy][gx].clusterSize = cornerM.length;
      tiles[gy][gx].elevation = 7 + Math.random() * 2;
    }
  }

  // Ensure outer path from east/south bridge to Home is clear
  return {
    spawn,
    home,
    bridges: bridgeCoords,
    reserved,
    mountainClusters: 2,
    mountainCount: innerRocks.length + cornerM.length,
  };
}

function buildMountainMaze(tiles: MapTile[][], size: number): LayoutResult | null {
  // Dramatic twisting mountain ridges forming S-corridors with NO river!
  const variant = Math.random() < 0.5;
  const reserved = new Set<string>();
  const spawn = variant ? { gx: 0, gy: 1 } : { gx: 1, gy: 0 };
  const home = variant ? { gx: 9, gy: 8 } : { gx: 8, gy: 9 };
  reserved.add(keyOf(spawn.gx, spawn.gy));
  reserved.add(keyOf(home.gx, home.gy));
  for (const d of DIRS) {
    reserved.add(keyOf(spawn.gx + d.dx, spawn.gy + d.dy));
    reserved.add(keyOf(home.gx + d.dx, home.gy + d.dy));
  }

  const ridgeA: Array<[number, number]> = variant
    ? [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5]]
    : [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2]];
  const ridgeB: Array<[number, number]> = variant
    ? [[5, 3], [5, 4], [5, 5], [5, 6], [5, 7], [5, 8]]
    : [[3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5]];
  const ridgeC: Array<[number, number]> = variant
    ? [[7, 1], [8, 1], [7, 2], [8, 2]]
    : [[1, 7], [1, 8], [2, 7], [2, 8]];

  let count = 0;
  for (const [gx, gy] of [...ridgeA, ...ridgeB, ...ridgeC]) {
    if (inBounds(gx, gy, size) && !reserved.has(keyOf(gx, gy))) {
      tiles[gy][gx].terrain = 'mountain';
      tiles[gy][gx].clusterSize = 4;
      tiles[gy][gx].elevation = 8 + Math.random() * 3;
      count++;
    }
  }

  // Add slight randomness: open a mid-gap on ridgeA or ridgeB for alternate route!
  const openGap = variant ? { gx: 2, gy: randInt(2, 3) } : { gx: randInt(2, 3), gy: 2 };
  if (tiles[openGap.gy][openGap.gx].terrain === 'mountain') {
    tiles[openGap.gy][openGap.gx].terrain = 'grass';
    tiles[openGap.gy][openGap.gx].elevation = 0;
    count--;
  }
  const openGap2 = variant ? { gx: 5, gy: randInt(4, 5) } : { gx: randInt(4, 5), gy: 5 };
  if (tiles[openGap2.gy][openGap2.gx].terrain === 'mountain') {
    tiles[openGap2.gy][openGap2.gx].terrain = 'grass';
    tiles[openGap2.gy][openGap2.gx].elevation = 0;
    count--;
  }

  return {
    spawn,
    home,
    bridges: [],
    reserved,
    mountainClusters: 3,
    mountainCount: count,
  };
}

function buildDenseForest(tiles: MapTile[][], size: number): LayoutResult | null {
  // Lush woodland splitting the 10x10 board into 3 twisting green lanes!
  const flip = Math.random() < 0.5;
  const spawn = flip ? { gx: 0, gy: 4 } : { gx: 4, gy: 0 };
  const home = flip ? { gx: 9, gy: 5 } : { gx: 5, gy: 9 };
  const reserved = new Set<string>();
  reserved.add(keyOf(spawn.gx, spawn.gy));
  reserved.add(keyOf(home.gx, home.gy));
  for (const d of DIRS) {
    reserved.add(keyOf(spawn.gx + d.dx, spawn.gy + d.dy));
    reserved.add(keyOf(home.gx + d.dx, home.gy + d.dy));
  }

  // Two symmetric woodland groves separating top, mid, and bottom lanes
  const groveA: Array<[number, number]> = flip
    ? [[2, 2], [3, 2], [4, 2], [5, 2], [3, 3], [4, 3]]
    : [[2, 2], [2, 3], [2, 4], [2, 5], [3, 3], [3, 4]];
  const groveB: Array<[number, number]> = flip
    ? [[4, 6], [5, 6], [6, 6], [7, 6], [5, 7], [6, 7]]
    : [[6, 4], [6, 5], [6, 6], [6, 7], [7, 5], [7, 6]];

  let mCount = 0;
  for (const [gx, gy] of [...groveA, ...groveB]) {
    if (!inBounds(gx, gy, size) || reserved.has(keyOf(gx, gy))) continue;
    tiles[gy][gx].terrain = (gx + gy) % 3 === 0 ? 'mountain' : 'tree';
    if (tiles[gy][gx].terrain === 'mountain') {
      tiles[gy][gx].clusterSize = 3;
      tiles[gy][gx].elevation = 7;
      mCount++;
    }
  }

  // Scatter additional grove blockers off the outer lanes
  const extraTrees: Array<[number, number]> = flip
    ? [[7, 1], [8, 2], [1, 7], [2, 8], [6, 4]]
    : [[1, 7], [2, 8], [7, 1], [8, 2], [4, 6]];
  for (const [gx, gy] of extraTrees) {
    if (inBounds(gx, gy, size) && tiles[gy][gx].terrain === 'grass' && !reserved.has(keyOf(gx, gy))) {
      tiles[gy][gx].terrain = 'tree';
    }
  }

  return {
    spawn,
    home,
    bridges: [],
    reserved,
    mountainClusters: mCount > 0 ? 2 : 0,
    mountainCount: mCount,
  };
}

function tryPlacePatrolWolf(
  tiles: MapTile[][],
  spawn: GridPoint,
  home: GridPoint,
  forbiddenKeys: Set<string>,
  size: number
): PatrolWolfData | null {
  // Search clean contiguous horizontal or vertical 3–4 tile walkable segments away from Spawn/Home
  const segments: GridPoint[][] = [];
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      for (const { dx, dy } of [{ dx: 1, dy: 0 }, { dx: 0, dy: 1 }]) {
        const len = 4;
        const seg: GridPoint[] = [];
        let ok = true;
        for (let i = 0; i < len; i++) {
          const px = x + dx * i;
          const py = y + dy * i;
          if (!inBounds(px, py, size)) {
            ok = false;
            break;
          }
          const t = tiles[py][px];
          if (t.terrain !== 'grass' && t.terrain !== 'bush') {
            ok = false;
            break;
          }
          if (t.bridge || t.isStart || t.isHome || t.hasKey || t.hasGift || t.safePoint) {
            ok = false;
            break;
          }
          if (manhattan({ gx: px, gy: py }, spawn) <= 2 || manhattan({ gx: px, gy: py }, home) <= 1) {
            ok = false;
            break;
          }
          if (forbiddenKeys.has(keyOf(px, py))) {
            ok = false;
            break;
          }
          seg.push({ gx: px, gy: py });
        }
        if (ok) segments.push(seg);
      }
    }
  }
  if (segments.length === 0) return null;

  const seg = pick(segments);
  // Guarantee at least 1 stealth bush right beside or on the patrol corridor!
  let bushNear = false;
  for (const p of seg) {
    for (const d of DIRS) {
      const nx = p.gx + d.dx;
      const ny = p.gy + d.dy;
      if (inBounds(nx, ny, size) && tiles[ny][nx].terrain === 'bush') {
        bushNear = true;
        break;
      }
    }
    if (bushNear) break;
  }
  if (!bushNear) {
    for (const p of seg) {
      const spot = DIRS.map((d) => ({ gx: p.gx + d.dx, gy: p.gy + d.dy })).find(
        (n) =>
          inBounds(n.gx, n.gy, size) &&
          tiles[n.gy][n.gx].terrain === 'grass' &&
          !tiles[n.gy][n.gx].isStart &&
          !tiles[n.gy][n.gx].isHome &&
          !tiles[n.gy][n.gx].safePoint &&
          !tiles[n.gy][n.gx].hasKey &&
          !tiles[n.gy][n.gx].hasGift
      );
      if (spot) {
        tiles[spot.gy][spot.gx].terrain = 'bush';
        break;
      }
    }
  }

  // Start wolf at the end farthest from Spawn for fair sightline on turn 1
  const startAtEnd = manhattan(seg[seg.length - 1], spawn) >= manhattan(seg[0], spawn);
  const startIdx = startAtEnd ? seg.length - 1 : 0;
  const dir: 1 | -1 = startAtEnd ? -1 : 1;
  const startPt = seg[startIdx];
  const nextPt = seg[startIdx + dir] ?? startPt;
  const lookDX = nextPt.gx - startPt.gx;
  const lookDY = nextPt.gy - startPt.gy;
  const sdx = lookDX - lookDY;

  return {
    id: 0,
    path: seg,
    index: startIdx,
    dir,
    gx: startPt.gx,
    gy: startPt.gy,
    fromGX: startPt.gx,
    fromGY: startPt.gy,
    toGX: startPt.gx,
    toGY: startPt.gy,
    moveTimer: 0,
    facing: sdx >= 0 ? 1 : -1,
    lookDX,
    lookDY,
  };
}

function tryBuildCandidateMap(level: number): TileMapData | null {
  const cfg = getLevelConfig(level);
  const size = MAP_SIZE;
  const tiles = createEmptyGrid(size);

  let layout: LayoutResult | null = null;
  if (cfg.layoutType === 'river_twin') {
    layout = carveRiverTwin(tiles, size, cfg.minHomeDist);
  } else if (cfg.layoutType === 'island_hub') {
    layout = buildIslandHub(tiles, size);
  } else if (cfg.layoutType === 'mountain_maze') {
    layout = buildMountainMaze(tiles, size);
  } else {
    layout = buildDenseForest(tiles, size);
  }
  if (!layout) return null;

  const { spawn, home, bridges, reserved } = layout;
  tiles[spawn.gy][spawn.gx].isStart = true;
  tiles[spawn.gy][spawn.gx].terrain = 'grass';
  tiles[home.gy][home.gx].isHome = true;
  tiles[home.gy][home.gx].terrain = 'grass';

  const route1 = findGridPath(tiles, spawn, home);
  if (route1.length < 8) return null;
  const pen1 = new Set(route1.map((p) => keyOf(p.gx, p.gy)));
  const route2 = findGridPath(tiles, spawn, home, pen1);
  if (route2.length < 8) return null;

  const routeProtect = new Set<string>([
    ...route1.map((p) => keyOf(p.gx, p.gy)),
    ...route2.map((p) => keyOf(p.gx, p.gy)),
  ]);

  // Add fragile bridges on river layouts when requested (1–2 bridges crack after 1 crossing!)
  let fragileBridgeCount = 0;
  if (cfg.wantFragileBridge && bridges.length >= 2) {
    const pickCount = bridges.length >= 3 ? randInt(1, 2) : 1;
    const shuffled = [...bridges].sort(() => Math.random() - 0.5);
    for (let i = 0; i < pickCount; i++) {
      tiles[shuffled[i].gy][shuffled[i].gx].fragileBridge = true;
      fragileBridgeCount++;
    }
  }

  // Add organic random trees off both main routes (fewer on dense_forest since trees are already placed)
  const treeTarget =
    cfg.layoutType === 'dense_forest' ? randInt(2, 4) : cfg.layoutType === 'island_hub' ? randInt(4, 6) : randInt(6, 10);
  const freeTrees: GridPoint[] = [];
  for (let gy = 0; gy < size; gy++) {
    for (let gx = 0; gx < size; gx++) {
      const k = keyOf(gx, gy);
      if (tiles[gy][gx].terrain !== 'grass' || reserved.has(k) || routeProtect.has(k)) continue;
      freeTrees.push({ gx, gy });
    }
  }
  freeTrees.sort(() => Math.random() - 0.5);
  for (let i = 0; i < Math.min(treeTarget, freeTrees.length); i++) {
    tiles[freeTrees[i].gy][freeTrees[i].gx].terrain = 'tree';
  }

  // Add mud patches (cost 2 steps per tile!) deliberately along route1 shortcut or near forks
  let mudCount = 0;
  if (cfg.wantMud) {
    const mudCandidates = route1.filter((p) => {
      const t = tiles[p.gy][p.gx];
      return t.terrain === 'grass' && !t.bridge && !t.isStart && !t.isHome;
    });
    const mudTarget = Math.min(randInt(2, 4), Math.max(2, mudCandidates.length));
    const pickedMud = [...mudCandidates].sort(() => Math.random() - 0.5).slice(0, mudTarget);
    for (const mp of pickedMud) {
      tiles[mp.gy][mp.gx].terrain = 'mud';
      mudCount++;
    }
    // Add 1–2 extra mud tiles nearby to look cohesive
    if (mudCount > 0) {
      const extraMud: GridPoint[] = [];
      for (const mp of pickedMud) {
        for (const d of DIRS) {
          const nx = mp.gx + d.dx;
          const ny = mp.gy + d.dy;
          if (
            inBounds(nx, ny, size) &&
            tiles[ny][nx].terrain === 'grass' &&
            !tiles[ny][nx].isStart &&
            !tiles[ny][nx].isHome &&
            !tiles[ny][nx].bridge
          ) {
            extraMud.push({ gx: nx, gy: ny });
          }
        }
      }
      if (extraMud.length > 0 && mudCount < 5) {
        const em = pick(extraMud);
        tiles[em.gy][em.gx].terrain = 'mud';
        mudCount++;
      }
    }
  }

  // Bushes (serve as cozy props AND stealth hiding spots against patrol wolves!)
  let bushCount = 0;
  const bushChance = cfg.wantPatrolWolf ? 0.22 : 0.14;
  for (let gy = 0; gy < size; gy++) {
    for (let gx = 0; gx < size; gx++) {
      const k = keyOf(gx, gy);
      if (tiles[gy][gx].terrain !== 'grass' || reserved.has(k)) continue;
      if (Math.random() < bushChance) {
        tiles[gy][gx].terrain = 'bush';
        bushCount++;
      }
    }
  }

  // Compute routes again AFTER mud is placed so Dijkstra sees real weighted costs!
  const wRoute1 = findGridPath(tiles, spawn, home);
  if (wRoute1.length === 0) return null;
  const wPen1 = new Set(wRoute1.map((p) => keyOf(p.gx, p.gy)));
  const wRoute2 = findGridPath(tiles, spawn, home, wPen1);
  if (wRoute2.length === 0) return null;
  const wPen2 = new Set(wRoute2.map((p) => keyOf(p.gx, p.gy)));

  const directDistance = pathStepCost(tiles, wRoute1);
  if (directDistance < 9) return null;

  const distToHomeOf = (p: GridPoint) => minStepDist(tiles, p, home);
  const distFromSpawnOf = (p: GridPoint) => minStepDist(tiles, spawn, p);

  // Place optional Golden Key (off direct line, distToHome >= 4)
  let keyCoord: GridPoint | null = null;
  if (cfg.wantKey) {
    const keyCandidates: GridPoint[] = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const t = tiles[y][x];
        if ((t.terrain !== 'grass' && t.terrain !== 'bush') || t.bridge || t.isStart || t.isHome) continue;
        const p = { gx: x, gy: y };
        const dH = distToHomeOf(p);
        const dS = distFromSpawnOf(p);
        if (dH >= 4 && dH <= 14 && dS >= 3 && dS <= 10) {
          keyCandidates.push(p);
        }
      }
    }
    // Prefer off-route or route2 so player genuinely detours!
    const offDirect = keyCandidates.filter((p) => !wPen1.has(keyOf(p.gx, p.gy)));
    const pool = offDirect.length > 0 ? offDirect : keyCandidates;
    if (pool.length === 0) return null;
    keyCoord = pick(pool);
    tiles[keyCoord.gy][keyCoord.gx].terrain = 'grass';
    tiles[keyCoord.gy][keyCoord.gx].hasKey = true;
  }

  // Place 4 focused Safe Points across the 2 distinct routes (distToHome >= 4, strictly bonus < distToHome!)
  const validSP = (p: GridPoint) => {
    const t = tiles[p.gy][p.gx];
    if (t.bridge || t.isStart || t.isHome || t.safePoint || t.hasKey) return false;
    if (t.terrain !== 'grass' && t.terrain !== 'bush') return false;
    return distToHomeOf(p) >= 4;
  };

  let r1Only = wRoute1.filter((p) => validSP(p) && !wPen2.has(keyOf(p.gx, p.gy)));
  let r2Only = wRoute2.filter((p) => validSP(p) && !wPen1.has(keyOf(p.gx, p.gy)));
  // On dense_forest/mountain_maze, fall back gently to all valid tiles along routes if exclusive segments are tight
  if (r1Only.length < 2) r1Only = wRoute1.filter(validSP);
  if (r2Only.length < 2) r2Only = wRoute2.filter((p) => validSP(p) && !r1Only.some((q) => q.gx === p.gx && q.gy === p.gy));
  if (r1Only.length < 2 || r2Only.length < 2) return null;

  let initialSteps = cfg.preferredInitialSteps;

  const pickPair = (pool: GridPoint[], maxFirst: number): [GridPoint, GridPoint] | null => {
    const early = pool.filter((p) => {
      const ds = distFromSpawnOf(p);
      return ds >= 2 && ds <= maxFirst;
    });
    if (!early.length) return null;
    for (const first of [...early].sort(() => Math.random() - 0.5)) {
      const late = pool.filter((p) => manhattan(first, p) >= 2 && distToHomeOf(p) >= 4);
      if (late.length) return [first, pick(late)];
    }
    return null;
  };

  let r1Pair = pickPair(r1Only, initialSteps);
  let r2Pair = pickPair(r2Only, initialSteps);
  if ((!r1Pair || !r2Pair) && initialSteps < 7) {
    const bumped = initialSteps + 1;
    const a1 = pickPair(r1Only, bumped);
    const a2 = pickPair(r2Only, bumped);
    if (a1 && a2 && bumped < directDistance - 1) {
      initialSteps = bumped;
      r1Pair = a1;
      r2Pair = a2;
    }
  }
  if (!r1Pair || !r2Pair) return null;

  // Enforce clean separation between the two route pairs
  let minCross = Infinity;
  for (const a of r1Pair) for (const b of r2Pair) minCross = Math.min(minCross, manhattan(a, b));
  if (minCross < 3) return null;

  // Place Safe Points with IDs 0,1 = Route 1; IDs 2,3 = Route 2
  const allCoords = [r1Pair[0], r1Pair[1], r2Pair[0], r2Pair[1]];
  const maskR1 = (1 << 0) | (1 << 1);
  const maskR2 = (1 << 2) | (1 << 3);
  const route2IsBest = Math.random() < 0.55;
  const bestMask = route2IsBest ? maskR2 : maskR1;
  const decoyMask = route2IsBest ? maskR1 : maskR2;
  const bestIds = route2IsBest ? [2, 3] : [0, 1];
  const decoyIds = route2IsBest ? [0, 1] : [2, 3];

  const safePointsList: TileMapData['safePoints'] = [];
  allCoords.forEach((pt, idx) => {
    const t = tiles[pt.gy][pt.gx];
    t.terrain = 'grass';
    t.safePoint = { id: idx, bonusSteps: 3, collected: false, collectAnim: 0 };
    safePointsList.push({ id: idx, gx: pt.gx, gy: pt.gy, bonusSteps: 3 });
  });

  const maxBonusFor = (id: number) => {
    const sp = safePointsList[id];
    const d = distToHomeOf({ gx: sp.gx, gy: sp.gy });
    return Math.min(8, d - 1);
  };
  const setBonus = (id: number, val: number) => {
    safePointsList[id].bonusSteps = val;
    tiles[safePointsList[id].gy][safePointsList[id].gx].safePoint!.bonusSteps = val;
  };

  // Seed & tune winning route so 5 <= optBest <= targetOptMax (<= 7!)
  const bestMax0 = maxBonusFor(bestIds[0]);
  const bestMax1 = maxBonusFor(bestIds[1]);
  if (bestMax0 < 2 || bestMax1 < 2) return null;

  // On key maps, allow slightly more generous total budget while keeping every SP < distToHome
  let b0 = Math.min(bestMax0, Math.max(3, randInt(4, 6)));
  let b1 = Math.min(bestMax1, Math.max(3, randInt(4, 6)));
  setBonus(bestIds[0], b0);
  setBonus(bestIds[1], b1);

  const decoyMax0 = maxBonusFor(decoyIds[0]);
  const decoyMax1 = maxBonusFor(decoyIds[1]);
  if (decoyMax0 < 2 || decoyMax1 < 1) return null;
  let d0 = Math.min(decoyMax0, Math.max(2, randInt(3, 5)));
  let d1 = Math.min(decoyMax1, Math.max(2, randInt(3, 4)));
  setBonus(decoyIds[0], d0);
  setBonus(decoyIds[1], d1);

  const evalBest = () =>
    cfg.wantKey
      ? solveOptimalRemaining(tiles, spawn, home, initialSteps, true)
      : solveOptimalRemaining(tiles, spawn, home, initialSteps, false, bestMask);

  const targetBest = randInt(5, cfg.targetOptMax);
  let optBest = evalBest();

  for (let iter = 0; iter < 18; iter++) {
    if (optBest === targetBest) break;
    if (optBest < targetBest) {
      const can0 = b0 < bestMax0;
      const can1 = b1 < bestMax1;
      if (can0 && (!can1 || b0 <= b1)) {
        b0++;
        setBonus(bestIds[0], b0);
      } else if (can1) {
        b1++;
        setBonus(bestIds[1], b1);
      } else if (cfg.wantKey && d0 < decoyMax0) {
        d0++;
        setBonus(decoyIds[0], d0);
      } else if (cfg.wantKey && d1 < decoyMax1) {
        d1++;
        setBonus(decoyIds[1], d1);
      } else {
        break;
      }
    } else {
      const can0 = b0 > 2;
      const can1 = b1 > 2;
      if (can0 && (!can1 || b0 >= b1)) {
        b0--;
        setBonus(bestIds[0], b0);
      } else if (can1) {
        b1--;
        setBonus(bestIds[1], b1);
      } else {
        break;
      }
    }
    optBest = evalBest();
  }

  let optAll = solveOptimalRemaining(tiles, spawn, home, initialSteps, cfg.wantKey);
  if (optAll < 5 || optAll > cfg.targetOptMax || optAll > 7) {
    // Allow slight bump if key detour is genuinely long (capped <= 7!)
    if (!(cfg.wantKey && optAll >= 3 && optAll <= 7)) return null;
  }

  // On non-key maps, enforce our strict two-route choice rule (no zig-zag farming!)
  if (!cfg.wantKey) {
    let optDecoy = solveOptimalRemaining(tiles, spawn, home, initialSteps, false, decoyMask);
    for (let iter = 0; iter < 16; iter++) {
      const decoyOk = optDecoy <= cfg.decoyMax && optBest - optDecoy >= 2;
      const noCheat = optAll === optBest && optAll <= cfg.targetOptMax;
      if (decoyOk && noCheat) break;
      if (d1 > 1 && d1 >= d0) {
        d1--;
        setBonus(decoyIds[1], d1);
      } else if (d0 > 2) {
        d0--;
        setBonus(decoyIds[0], d0);
      } else {
        break;
      }
      optDecoy = solveOptimalRemaining(tiles, spawn, home, initialSteps, false, decoyMask);
      optAll = solveOptimalRemaining(tiles, spawn, home, initialSteps, false);
    }
    if (optBest < 5 || optAll < 5 || optAll > 7 || optAll !== optBest || optDecoy > cfg.decoyMax || optBest - optDecoy < 2) return null;
  }

  // Final hard Safe Point invariant: distToHome >= 4 AND 1 <= bonusSteps < distToHome
  for (const sp of safePointsList) {
    const d = distToHomeOf({ gx: sp.gx, gy: sp.gy });
    if (d < 4 || sp.bonusSteps >= d || sp.bonusSteps < 1) return null;
  }

  // Place 2 collectible gifts (strawberry basket / flower for Mom) for gift-based 3-star goal!
  const giftCoords: GridPoint[] = [];
  if (cfg.wantGifts) {
    const giftCandidates: GridPoint[] = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const t = tiles[y][x];
        if (
          (t.terrain !== 'grass' && t.terrain !== 'bush') ||
          t.isStart ||
          t.isHome ||
          t.safePoint ||
          t.hasKey ||
          t.bridge
        ) {
          continue;
        }
        giftCandidates.push({ gx: x, gy: y });
      }
    }
    giftCandidates.sort(() => Math.random() - 0.5);
    const giftPool = giftCandidates.filter(
      (p) => manhattan(p, spawn) >= 2 && manhattan(p, home) >= 2
    );
    // Pick 2 separated gifts that keep ALL gifts + Home >= 3 steps remaining!
    let foundPair = false;
    for (let i = 0; i < Math.min(giftPool.length, 18) && !foundPair; i++) {
      const g1 = giftPool[i];
      for (let j = i + 1; j < Math.min(giftPool.length, 24); j++) {
        const g2 = giftPool[j];
        if (manhattan(g1, g2) < 3) continue;
        const rem = solveWithAllGifts(tiles, spawn, home, initialSteps, cfg.wantKey, [g1, g2]);
        if (rem >= 3) {
          giftCoords.push(g1, g2);
          tiles[g1.gy][g1.gx].hasGift = true;
          tiles[g1.gy][g1.gx].giftKind = 'berry';
          tiles[g2.gy][g2.gx].hasGift = true;
          tiles[g2.gy][g2.gx].giftKind = 'flower';
          foundPair = true;
          break;
        }
      }
    }
    if (!foundPair) return null;
  }

  // Place patrol wolf (if enabled) with guaranteed stealth bushes nearby
  const patrolWolves: PatrolWolfData[] = [];
  if (cfg.wantPatrolWolf) {
    const wolf = tryPlacePatrolWolf(tiles, spawn, home, new Set(), size);
    if (wolf) {
      patrolWolves.push(wolf);
    } else if (level >= 5) {
      return null;
    }
  }

  // Initial fog reveal around Spawn
  if (cfg.fogEnabled) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (Math.hypot(x - spawn.gx, y - spawn.gy) <= 2.75) {
          tiles[y][x].explored = true;
        }
      }
    }
  }

  let riverCount = 0;
  let treeCount = 0;
  let actualMud = 0;
  let actualBush = 0;
  for (let gy = 0; gy < size; gy++) {
    for (let gx = 0; gx < size; gx++) {
      const t = tiles[gy][gx];
      if (t.terrain === 'river') riverCount++;
      if (t.terrain === 'tree') treeCount++;
      if (t.terrain === 'mud') actualMud++;
      if (t.terrain === 'bush') actualBush++;
    }
  }

  return {
    level,
    difficulty: cfg.difficulty,
    layoutType: cfg.layoutType,
    layoutLabel: LAYOUT_LABELS[cfg.layoutType],
    size,
    tiles,
    spawn,
    home,
    initialSteps,
    optimalRemaining: optAll,
    directDistance,
    routeCount: 2,
    safePoints: safePointsList,
    requiresKey: cfg.wantKey,
    fogEnabled: cfg.fogEnabled,
    giftsTotal: giftCoords.length,
    patrolWolves,
    mudCount: actualMud,
    fragileBridgeCount,
    riverCount,
    mountainCount: layout.mountainCount,
    mountainClusters: layout.mountainClusters,
    treeCount,
    bushCount: actualBush,
  };
}

function buildFallbackMap(level: number): TileMapData {
  const cfg = getLevelConfig(level);
  const size = MAP_SIZE;
  const tiles = createEmptyGrid(size);

  const riverCoords: Array<[number, number]> = [
    [0, 4], [1, 4], [2, 4], [3, 4], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [7, 4], [8, 4], [9, 4],
  ];
  for (const [gx, gy] of riverCoords) {
    const t = tiles[gy][gx];
    t.terrain = 'river';
    t.elevation = -5;
    t.riverDirX = 1;
    t.riverDirY = 0;
    t.clusterSize = riverCoords.length;
  }
  tiles[4][2].bridge = true;
  tiles[4][8].bridge = true;
  if (cfg.wantFragileBridge) tiles[4][2].fragileBridge = true;

  const m1: Array<[number, number]> = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const m2: Array<[number, number]> = [[5, 8], [6, 8], [5, 9], [6, 9]];
  for (const [gx, gy] of [...m1, ...m2]) {
    tiles[gy][gx].terrain = 'mountain';
    tiles[gy][gx].clusterSize = 4;
    tiles[gy][gx].elevation = 8;
  }

  const trees: Array<[number, number]> = [[4, 1], [5, 2], [9, 1], [1, 7], [2, 8], [8, 7], [7, 2]];
  for (const [gx, gy] of trees) tiles[gy][gx].terrain = 'tree';

  const bushes: Array<[number, number]> = [[3, 1], [6, 2], [6, 6], [9, 8]];
  for (const [gx, gy] of bushes) tiles[gy][gx].terrain = 'bush';

  const spawn = { gx: 1, gy: 2 };
  const home = { gx: 8, gy: 8 };
  tiles[spawn.gy][spawn.gx].isStart = true;
  tiles[home.gy][home.gx].isHome = true;

  const rawSPs = [
    { id: 0, gx: 2, gy: 5, bonusSteps: 8 },
    { id: 1, gx: 3, gy: 7, bonusSteps: 5 },
    { id: 2, gx: 6, gy: 3, bonusSteps: 5 },
    { id: 3, gx: 8, gy: 3, bonusSteps: level >= 4 ? 3 : 4 },
  ];
  const sps = rawSPs.map((sp) => {
    const d = minStepDist(tiles, { gx: sp.gx, gy: sp.gy }, home);
    return { ...sp, bonusSteps: Math.min(sp.bonusSteps, Math.max(1, d - 1)) };
  });
  for (const sp of sps) {
    tiles[sp.gy][sp.gx].terrain = 'grass';
    tiles[sp.gy][sp.gx].safePoint = {
      id: sp.id,
      bonusSteps: sp.bonusSteps,
      collected: false,
      collectAnim: 0,
    };
  }

  const initialSteps = 6;
  const optimalRemaining = solveOptimalRemaining(tiles, spawn, home, initialSteps, false);
  const directDistance = minStepDist(tiles, spawn, home);

  return {
    level,
    difficulty: cfg.difficulty,
    layoutType: 'river_twin',
    layoutLabel: LAYOUT_LABELS.river_twin,
    size,
    tiles,
    spawn,
    home,
    initialSteps,
    optimalRemaining,
    directDistance,
    routeCount: 2,
    safePoints: sps,
    requiresKey: false,
    fogEnabled: false,
    giftsTotal: 0,
    patrolWolves: [],
    mudCount: 0,
    fragileBridgeCount: cfg.wantFragileBridge ? 1 : 0,
    riverCount: riverCoords.length,
    mountainCount: m1.length + m2.length,
    mountainClusters: 2,
    treeCount: trees.length,
    bushCount: bushes.length,
  };
}

export function generateTileMap(level = 1): TileMapData {
  for (let attempt = 0; attempt < 260; attempt++) {
    const candidate = tryBuildCandidateMap(level);
    if (candidate) return candidate;
  }
  return buildFallbackMap(level);
}

export function cloneMapData(map: TileMapData): TileMapData {
  return {
    ...map,
    spawn: { ...map.spawn },
    home: { ...map.home },
    safePoints: map.safePoints.map((s) => ({ ...s })),
    patrolWolves: map.patrolWolves.map((w) => ({
      ...w,
      path: w.path.map((p) => ({ ...p })),
    })),
    tiles: map.tiles.map((row) =>
      row.map((t) => ({
        ...t,
        bridgeBroken: false,
        keyCollected: false,
        giftCollected: false,
        explored: map.fogEnabled
          ? Math.hypot(t.gx - map.spawn.gx, t.gy - map.spawn.gy) <= 2.75
          : false,
        rustle: 0,
        rustleVel: 0,
        safePoint: t.safePoint ? { ...t.safePoint, collected: false, collectAnim: 0 } : null,
      }))
    ),
  };
}

export function computeStars(
  remainingSteps: number,
  giftsCollected = 0,
  giftsTotal = 0
): 1 | 2 | 3 {
  if (giftsTotal > 0) {
    const allGifts = giftsCollected >= giftsTotal;
    if (allGifts && remainingSteps >= 3) return 3;
    if (allGifts || remainingSteps >= 3) return 2;
    return 1;
  }
  if (remainingSteps >= 5) return 3;
  if (remainingSteps >= 3) return 2;
  return 1;
}
