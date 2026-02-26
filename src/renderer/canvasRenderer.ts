import type { Grid, GridSize, Viewport, ThemeColors } from '@/types';
import { CELL_SIZE, GRID_LINE_SCALE_THRESHOLD } from '@/constants/defaults';
import { getVisibleBounds } from './viewport';

export function renderFullGrid(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  size: GridSize,
  viewport: Viewport,
  canvasWidth: number,
  canvasHeight: number,
  colors: ThemeColors,
): void {
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = colors.cellDead;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const cellSize = CELL_SIZE * viewport.scale;
  const bounds = getVisibleBounds(canvasWidth, canvasHeight, viewport, size);

  // Draw alive cells
  ctx.fillStyle = colors.cellAlive;
  for (let r = bounds.rowStart; r < bounds.rowEnd; r++) {
    for (let c = bounds.colStart; c < bounds.colEnd; c++) {
      if (grid[r * size.cols + c]) {
        const x = viewport.offsetX + c * cellSize;
        const y = viewport.offsetY + r * cellSize;
        ctx.fillRect(x, y, cellSize, cellSize);
      }
    }
  }

  // Draw grid lines when zoomed in enough
  if (viewport.scale >= GRID_LINE_SCALE_THRESHOLD) {
    drawGridLines(ctx, viewport, bounds, cellSize, canvasWidth, canvasHeight, colors);
  }
}

export function renderChangedCells(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  size: GridSize,
  viewport: Viewport,
  canvasWidth: number,
  canvasHeight: number,
  changedCells: Array<[number, number]>,
  colors: ThemeColors,
): void {
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cellSize = CELL_SIZE * viewport.scale;
  const bounds = getVisibleBounds(canvasWidth, canvasHeight, viewport, size);
  const showLines = viewport.scale >= GRID_LINE_SCALE_THRESHOLD;
  const lineOffset = showLines ? 0.5 : 0;
  const sizeOffset = showLines ? 1 : 0;

  for (const [r, c] of changedCells) {
    if (r < bounds.rowStart || r >= bounds.rowEnd || c < bounds.colStart || c >= bounds.colEnd) {
      continue;
    }
    const x = viewport.offsetX + c * cellSize;
    const y = viewport.offsetY + r * cellSize;
    const alive = grid[r * size.cols + c];
    ctx.fillStyle = alive ? colors.cellAlive : colors.cellDead;
    ctx.fillRect(x + lineOffset, y + lineOffset, cellSize - sizeOffset, cellSize - sizeOffset);
  }
}

function drawGridLines(
  ctx: CanvasRenderingContext2D,
  viewport: Viewport,
  bounds: ReturnType<typeof getVisibleBounds>,
  cellSize: number,
  canvasWidth: number,
  canvasHeight: number,
  colors: ThemeColors,
): void {
  ctx.strokeStyle = colors.gridLine;
  ctx.lineWidth = 0.5;
  ctx.beginPath();

  for (let c = bounds.colStart; c <= bounds.colEnd; c++) {
    const x = viewport.offsetX + c * cellSize;
    ctx.moveTo(x, Math.max(0, viewport.offsetY + bounds.rowStart * cellSize));
    ctx.lineTo(x, Math.min(canvasHeight, viewport.offsetY + bounds.rowEnd * cellSize));
  }

  for (let r = bounds.rowStart; r <= bounds.rowEnd; r++) {
    const y = viewport.offsetY + r * cellSize;
    ctx.moveTo(Math.max(0, viewport.offsetX + bounds.colStart * cellSize), y);
    ctx.lineTo(Math.min(canvasWidth, viewport.offsetX + bounds.colEnd * cellSize), y);
  }

  ctx.stroke();
}
