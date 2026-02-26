import type { GridSize } from '@/types';

export const DEFAULT_GRID_SIZE: GridSize = {
  rows: 128,
  cols: 128,
};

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
