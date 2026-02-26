import { useRef, useEffect, useCallback } from 'react';
import type { Viewport, GridSize, PatternData } from '@/types';
import { clamp } from '@/utils/helpers';
import { ZOOM_MIN, ZOOM_MAX, TAP_THRESHOLD_PX, TAP_THRESHOLD_MS } from '@/constants/defaults';
import { screenToGrid } from '@/renderer/viewport';

type GestureState = 'IDLE' | 'PENDING' | 'PAN' | 'PAINT' | 'PINCH';

interface GestureContext {
  state: GestureState;
  startX: number;
  startY: number;
  startTime: number;
  lastX: number;
  lastY: number;
  initialPinchDist: number;
  initialScale: number;
  pinchCenterX: number;
  pinchCenterY: number;
  lastPaintedCell: string;
  paintValue: number;
}

interface UseTouchGesturesOptions {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  viewport: Viewport;
  gridSize: GridSize;
  paintMode: boolean;
  selectedPattern: PatternData | null;
  onViewportChange: (viewport: Viewport) => void;
  onToggleCell: (row: number, col: number) => void;
  onPaintCell: (row: number, col: number, value: number) => void;
  onStampPattern: (pattern: PatternData, row: number, col: number) => void;
}

export function useTouchGestures({
  canvasRef,
  viewport,
  gridSize,
  paintMode,
  selectedPattern,
  onViewportChange,
  onToggleCell,
  onPaintCell,
  onStampPattern,
}: UseTouchGesturesOptions) {
  const viewportRef = useRef(viewport);
  viewportRef.current = viewport;

  const paintModeRef = useRef(paintMode);
  paintModeRef.current = paintMode;

  const patternRef = useRef(selectedPattern);
  patternRef.current = selectedPattern;

  const ctx = useRef<GestureContext>({
    state: 'IDLE',
    startX: 0,
    startY: 0,
    startTime: 0,
    lastX: 0,
    lastY: 0,
    initialPinchDist: 0,
    initialScale: 1,
    pinchCenterX: 0,
    pinchCenterY: 0,
    lastPaintedCell: '',
    paintValue: 1,
  });

  const handlePan = useCallback(
    (dx: number, dy: number) => {
      const vp = viewportRef.current;
      onViewportChange({
        ...vp,
        offsetX: vp.offsetX + dx,
        offsetY: vp.offsetY + dy,
      });
    },
    [onViewportChange],
  );

  const handleZoom = useCallback(
    (ratio: number, centerX: number, centerY: number) => {
      const vp = viewportRef.current;
      const newScale = clamp(vp.scale * ratio, ZOOM_MIN, ZOOM_MAX);
      const actualRatio = newScale / vp.scale;
      onViewportChange({
        scale: newScale,
        offsetX: centerX - (centerX - vp.offsetX) * actualRatio,
        offsetY: centerY - (centerY - vp.offsetY) * actualRatio,
      });
    },
    [onViewportChange],
  );

  const getPinchDist = (t1: Touch, t2: Touch) => {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getCanvasPos = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    },
    [canvasRef],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const g = ctx.current;

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();

      if (e.touches.length === 2) {
        const t1 = e.touches[0]!;
        const t2 = e.touches[1]!;
        g.state = 'PINCH';
        g.initialPinchDist = getPinchDist(t1, t2);
        g.initialScale = viewportRef.current.scale;
        const p1 = getCanvasPos(t1.clientX, t1.clientY);
        const p2 = getCanvasPos(t2.clientX, t2.clientY);
        g.pinchCenterX = (p1.x + p2.x) / 2;
        g.pinchCenterY = (p1.y + p2.y) / 2;
        g.lastX = g.pinchCenterX;
        g.lastY = g.pinchCenterY;
        return;
      }

      if (e.touches.length === 1) {
        const t = e.touches[0]!;
        const pos = getCanvasPos(t.clientX, t.clientY);
        g.state = 'PENDING';
        g.startX = pos.x;
        g.startY = pos.y;
        g.lastX = pos.x;
        g.lastY = pos.y;
        g.startTime = Date.now();
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();

      if (g.state === 'PINCH' && e.touches.length === 2) {
        const t1 = e.touches[0]!;
        const t2 = e.touches[1]!;
        const dist = getPinchDist(t1, t2);
        const ratio = dist / g.initialPinchDist;
        const newScale = clamp(g.initialScale * ratio, ZOOM_MIN, ZOOM_MAX);

        const p1 = getCanvasPos(t1.clientX, t1.clientY);
        const p2 = getCanvasPos(t2.clientX, t2.clientY);
        const cx = (p1.x + p2.x) / 2;
        const cy = (p1.y + p2.y) / 2;

        const panDx = cx - g.lastX;
        const panDy = cy - g.lastY;
        g.lastX = cx;
        g.lastY = cy;

        const vp = viewportRef.current;
        const actualRatio = newScale / vp.scale;
        onViewportChange({
          scale: newScale,
          offsetX: g.pinchCenterX - (g.pinchCenterX - vp.offsetX) * actualRatio + panDx,
          offsetY: g.pinchCenterY - (g.pinchCenterY - vp.offsetY) * actualRatio + panDy,
        });
        g.pinchCenterX = cx;
        g.pinchCenterY = cy;
        return;
      }

      if (e.touches.length !== 1) return;
      const t = e.touches[0]!;
      const pos = getCanvasPos(t.clientX, t.clientY);

      if (g.state === 'PENDING') {
        const dx = pos.x - g.startX;
        const dy = pos.y - g.startY;
        if (Math.sqrt(dx * dx + dy * dy) > TAP_THRESHOLD_PX) {
          if (paintModeRef.current) {
            g.state = 'PAINT';
            const { row, col } = screenToGrid(pos.x, pos.y, viewportRef.current);
            if (row >= 0 && row < gridSize.rows && col >= 0 && col < gridSize.cols) {
              g.paintValue = 1;
              onPaintCell(row, col, 1);
              g.lastPaintedCell = `${row},${col}`;
            }
          } else {
            g.state = 'PAN';
          }
        }
      }

      if (g.state === 'PAN') {
        const dx = pos.x - g.lastX;
        const dy = pos.y - g.lastY;
        g.lastX = pos.x;
        g.lastY = pos.y;
        handlePan(dx, dy);
      }

      if (g.state === 'PAINT') {
        const { row, col } = screenToGrid(pos.x, pos.y, viewportRef.current);
        const key = `${row},${col}`;
        if (key !== g.lastPaintedCell && row >= 0 && row < gridSize.rows && col >= 0 && col < gridSize.cols) {
          onPaintCell(row, col, g.paintValue);
          g.lastPaintedCell = key;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      e.preventDefault();

      if (g.state === 'PINCH' && e.touches.length < 2) {
        g.state = 'IDLE';
        return;
      }

      if (g.state === 'PENDING') {
        const elapsed = Date.now() - g.startTime;
        if (elapsed < TAP_THRESHOLD_MS) {
          const { row, col } = screenToGrid(g.startX, g.startY, viewportRef.current);
          if (row >= 0 && row < gridSize.rows && col >= 0 && col < gridSize.cols) {
            const pattern = patternRef.current;
            if (pattern) {
              onStampPattern(pattern, row, col);
            } else {
              onToggleCell(row, col);
            }
          }
        }
      }

      if (e.touches.length === 0) {
        g.state = 'IDLE';
      }
    };

    // Mouse events for desktop
    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      const pos = getCanvasPos(e.clientX, e.clientY);
      g.state = 'PENDING';
      g.startX = pos.x;
      g.startY = pos.y;
      g.lastX = pos.x;
      g.lastY = pos.y;
      g.startTime = Date.now();
    };

    const onMouseMove = (e: MouseEvent) => {
      if (g.state === 'IDLE') return;
      const pos = getCanvasPos(e.clientX, e.clientY);

      if (g.state === 'PENDING') {
        const dx = pos.x - g.startX;
        const dy = pos.y - g.startY;
        if (Math.sqrt(dx * dx + dy * dy) > TAP_THRESHOLD_PX) {
          if (paintModeRef.current || !patternRef.current) {
            if (paintModeRef.current) {
              g.state = 'PAINT';
              const { row, col } = screenToGrid(pos.x, pos.y, viewportRef.current);
              if (row >= 0 && row < gridSize.rows && col >= 0 && col < gridSize.cols) {
                g.paintValue = 1;
                onPaintCell(row, col, 1);
                g.lastPaintedCell = `${row},${col}`;
              }
            } else {
              g.state = 'PAN';
            }
          } else {
            g.state = 'PAN';
          }
        }
      }

      if (g.state === 'PAN') {
        const dx = pos.x - g.lastX;
        const dy = pos.y - g.lastY;
        g.lastX = pos.x;
        g.lastY = pos.y;
        handlePan(dx, dy);
      }

      if (g.state === 'PAINT') {
        const { row, col } = screenToGrid(pos.x, pos.y, viewportRef.current);
        const key = `${row},${col}`;
        if (key !== g.lastPaintedCell && row >= 0 && row < gridSize.rows && col >= 0 && col < gridSize.cols) {
          onPaintCell(row, col, g.paintValue);
          g.lastPaintedCell = key;
        }
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (g.state === 'PENDING') {
        const elapsed = Date.now() - g.startTime;
        const pos = getCanvasPos(e.clientX, e.clientY);
        const dx = pos.x - g.startX;
        const dy = pos.y - g.startY;
        if (elapsed < TAP_THRESHOLD_MS && Math.sqrt(dx * dx + dy * dy) < TAP_THRESHOLD_PX) {
          const { row, col } = screenToGrid(g.startX, g.startY, viewportRef.current);
          if (row >= 0 && row < gridSize.rows && col >= 0 && col < gridSize.cols) {
            const pattern = patternRef.current;
            if (pattern) {
              onStampPattern(pattern, row, col);
            } else {
              onToggleCell(row, col);
            }
          }
        }
      }
      g.state = 'IDLE';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const pos = getCanvasPos(e.clientX, e.clientY);
      const ratio = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      handleZoom(ratio, pos.x, pos.y);
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [canvasRef, gridSize, getCanvasPos, handlePan, handleZoom, onToggleCell, onPaintCell, onStampPattern]);
}
