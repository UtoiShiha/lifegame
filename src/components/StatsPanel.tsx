import { useRef, useEffect } from 'react';
import type { ThemeColors } from '@/types';

interface StatsPanelProps {
  populationHistory: number[];
  currentPopulation: number;
  colors: ThemeColors;
}

export function StatsPanel({ populationHistory, currentPopulation, colors }: StatsPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    // Clear
    ctx.clearRect(0, 0, w, h);

    if (populationHistory.length < 2) return;

    const data = populationHistory;
    const max = Math.max(...data, 1);
    const min = Math.min(...data);
    const padding = 2;
    const graphW = w - padding * 2;
    const graphH = h - padding * 2;

    // Draw fill
    ctx.beginPath();
    ctx.moveTo(padding, h - padding);

    for (let i = 0; i < data.length; i++) {
      const x = padding + (i / (data.length - 1)) * graphW;
      const y = padding + (1 - (data[i]! - min) / (max - min || 1)) * graphH;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(padding + graphW, h - padding);
    ctx.closePath();
    ctx.fillStyle = colors.accent + '20';
    ctx.fill();

    // Draw line
    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
      const x = padding + (i / (data.length - 1)) * graphW;
      const y = padding + (1 - (data[i]! - min) / (max - min || 1)) * graphH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [populationHistory, colors]);

  const max = populationHistory.length > 0 ? Math.max(...populationHistory) : 0;
  const min = populationHistory.length > 0 ? Math.min(...populationHistory) : 0;
  const prevPop = populationHistory.length > 1 ? populationHistory[populationHistory.length - 2]! : currentPopulation;
  const delta = currentPopulation - prevPop;

  return (
    <div className="flex flex-col gap-2 px-2">
      <span className="text-[var(--text-secondary)] text-xs font-medium">Statistics</span>
      <div className="flex gap-3 text-xs">
        <div className="flex flex-col">
          <span className="text-[var(--text-secondary)]">Pop</span>
          <span className="text-[var(--text)] font-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {currentPopulation.toLocaleString()}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[var(--text-secondary)]">Max</span>
          <span className="text-[var(--text)] font-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {max.toLocaleString()}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[var(--text-secondary)]">Min</span>
          <span className="text-[var(--text)] font-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {min.toLocaleString()}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[var(--text-secondary)]">Delta</span>
          <span
            className={`font-semibold ${delta > 0 ? 'text-green-500' : delta < 0 ? 'text-red-500' : 'text-[var(--text)]'}`}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {delta > 0 ? '+' : ''}{delta.toLocaleString()}
          </span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full h-12 rounded-lg"
        style={{ display: populationHistory.length > 1 ? 'block' : 'none' }}
      />
    </div>
  );
}
