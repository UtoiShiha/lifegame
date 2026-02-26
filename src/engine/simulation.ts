import type { Grid, GridSize } from '@/types';

export interface StepResult {
  grid: Grid;
  changedCells: Array<[number, number]>;
}

export function step(grid: Grid, size: GridSize): StepResult {
  const { rows, cols } = size;
  const next = new Uint8Array(grid.length);
  const changedCells: Array<[number, number]> = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const neighbors = countNeighbors(grid, rows, cols, r, c);
      const idx = r * cols + c;
      const alive = grid[idx];

      let nextState: number;
      if (alive) {
        nextState = neighbors === 2 || neighbors === 3 ? 1 : 0;
      } else {
        nextState = neighbors === 3 ? 1 : 0;
      }

      next[idx] = nextState;
      if (nextState !== alive) {
        changedCells.push([r, c]);
      }
    }
  }

  return { grid: next, changedCells };
}

function countNeighbors(
  grid: Grid,
  rows: number,
  cols: number,
  row: number,
  col: number,
): number {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        count += grid[r * cols + c]!;
      }
    }
  }
  return count;
}
