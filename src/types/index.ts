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

export interface GameState {
  grid: Grid;
  size: GridSize;
  generation: number;
  running: boolean;
  speed: number;
  viewport: Viewport;
  paintMode: boolean;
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
  | { type: 'STAMP_PATTERN'; pattern: PatternData; row: number; col: number };

export interface PatternData {
  name: string;
  label: string;
  width: number;
  height: number;
  cells: Array<[number, number]>;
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
