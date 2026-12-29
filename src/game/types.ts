export type CharacterAnimState = 'idle' | 'walk';

export type GamePhase = 'playing' | 'wolf_attack' | 'lost' | 'won';

export type TimeOfDay = 'day' | 'sunset';

export type HairStyle = 'pigtails' | 'bob';

export type TileTerrain = 'grass' | 'river' | 'mountain' | 'tree' | 'bush' | 'mud';

export type MapLayoutType = 'river_twin' | 'mountain_maze' | 'island_hub' | 'dense_forest';

export const LAYOUT_LABELS: Record<MapLayoutType, string> = {
  river_twin: 'Sông 2 cầu',
  mountain_maze: 'Mê cung núi',
  island_hub: 'Đảo 3 cầu',
  dense_forest: 'Rừng 3 ngả',
};

export type DifficultyLabel = 'Dễ' | 'Trung bình' | 'Khó' | 'Thử thách';

export type GameMode = 'normal' | 'quick';

export type WinReason = 'home' | 'dad' | null;

export type LossReason = 'steps' | 'patrol' | 'siege' | null;

export interface SafePointData {
  id: number;
  bonusSteps: number;
  collected: boolean;
  collectAnim: number;
}

export interface MapTile {
  gx: number;
  gy: number;
  terrain: TileTerrain;
  variant: number;
  elevation: number;
  bridge: boolean;
  fragileBridge: boolean;
  bridgeBroken: boolean;
  isStart: boolean;
  isHome: boolean;
  safePoint: SafePointData | null;
  hasKey: boolean;
  keyCollected: boolean;
  hasGift: boolean;
  giftKind: 'berry' | 'flower';
  giftCollected: boolean;
  explored: boolean;
  clusterSize: number;
  riverDirX: number;
  riverDirY: number;
  rustle: number;
  rustleVel: number;
}

export interface GridPoint {
  gx: number;
  gy: number;
}

export interface PatrolWolfData {
  id: number;
  path: GridPoint[];
  index: number;
  dir: 1 | -1;
  gx: number;
  gy: number;
  fromGX: number;
  fromGY: number;
  toGX: number;
  toGY: number;
  moveTimer: number;
  facing: 1 | -1;
  lookDX: number;
  lookDY: number;
}

export interface HunterWolfData {
  id: number;
  gx: number;
  gy: number;
  fromGX: number;
  fromGY: number;
  toGX: number;
  toGY: number;
  moveTimer: number;
  facing: 1 | -1;
  confused: boolean;
  paused: boolean;
}

export interface MeatBaitState {
  active: boolean;
  gx: number;
  gy: number;
  fromGX: number;
  fromGY: number;
  throwProgress: number;
}

export interface TileMapData {
  level: number;
  difficulty: DifficultyLabel;
  layoutType: MapLayoutType;
  layoutLabel: string;
  size: number;
  tiles: MapTile[][];
  spawn: GridPoint;
  home: GridPoint;
  initialSteps: number;
  optimalRemaining: number;
  directDistance: number;
  routeCount: number;
  safePoints: Array<{ id: number; gx: number; gy: number; bonusSteps: number }>;
  requiresKey: boolean;
  fogEnabled: boolean;
  giftsTotal: number;
  patrolWolves: PatrolWolfData[];
  mudCount: number;
  fragileBridgeCount: number;
  riverCount: number;
  mountainCount: number;
  mountainClusters: number;
  treeCount: number;
  bushCount: number;
}

export interface OutfitPalette {
  id: string;
  label: string;
  swatch: string;
  cape: string;
  capeShade: string;
  capeHighlight: string;
  dress: string;
  ribbon: string;
  shoe: string;
  hair: string;
  hairShade: string;
  hairHighlight: string;
}

export const OUTFIT_PALETTES: OutfitPalette[] = [
  {
    id: 'berry',
    label: 'Đỏ dâu',
    swatch: '#E04D5E',
    cape: '#E04D5E',
    capeShade: '#B63344',
    capeHighlight: '#F47E8B',
    dress: '#FFF6E8',
    ribbon: '#F6C65B',
    shoe: '#5B342E',
    hair: '#4D2F24',
    hairShade: '#311C15',
    hairHighlight: '#7C503F',
  },
  {
    id: 'sky',
    label: 'Xanh trời',
    swatch: '#468CC4',
    cape: '#468CC4',
    capeShade: '#2E6796',
    capeHighlight: '#73B2E3',
    dress: '#FFF8ED',
    ribbon: '#F48C72',
    shoe: '#4A3832',
    hair: '#3E2A22',
    hairShade: '#241712',
    hairHighlight: '#6B4C3E',
  },
  {
    id: 'buttercup',
    label: 'Vàng cúc',
    swatch: '#E5A92E',
    cape: '#E5A92E',
    capeShade: '#BE8317',
    capeHighlight: '#F7D06D',
    dress: '#FFFBF0',
    ribbon: '#4F8F77',
    shoe: '#603E2E',
    hair: '#5E3826',
    hairShade: '#3D2216',
    hairHighlight: '#8A5A42',
  },
  {
    id: 'lavender',
    label: 'Tím oải hương',
    swatch: '#8A6CB5',
    cape: '#8A6CB5',
    capeShade: '#674B90',
    capeHighlight: '#B095D4',
    dress: '#FFF7F2',
    ribbon: '#F4C15A',
    shoe: '#493138',
    hair: '#36272B',
    hairShade: '#1F1619',
    hairHighlight: '#5F464C',
  },
];

export interface CharacterPhysics {
  gx: number;
  gy: number;
  facing: 1 | -1;
  moving: boolean;
  animState: CharacterAnimState;
  phase: number;
  blinkTimer: number;
  blinkDuration: number;
  stepSoundCooldown: number;
  pigtailAngle: number;
  pigtailVel: number;
  hopZ: number;
  scared: boolean;
}

export interface DadState {
  active: boolean;
  walking: boolean;
  gx: number;
  gy: number;
  targetGX: number;
  targetGY: number;
  path: GridPoint[];
  stepFrom: GridPoint;
  stepTo: GridPoint;
  stepTimer: number;
  facing: 1 | -1;
  phase: number;
}

export interface WolfState {
  active: boolean;
  progress: number;
  fromGX: number;
  fromGY: number;
  targetGX: number;
  targetGY: number;
  facing: 1 | -1;
  screenShake: number;
}

export interface DustParticle {
  gx: number;
  gy: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'dust' | 'sparkle' | 'smoke' | 'heart' | 'splinter';
}

export interface FloatingText {
  gx: number;
  gy: number;
  z: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface ItemsInventory {
  shoes: number; // +2 bước
  dad: number; // Ba đến đón gần nhà
  rewind: number; // Lùi về safe point gần nhất
}

export interface QuickItemsInventory {
  disguise: number; // Ngụy trang tạo bụi cây tạm thời
  meat: number; // Miếng thịt heo dụ sói
}

export interface GameSnapshot {
  mode: GameMode;
  phase: GamePhase;
  winReason: WinReason;
  lossReason: LossReason;
  level: number;
  difficulty: DifficultyLabel;
  layoutType: MapLayoutType;
  layoutLabel: string;
  stepsRemaining: number;
  initialSteps: number;
  stepsTaken: number;
  starsEarned: number;
  optimalRemaining: number;
  directDistance: number;
  routeCount: number;
  safePointsCollected: number;
  safePointsTotal: number;
  requiresKey: boolean;
  keyCollected: boolean;
  fogEnabled: boolean;
  giftsCollected: number;
  giftsTotal: number;
  inStealth: boolean;
  hasPatrolWolf: boolean;
  moving: boolean;
  soundEnabled: boolean;
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
  items: ItemsInventory;
  quickItems: QuickItemsInventory;
  disguiseActive: boolean;
  meatActive: boolean;
  hunterWolvesCount: number;
  hunterWolvesPaused: boolean;
  hunterWolvesConfused: boolean;
  hunterTickProgress: number;
  dadActive: boolean;
  canRewind: boolean;
  hoveredTile: {
    gx: number;
    gy: number;
    terrain: TileTerrain;
    bridge: boolean;
    fragileBridge: boolean;
    bridgeBroken: boolean;
    isHome: boolean;
    isDad: boolean;
    hasKey: boolean;
    hasGift: boolean;
    safeBonus: number | null;
    safeCollected: boolean;
    stepCost: number;
    previewStepsCost: number | null;
    previewEndSteps: number | null;
    reachable: boolean;
  } | null;
  stats: {
    riverCount: number;
    mountainCount: number;
    mountainClusters: number;
    treeCount: number;
    bushCount: number;
    mudCount: number;
    fragileBridgeCount: number;
  };
}
