import type { Grid, GridSize, Viewport, ThemeColors, PatternData } from '@/types';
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
  showAging = false,
): void {
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = colors.cellDead;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const cellSize = CELL_SIZE * viewport.scale;
  const bounds = getVisibleBounds(canvasWidth, canvasHeight, viewport, size);

  // Draw alive cells
  for (let r = bounds.rowStart; r < bounds.rowEnd; r++) {
    for (let c = bounds.colStart; c < bounds.colEnd; c++) {
      const val = grid[r * size.cols + c]!;
      if (val) {
        const x = viewport.offsetX + c * cellSize;
        const y = viewport.offsetY + r * cellSize;
        if (showAging && val > 1) {
          ctx.fillStyle = getAgingColor(val);
        } else {
          ctx.fillStyle = colors.cellAlive;
        }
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
  showAging = false,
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
    const val = grid[r * size.cols + c]!;
    if (val) {
      if (showAging && val > 1) {
        ctx.fillStyle = getAgingColor(val);
      } else {
        ctx.fillStyle = colors.cellAlive;
      }
    } else {
      ctx.fillStyle = colors.cellDead;
    }
    ctx.fillRect(x + lineOffset, y + lineOffset, cellSize - sizeOffset, cellSize - sizeOffset);
  }
}

export function renderPatternPreview(
  ctx: CanvasRenderingContext2D,
  pattern: PatternData,
  mouseRow: number,
  mouseCol: number,
  viewport: Viewport,
  size: GridSize,
  canvasWidth: number,
  canvasHeight: number,
  colors: ThemeColors,
): void {
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cellSize = CELL_SIZE * viewport.scale;
  const startRow = mouseRow - Math.floor(pattern.height / 2);
  const startCol = mouseCol - Math.floor(pattern.width / 2);

  ctx.globalAlpha = 0.3;
  ctx.fillStyle = colors.cellAlive;

  for (const [pr, pc] of pattern.cells) {
    const r = startRow + pr;
    const c = startCol + pc;
    if (r >= 0 && r < size.rows && c >= 0 && c < size.cols) {
      const x = viewport.offsetX + c * cellSize;
      const y = viewport.offsetY + r * cellSize;
      if (x >= -cellSize && x < canvasWidth + cellSize && y >= -cellSize && y < canvasHeight + cellSize) {
        ctx.fillRect(x, y, cellSize, cellSize);
      }
    }
  }

  ctx.globalAlpha = 1;
}

function getAgingColor(age: number): string {
  // Gradient: blue (young) → green → yellow → red (old)
  const t = Math.min((age - 1) / 120, 1); // Normalize to 0..1 over ~120 generations

  let r: number, g: number, b: number;
  if (t < 0.33) {
    const u = t / 0.33;
    r = 0;
    g = Math.round(128 * u);
    b = Math.round(255 * (1 - u));
  } else if (t < 0.66) {
    const u = (t - 0.33) / 0.33;
    r = Math.round(255 * u);
    g = Math.round(128 + 127 * u);
    b = 0;
  } else {
    const u = (t - 0.66) / 0.34;
    r = 255;
    g = Math.round(255 * (1 - u));
    b = 0;
  }

  return `rgb(${r},${g},${b})`;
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
