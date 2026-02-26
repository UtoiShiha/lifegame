import type { PatternData } from '@/types';
import { PATTERNS } from '@/constants/patterns';

interface PatternPickerProps {
  selected: PatternData | null;
  onSelect: (pattern: PatternData | null) => void;
}

export function PatternPicker({ selected, onSelect }: PatternPickerProps) {
  return (
    <div className="flex flex-col gap-2 px-2">
      <span className="text-[var(--text-secondary)] text-xs font-medium">
        Patterns
      </span>
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-2 px-2 scrollbar-hide">
        {PATTERNS.map((pattern) => (
          <button
            key={pattern.name}
            onClick={() => onSelect(selected?.name === pattern.name ? null : pattern)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium
                       transition-all duration-150 active:scale-95
                       ${
                         selected?.name === pattern.name
                           ? 'bg-[var(--accent)] text-white'
                           : 'bg-[var(--surface)] border border-[var(--surface-border)] text-[var(--text)]'
                       }`}
          >
            {pattern.label}
          </button>
        ))}
      </div>
    </div>
  );
}
