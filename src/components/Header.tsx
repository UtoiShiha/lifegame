import type { ThemeMode } from '@/types';
import { GenerationCounter } from './GenerationCounter';
import { ThemeToggle } from './ThemeToggle';
import { HelpIcon } from './icons';

interface HeaderProps {
  generation: number;
  population: number;
  themeMode: ThemeMode;
  onThemeToggle: () => void;
  onToggleHelp: () => void;
}

export function Header({ generation, population, themeMode, onThemeToggle, onToggleHelp }: HeaderProps) {
  return (
    <header
      className="h-12 flex items-center justify-between px-4 shrink-0 z-20
                 backdrop-blur-2xl bg-[var(--surface)] border-b border-[var(--surface-border)]"
    >
      <h1 className="text-[var(--text)] text-sm font-semibold tracking-tight">
        Game of Life
      </h1>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-[var(--text-secondary)] text-xs font-medium uppercase tracking-wider">Pop</span>
          <span
            className="text-[var(--text)] text-sm font-semibold min-w-[4ch] text-right"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {population.toLocaleString()}
          </span>
        </div>
        <GenerationCounter generation={generation} />
        <ThemeToggle mode={themeMode} onToggle={onThemeToggle} />
        <button
          onClick={onToggleHelp}
          className="w-9 h-9 flex items-center justify-center rounded-full
                     hover:bg-[var(--surface)] active:scale-95 transition-all duration-150
                     text-[var(--text-secondary)]"
          aria-label="Help"
        >
          <HelpIcon size={18} />
        </button>
      </div>
    </header>
  );
}
