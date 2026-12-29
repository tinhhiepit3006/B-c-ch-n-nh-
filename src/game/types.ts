export type CharacterAnimState = 'idle' | 'walk';

export type GamePhase = 'playing' | 'wolf_attack' | 'lost' | 'won';

export type TimeOfDay = 'day' | 'sunset';

export type UiTheme = 'cute' | 'xianxia';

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
    label: 'Hồng anh đào',
    swatch: '#D8433E',
    cape: '#C93832',
    capeShade: '#8C211E',
    capeHighlight: '#F06A5C',
    dress: '#FBF8F6',
    ribbon: '#E3B354',
    shoe: '#26232B',
    hair: '#EA848E',
    hairShade: '#BE5465',
    hairHighlight: '#FFC4C9',
  },
  {
    id: 'sky',
    label: 'Xanh sương',
    swatch: '#468CC4',
    cape: '#3B7CB8',
    capeShade: '#265382',
    capeHighlight: '#74B2E3',
    dress: '#F7FAFD',
    ribbon: '#E5B960',
    shoe: '#232833',
    hair: '#8CBEE8',
    hairShade: '#5A89B8',
    hairHighlight: '#C9E5FA',
  },
  {
    id: 'buttercup',
    label: 'Hổ phách',
    swatch: '#D98E34',
    cape: '#D27D2C',
    capeShade: '#965117',
    capeHighlight: '#F4B662',
    dress: '#FFFBF2',
    ribbon: '#E05B4F',
    shoe: '#2E2623',
    hair: '#EFA478',
    hairShade: '#C46C45',
    hairHighlight: '#FFD2B5',
  },
  {
    id: 'lavender',
    label: 'Tím nguyệt',
    swatch: '#8A6CB5',
    cape: '#7F5FA8',
    capeShade: '#543A78',
    capeHighlight: '#B296D4',
    dress: '#F9F6FC',
    ribbon: '#E8BD62',
    shoe: '#26212E',
    hair: '#BA94DB',
    hairShade: '#865FAD',
    hairHighlight: '#E3CEFA',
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
  uiTheme: UiTheme;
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
