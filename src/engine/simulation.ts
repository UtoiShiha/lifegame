import type { Grid, GridSize, GameRule } from '@/types';

export interface StepResult {
  grid: Grid;
  changedCells: Array<[number, number]>;
}

export const CONWAY_RULE: GameRule = { birth: [3], survival: [2, 3] };

export function step(
  grid: Grid,
  size: GridSize,
  wrapEdges = false,
  rule: GameRule = CONWAY_RULE,
  aging = false,
): StepResult {
  const { rows, cols } = size;
  const next = new Uint8Array(grid.length);
  const changedCells: Array<[number, number]> = [];

  const birthSet = new Set(rule.birth);
  const survivalSet = new Set(rule.survival);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const neighbors = wrapEdges
        ? countNeighborsWrap(grid, rows, cols, r, c)
        : countNeighbors(grid, rows, cols, r, c);
      const idx = r * cols + c;
      const current = grid[idx]!;
      const alive = current > 0;

      let nextState: number;
      if (alive) {
        if (survivalSet.has(neighbors)) {
          nextState = aging ? Math.min(current + 1, 255) : 1;
        } else {
          nextState = 0;
        }
      } else {
        nextState = birthSet.has(neighbors) ? 1 : 0;
      }

      next[idx] = nextState;
      if ((nextState > 0) !== alive || (aging && nextState !== current)) {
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
        if (grid[r * cols + c]!) count++;
      }
    }
  }
  return count;
}

function countNeighborsWrap(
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
      const r = ((row + dr) % rows + rows) % rows;
      const c = ((col + dc) % cols + cols) % cols;
      if (grid[r * cols + c]!) count++;
    }
  }
  return count;
}
