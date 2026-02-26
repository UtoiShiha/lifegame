import type { Grid, GridSize, PatternData } from '@/types';

export function stampPattern(
  grid: Grid,
  size: GridSize,
  pattern: PatternData,
  centerRow: number,
  centerCol: number,
): Grid {
  const next = grid.slice();
  const startRow = centerRow - Math.floor(pattern.height / 2);
  const startCol = centerCol - Math.floor(pattern.width / 2);

  for (const [pr, pc] of pattern.cells) {
    const r = startRow + pr;
    const c = startCol + pc;
    if (r >= 0 && r < size.rows && c >= 0 && c < size.cols) {
      next[r * size.cols + c] = 1;
    }
  }

  return next;
}

/**
 * Rotate pattern 90 degrees clockwise.
 */
export function rotatePattern(pattern: PatternData): PatternData {
  const newCells: Array<[number, number]> = pattern.cells.map(([r, c]) => [
    c,
    pattern.height - 1 - r,
  ]);

  return {
    ...pattern,
    width: pattern.height,
    height: pattern.width,
    cells: newCells,
  };
}

/**
 * Flip pattern horizontally.
 */
export function flipPattern(pattern: PatternData): PatternData {
  const newCells: Array<[number, number]> = pattern.cells.map(([r, c]) => [
    r,
    pattern.width - 1 - c,
  ]);

  return {
    ...pattern,
    cells: newCells,
  };
}

/**
 * Extract a rectangular region from the grid as a PatternData.
 */
export function extractPattern(
  grid: Grid,
  size: GridSize,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number,
): PatternData | null {
  const minR = Math.max(0, Math.min(startRow, endRow));
  const maxR = Math.min(size.rows - 1, Math.max(startRow, endRow));
  const minC = Math.max(0, Math.min(startCol, endCol));
  const maxC = Math.min(size.cols - 1, Math.max(startCol, endCol));

  const cells: Array<[number, number]> = [];
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      if (grid[r * size.cols + c]) {
        cells.push([r - minR, c - minC]);
      }
    }
  }

  if (cells.length === 0) return null;

  return {
    name: `custom-${Date.now()}`,
    label: `Custom`,
    category: 'custom',
    width: maxC - minC + 1,
    height: maxR - minR + 1,
    cells,
  };
}
