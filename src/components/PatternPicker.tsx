import { useState } from 'react';
import type { PatternData, PatternCategory } from '@/types';
import { PATTERNS, PATTERN_CATEGORIES } from '@/constants/patterns';
import { RotateIcon, FlipIcon } from './icons';

interface PatternPickerProps {
  selected: PatternData | null;
  customPatterns: PatternData[];
  onSelect: (pattern: PatternData | null) => void;
  onRotate: () => void;
  onFlip: () => void;
  onDeleteCustom: (name: string) => void;
}

export function PatternPicker({
  selected,
  customPatterns,
  onSelect,
  onRotate,
  onFlip,
  onDeleteCustom,
}: PatternPickerProps) {
  const [activeCategory, setActiveCategory] = useState<PatternCategory | 'custom'>('still');

  const allCategories = [
    ...PATTERN_CATEGORIES,
    ...(customPatterns.length > 0 ? [{ key: 'custom' as const, label: 'Custom' }] : []),
  ];

  const filteredPatterns =
    activeCategory === 'custom'
      ? customPatterns
      : PATTERNS.filter((p) => p.category === activeCategory);

  return (
    <div className="flex flex-col gap-2 px-2">
      <div className="flex items-center justify-between">
        <span className="text-[var(--text-secondary)] text-xs font-medium">Patterns</span>
        {selected && (
          <div className="flex gap-1">
            <button
              onClick={onRotate}
              className="w-7 h-7 flex items-center justify-center rounded-lg
                         text-[var(--text-secondary)] hover:bg-[var(--surface-border)]
                         active:scale-95 transition-all duration-150"
              aria-label="Rotate pattern"
            >
              <RotateIcon size={14} />
            </button>
            <button
              onClick={onFlip}
              className="w-7 h-7 flex items-center justify-center rounded-lg
                         text-[var(--text-secondary)] hover:bg-[var(--surface-border)]
                         active:scale-95 transition-all duration-150"
              aria-label="Flip pattern"
            >
              <FlipIcon size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Category tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 -mx-2 px-2 scrollbar-hide">
        {allCategories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-medium
                       transition-all duration-150
                       ${activeCategory === cat.key
                         ? 'bg-[var(--accent)] text-white'
                         : 'text-[var(--text-secondary)] hover:bg-[var(--surface-border)]'}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Pattern buttons */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-2 px-2 scrollbar-hide">
        {filteredPatterns.map((pattern) => (
          <div key={pattern.name} className="relative shrink-0">
            <button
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
            {activeCategory === 'custom' && (
              <button
                onClick={(e) => { e.stopPropagation(); onDeleteCustom(pattern.name); }}
                className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center
                           rounded-full bg-red-500 text-white text-[8px] leading-none"
                aria-label={`Delete ${pattern.label}`}
              >
                x
              </button>
            )}
          </div>
        ))}
        {filteredPatterns.length === 0 && (
          <span className="text-[var(--text-secondary)] text-xs py-1">No patterns</span>
        )}
      </div>
    </div>
  );
}
