import { useEffect, useRef } from 'react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Space', action: 'Play / Pause' },
  { key: 'N / →', action: 'Step forward' },
  { key: 'C', action: 'Clear grid' },
  { key: 'R', action: 'Randomize' },
  { key: 'P', action: 'Toggle paint mode' },
  { key: 'T', action: 'Toggle theme' },
  { key: '+ / -', action: 'Speed up / down' },
  { key: '?', action: 'Toggle help' },
  { key: 'Esc', action: 'Deselect pattern' },
  { key: 'F', action: 'Flip pattern' },
  { key: 'Ctrl+Z', action: 'Undo' },
  { key: 'Ctrl+Shift+Z', action: 'Redo' },
  { key: 'Ctrl+S', action: 'Screenshot' },
];

export function HelpModal({ open, onClose }: HelpModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === '?') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-sm rounded-2xl p-6
                   backdrop-blur-2xl bg-[var(--surface)] border border-[var(--surface-border)]
                   shadow-2xl animate-in"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[var(--text)] text-base font-semibold">Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full
                       text-[var(--text-secondary)] hover:bg-[var(--surface-border)]
                       active:scale-95 transition-all duration-150"
            aria-label="Close"
          >
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          {SHORTCUTS.map(({ key, action }) => (
            <div key={key} className="flex items-center justify-between py-1">
              <span className="text-[var(--text-secondary)] text-xs">{action}</span>
              <kbd
                className="text-[var(--text)] text-xs font-mono px-2 py-0.5 rounded-md
                           bg-[var(--surface-border)] border border-[var(--surface-border)]"
              >
                {key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--surface-border)]">
          <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
            Pan by dragging. Pinch or scroll to zoom. Tap to toggle cells or place patterns.
          </p>
        </div>
      </div>
    </div>
  );
}
