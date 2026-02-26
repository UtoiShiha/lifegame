import { useEffect, useRef, useCallback } from 'react';
import type { GameState, Viewport, PatternData, ThemeColors } from '@/types';
import { useCanvas } from '@/hooks/useCanvas';
import { useTouchGestures } from '@/hooks/useTouchGestures';
import { renderFullGrid, renderChangedCells } from '@/renderer/canvasRenderer';

interface GameCanvasProps {
  state: GameState;
  colors: ThemeColors;
  selectedPattern: PatternData | null;
  changedCellsRef: React.RefObject<Array<[number, number]> | null>;
  onViewportChange: (viewport: Viewport) => void;
  onToggleCell: (row: number, col: number) => void;
  onPaintCell: (row: number, col: number, value: number) => void;
  onStampPattern: (pattern: PatternData, row: number, col: number) => void;
}

export function GameCanvas({
  state,
  colors,
  selectedPattern,
  changedCellsRef,
  onViewportChange,
  onToggleCell,
  onPaintCell,
  onStampPattern,
}: GameCanvasProps) {
  const { canvasRef, dimensions, getContext } = useCanvas();
  const prevViewportRef = useRef(state.viewport);
  const needsFullRedraw = useRef(true);

  useTouchGestures({
    canvasRef,
    viewport: state.viewport,
    gridSize: state.size,
    paintMode: state.paintMode,
    selectedPattern,
    onViewportChange,
    onToggleCell,
    onPaintCell,
    onStampPattern,
  });

  // Detect viewport changes that need full redraw
  useEffect(() => {
    const prev = prevViewportRef.current;
    if (
      prev.scale !== state.viewport.scale ||
      prev.offsetX !== state.viewport.offsetX ||
      prev.offsetY !== state.viewport.offsetY
    ) {
      needsFullRedraw.current = true;
    }
    prevViewportRef.current = state.viewport;
  }, [state.viewport]);

  const render = useCallback(() => {
    const ctx = getContext();
    if (!ctx || dimensions.width === 0) return;

    const changed = changedCellsRef.current;

    if (needsFullRedraw.current || !changed || changed.length === 0) {
      renderFullGrid(ctx, state.grid, state.size, state.viewport, dimensions.width, dimensions.height, colors);
      needsFullRedraw.current = false;
    } else {
      renderChangedCells(
        ctx,
        state.grid,
        state.size,
        state.viewport,
        dimensions.width,
        dimensions.height,
        changed,
        colors,
      );
    }
  }, [getContext, dimensions, state.grid, state.size, state.viewport, colors, changedCellsRef]);

  useEffect(() => {
    const id = requestAnimationFrame(render);
    return () => cancelAnimationFrame(id);
  }, [render]);

  // Force full redraw on dimension/color change
  useEffect(() => {
    needsFullRedraw.current = true;
  }, [dimensions, colors]);

  return (
    <div className="flex-1 overflow-hidden relative bg-[var(--bg)]">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ touchAction: 'none' }}
      />
    </div>
  );
}
