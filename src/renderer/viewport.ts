import type { GridSize, Viewport } from '@/types';
import { CELL_SIZE } from '@/constants/defaults';

export interface VisibleBounds {
  rowStart: number;
  rowEnd: number;
  colStart: number;
  colEnd: number;
}

export function screenToGrid(
  screenX: number,
  screenY: number,
  viewport: Viewport,
): { row: number; col: number } {
  const cellSize = CELL_SIZE * viewport.scale;
  const col = Math.floor((screenX - viewport.offsetX) / cellSize);
  const row = Math.floor((screenY - viewport.offsetY) / cellSize);
  return { row, col };
}

export function getVisibleBounds(
  canvasWidth: number,
  canvasHeight: number,
  viewport: Viewport,
  size: GridSize,
): VisibleBounds {
  const cellSize = CELL_SIZE * viewport.scale;

  const colStart = Math.max(0, Math.floor(-viewport.offsetX / cellSize));
  const rowStart = Math.max(0, Math.floor(-viewport.offsetY / cellSize));
  const colEnd = Math.min(size.cols, Math.ceil((canvasWidth - viewport.offsetX) / cellSize));
  const rowEnd = Math.min(size.rows, Math.ceil((canvasHeight - viewport.offsetY) / cellSize));

  return { rowStart, rowEnd, colStart, colEnd };
}
