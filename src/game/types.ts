export interface Vec {
  x: number;
  y: number;
}

export type Phase =
  | "menu"
  | "countdown"
  | "playing"
  | "paused"
  | "dying"
  | "over";

export type DifficultyKey = "easy" | "normal" | "hard";

export interface DifficultyConfig {
  key: DifficultyKey;
  label: string;
  /** базовый интервал тика, мс */
  baseInterval: number;
  /** минимально возможный интервал тика, мс */
  minInterval: number;
  /** очки за обычное яблоко */
  points: number;
  speedNote: string;
}

export const COLS = 21;
export const ROWS = 21;

/** время жизни золотого яблока, мс */
export const GOLDEN_MS = 6000;
/** каждое N-е съеденное яблоко порождает золотое */
export const GOLDEN_EVERY = 5;

export const DIFFICULTIES: Record<DifficultyKey, DifficultyConfig> = {
  easy: {
    key: "easy",
    label: "Легко",
    baseInterval: 175,
    minInterval: 90,
    points: 10,
    speedNote: "неспешный темп",
  },
  normal: {
    key: "normal",
    label: "Средне",
    baseInterval: 132,
    minInterval: 66,
    points: 15,
    speedNote: "классический темп",
  },
  hard: {
    key: "hard",
    label: "Сложно",
    baseInterval: 96,
    minInterval: 48,
    points: 20,
    speedNote: "турбо-темп",
  },
};

export const DIFFICULTY_ORDER: DifficultyKey[] = ["easy", "normal", "hard"];

export interface Particle {
  /** координаты в клетках (центр клетки = целое + 0.5 хранится отдельно) */
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  /** радиус в долях клетки (для круглых) */
  size: number;
  color: string;
  /** если задан — рисуется всплывающий текст вместо круга */
  text?: string;
  /** размер шрифта текста в долях клетки */
  textSize?: number;
}

export interface GoldenState {
  pos: Vec;
  expiresAt: number;
}

export interface GameData {
  snake: Vec[];
  /** позиции до последнего тика — для плавной интерполяции */
  prev: Vec[];
  dir: Vec;
  queue: Vec[];
  food: Vec;
  golden: GoldenState | null;
  acc: number;
  interval: number;
  eaten: number;
  pendingGrow: number;
  particles: Particle[];
  shakeUntil: number;
  flashUntil: number;
  flashColor: string;
}

export type BestMap = Record<DifficultyKey, number>;

export const ZERO_BEST: BestMap = { easy: 0, normal: 0, hard: 0 };
