import { SPEED_MIN, SPEED_MAX } from '@/constants/defaults';

interface SpeedSliderProps {
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export function SpeedSlider({ speed, onSpeedChange }: SpeedSliderProps) {
  return (
    <div className="flex items-center gap-3 px-2">
      <span className="text-[var(--text-secondary)] text-xs font-medium w-12 shrink-0">
        Speed
      </span>
      <input
        type="range"
        min={SPEED_MIN}
        max={SPEED_MAX}
        value={speed}
        onChange={(e) => onSpeedChange(Number(e.target.value))}
        className="flex-1 h-1 accent-[var(--accent)] bg-[var(--surface-border)] rounded-full
                   appearance-none cursor-pointer
                   [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                   [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--accent)]
                   [&::-webkit-slider-thumb]:shadow-md"
      />
      <span
        className="text-[var(--text)] text-xs font-semibold w-8 text-right"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {speed}
      </span>
    </div>
  );
}
