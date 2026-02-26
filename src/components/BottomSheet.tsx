import { useState } from 'react';
import type { PatternData } from '@/types';
import { ControlBar } from './ControlBar';
import { SpeedSlider } from './SpeedSlider';
import { PatternPicker } from './PatternPicker';
import { PaintIcon, ChevronUpIcon, ChevronDownIcon } from './icons';

interface BottomSheetProps {
  running: boolean;
  speed: number;
  paintMode: boolean;
  selectedPattern: PatternData | null;
  onToggleRunning: () => void;
  onStep: () => void;
  onClear: () => void;
  onRandomize: () => void;
  onSpeedChange: (speed: number) => void;
  onTogglePaintMode: () => void;
  onSelectPattern: (pattern: PatternData | null) => void;
}

export function BottomSheet({
  running,
  speed,
  paintMode,
  selectedPattern,
  onToggleRunning,
  onStep,
  onClear,
  onRandomize,
  onSpeedChange,
  onTogglePaintMode,
  onSelectPattern,
}: BottomSheetProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="shrink-0 z-20 backdrop-blur-2xl bg-[var(--surface)]
                 border-t border-[var(--surface-border)]
                 transition-all duration-300 ease-out"
    >
      {/* Handle + Toggle */}
      <div className="flex items-center justify-between px-4 pt-2 pb-1">
        <button
          onClick={onTogglePaintMode}
          className={`w-9 h-9 flex items-center justify-center rounded-full
                     transition-all duration-150 active:scale-95
                     ${paintMode ? 'bg-[var(--accent)] text-white' : 'text-[var(--text)] hover:bg-[var(--surface)]'}`}
          aria-label={paintMode ? 'Disable paint mode' : 'Enable paint mode'}
        >
          <PaintIcon size={18} />
        </button>

        <button
          onClick={() => setExpanded(!expanded)}
          className="w-9 h-9 flex items-center justify-center rounded-full
                     text-[var(--text-secondary)] hover:bg-[var(--surface)]
                     active:scale-95 transition-all duration-150"
          aria-label={expanded ? 'Collapse panel' : 'Expand panel'}
        >
          {expanded ? <ChevronDownIcon size={18} /> : <ChevronUpIcon size={18} />}
        </button>
      </div>

      {/* Main controls */}
      <div className="px-4 pb-3">
        <ControlBar
          running={running}
          onToggleRunning={onToggleRunning}
          onStep={onStep}
          onClear={onClear}
          onRandomize={onRandomize}
        />
      </div>

      {/* Expandable section */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          expanded ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 pb-4 flex flex-col gap-3">
          <SpeedSlider speed={speed} onSpeedChange={onSpeedChange} />
          <PatternPicker selected={selectedPattern} onSelect={onSelectPattern} />
        </div>
      </div>

      {/* Safe area spacer for iOS */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </div>
  );
}
