import { PlayIcon, PauseIcon, StepIcon, TrashIcon, ShuffleIcon, UndoIcon, RedoIcon } from './icons';

interface ControlBarProps {
  running: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onToggleRunning: () => void;
  onStep: () => void;
  onClear: () => void;
  onRandomize: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

export function ControlBar({
  running,
  canUndo,
  canRedo,
  onToggleRunning,
  onStep,
  onClear,
  onRandomize,
  onUndo,
  onRedo,
}: ControlBarProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      <ControlButton onClick={onUndo} label="Undo" disabled={!canUndo}>
        <UndoIcon size={16} />
      </ControlButton>
      <ControlButton onClick={onClear} label="Clear">
        <TrashIcon size={18} />
      </ControlButton>
      <ControlButton onClick={onRandomize} label="Randomize">
        <ShuffleIcon size={18} />
      </ControlButton>
      <button
        onClick={onToggleRunning}
        className="w-12 h-12 flex items-center justify-center rounded-full
                   bg-[var(--accent)] text-white
                   active:scale-95 transition-all duration-150 shadow-lg"
        aria-label={running ? 'Pause' : 'Play'}
      >
        {running ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
      </button>
      <ControlButton onClick={onStep} label="Step" disabled={running}>
        <StepIcon size={18} />
      </ControlButton>
      <ControlButton onClick={onRedo} label="Redo" disabled={!canRedo}>
        <RedoIcon size={16} />
      </ControlButton>
    </div>
  );
}

function ControlButton({
  onClick,
  label,
  disabled,
  children,
}: {
  onClick: () => void;
  label: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-11 h-11 flex items-center justify-center rounded-2xl
                 bg-[var(--surface)] border border-[var(--surface-border)]
                 text-[var(--text)] disabled:opacity-30
                 active:scale-95 transition-all duration-150"
      aria-label={label}
    >
      {children}
    </button>
  );
}
