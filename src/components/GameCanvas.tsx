import { useEffect, useRef, useCallback, useState } from 'react';
import type { GameState, Viewport, PatternData, ThemeColors } from '@/types';
import { useCanvas } from '@/hooks/useCanvas';
import { useTouchGestures } from '@/hooks/useTouchGestures';
import { renderFullGrid, renderChangedCells, renderPatternPreview } from '@/renderer/canvasRenderer';
import { screenToGrid } from '@/renderer/viewport';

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
  const [mouseGridPos, setMouseGridPos] = useState<{ row: number; col: number } | null>(null);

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

  // Track mouse position for pattern preview (desktop only)
  useEffect(() => {
    if (!selectedPattern) {
      setMouseGridPos(null);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const { row, col } = screenToGrid(x, y, state.viewport);
      setMouseGridPos({ row, col });
    };

    const handleMouseLeave = () => setMouseGridPos(null);

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [canvasRef, selectedPattern, state.viewport]);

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

    if (needsFullRedraw.current || !changed || changed.length === 0 || mouseGridPos) {
      renderFullGrid(
        ctx, state.grid, state.size, state.viewport,
        dimensions.width, dimensions.height, colors, state.showAging,
      );
      needsFullRedraw.current = false;
    } else {
      renderChangedCells(
        ctx, state.grid, state.size, state.viewport,
        dimensions.width, dimensions.height, changed, colors, state.showAging,
      );
    }

    // Render pattern preview on desktop
    if (selectedPattern && mouseGridPos) {
      renderPatternPreview(
        ctx, selectedPattern, mouseGridPos.row, mouseGridPos.col,
        state.viewport, state.size,
        dimensions.width, dimensions.height, colors,
      );
    }
  }, [getContext, dimensions, state.grid, state.size, state.viewport, state.showAging, colors, changedCellsRef, selectedPattern, mouseGridPos]);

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
