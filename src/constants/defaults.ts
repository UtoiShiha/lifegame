import type { GridSize, GameRule } from '@/types';

export const DEFAULT_GRID_SIZE: GridSize = {
  rows: 128,
  cols: 128,
};

export const GRID_SIZE_PRESETS: GridSize[] = [
  { rows: 64, cols: 64 },
  { rows: 128, cols: 128 },
  { rows: 256, cols: 256 },
  { rows: 512, cols: 512 },
];

export const CELL_SIZE = 16;

export const SPEED_MIN = 1;
export const SPEED_MAX = 60;
export const SPEED_DEFAULT = 10;

export const ZOOM_MIN = 0.25;
export const ZOOM_MAX = 8;
export const ZOOM_DEFAULT = 1;

export const RANDOM_DENSITY = 0.25;

export const TAP_THRESHOLD_PX = 5;
export const TAP_THRESHOLD_MS = 300;

export const GRID_LINE_SCALE_THRESHOLD = 0.5;

export const RULE_PRESETS: { name: string; rule: GameRule }[] = [
  { name: 'Conway (B3/S23)', rule: { birth: [3], survival: [2, 3] } },
  { name: 'HighLife (B36/S23)', rule: { birth: [3, 6], survival: [2, 3] } },
  { name: 'Day & Night (B3678/S34678)', rule: { birth: [3, 6, 7, 8], survival: [3, 4, 6, 7, 8] } },
  { name: 'Seeds (B2/S)', rule: { birth: [2], survival: [] } },
  { name: 'Life w/o Death (B3/S012345678)', rule: { birth: [3], survival: [0, 1, 2, 3, 4, 5, 6, 7, 8] } },
  { name: 'Diamoeba (B35678/S5678)', rule: { birth: [3, 5, 6, 7, 8], survival: [5, 6, 7, 8] } },
];
