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
