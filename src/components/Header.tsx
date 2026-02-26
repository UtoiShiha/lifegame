import type { ThemeMode } from '@/types';
import { GenerationCounter } from './GenerationCounter';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  generation: number;
  themeMode: ThemeMode;
  onThemeToggle: () => void;
}

export function Header({ generation, themeMode, onThemeToggle }: HeaderProps) {
  return (
    <header
      className="h-12 flex items-center justify-between px-4 shrink-0 z-20
                 backdrop-blur-2xl bg-[var(--surface)] border-b border-[var(--surface-border)]"
    >
      <h1 className="text-[var(--text)] text-sm font-semibold tracking-tight">
        Game of Life
      </h1>
      <div className="flex items-center gap-3">
        <GenerationCounter generation={generation} />
        <ThemeToggle mode={themeMode} onToggle={onThemeToggle} />
      </div>
    </header>
  );
}
