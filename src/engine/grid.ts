import type { Grid, GridSize } from '@/types';
import { RANDOM_DENSITY } from '@/constants/defaults';

export function createGrid(size: GridSize): Grid {
  return new Uint8Array(size.rows * size.cols);
}

export function clearGrid(grid: Grid): Grid {
  const next = grid.slice();
  next.fill(0);
  return next;
}

export function randomizeGrid(size: GridSize, density = RANDOM_DENSITY): Grid {
  const grid = createGrid(size);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = Math.random() < density ? 1 : 0;
  }
  return grid;
}

export function toggleCell(grid: Grid, cols: number, row: number, col: number): Grid {
  const next = grid.slice();
  const idx = row * cols + col;
  next[idx] = next[idx] ? 0 : 1;
  return next;
}

export function setCells(
  grid: Grid,
  cols: number,
  cells: Array<[number, number, number]>,
): Grid {
  const next = grid.slice();
  for (const [row, col, value] of cells) {
    next[row * cols + col] = value;
  }
  return next;
}
