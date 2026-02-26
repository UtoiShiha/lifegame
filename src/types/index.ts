export type Grid = Uint8Array;

export interface GridSize {
  rows: number;
  cols: number;
}

export interface Viewport {
  offsetX: number;
  offsetY: number;
  scale: number;
}

export type PatternCategory = 'still' | 'oscillator' | 'spaceship' | 'methuselah' | 'gun' | 'custom';

export interface GameRule {
  birth: number[];
  survival: number[];
}

export interface GameState {
  grid: Grid;
  size: GridSize;
  generation: number;
  running: boolean;
  speed: number;
  viewport: Viewport;
  paintMode: boolean;
  wrapEdges: boolean;
  rule: GameRule;
  showAging: boolean;
  populationHistory: number[];
}

export type GameAction =
  | { type: 'TOGGLE_CELL'; row: number; col: number }
  | { type: 'SET_CELLS'; cells: Array<[number, number, number]> }
  | { type: 'STEP'; nextGrid: Grid; changedCells: Array<[number, number]> }
  | { type: 'TOGGLE_RUNNING' }
  | { type: 'SET_RUNNING'; running: boolean }
  | { type: 'SET_SPEED'; speed: number }
  | { type: 'CLEAR' }
  | { type: 'RANDOMIZE' }
  | { type: 'SET_VIEWPORT'; viewport: Viewport }
  | { type: 'TOGGLE_PAINT_MODE' }
  | { type: 'STAMP_PATTERN'; pattern: PatternData; row: number; col: number }
  | { type: 'TOGGLE_WRAP_EDGES' }
  | { type: 'SET_RULE'; rule: GameRule }
  | { type: 'SET_GRID_SIZE'; size: GridSize }
  | { type: 'LOAD_GRID'; grid: Grid; generation: number }
  | { type: 'TOGGLE_AGING' }
  | { type: 'UNDO'; grid: Grid; generation: number }
  | { type: 'REDO'; grid: Grid; generation: number };

export interface PatternData {
  name: string;
  label: string;
  width: number;
  height: number;
  cells: Array<[number, number]>;
  category?: PatternCategory;
}

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceBorder: string;
  cellAlive: string;
  cellDead: string;
  gridLine: string;
  accent: string;
  text: string;
  textSecondary: string;
}

export type ThemeMode = 'light' | 'dark';

export interface ChangedCells {
  cells: Array<[number, number]>;
  grid: Grid;
}
