import { useRef, useEffect, useCallback, useState } from 'react';

export function useCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const updateSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    setDimensions({ width: rect.width, height: rect.height });
  }, []);

  useEffect(() => {
    updateSize();

    const observer = new ResizeObserver(updateSize);
    const parent = canvasRef.current?.parentElement;
    if (parent) observer.observe(parent);

    return () => observer.disconnect();
  }, [updateSize]);

  const getContext = useCallback((): CanvasRenderingContext2D | null => {
    return canvasRef.current?.getContext('2d') ?? null;
  }, []);

  return { canvasRef, dimensions, getContext, updateSize };
}
