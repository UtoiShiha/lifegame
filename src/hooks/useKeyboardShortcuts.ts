import { useEffect } from 'react';

interface KeyboardShortcutActions {
  onToggleRunning: () => void;
  onStep: () => void;
  onClear: () => void;
  onRandomize: () => void;
  onTogglePaintMode: () => void;
  onToggleTheme: () => void;
  onSpeedUp: () => void;
  onSpeedDown: () => void;
  onDeselectPattern: () => void;
  onToggleHelp: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onRotatePattern: () => void;
  onFlipPattern: () => void;
  onScreenshot: () => void;
}

export function useKeyboardShortcuts(actions: KeyboardShortcutActions) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ignore when typing in input elements
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          actions.onToggleRunning();
          break;
        case 'n':
        case 'ArrowRight':
          e.preventDefault();
          actions.onStep();
          break;
        case 'c':
          if (!e.ctrlKey && !e.metaKey) {
            actions.onClear();
          }
          break;
        case 'r':
          if (!e.ctrlKey && !e.metaKey) {
            actions.onRandomize();
          }
          break;
        case 'p':
          actions.onTogglePaintMode();
          break;
        case 't':
          actions.onToggleTheme();
          break;
        case '+':
        case '=':
          actions.onSpeedUp();
          break;
        case '-':
          actions.onSpeedDown();
          break;
        case 'Escape':
          actions.onDeselectPattern();
          break;
        case '?':
          actions.onToggleHelp();
          break;
        case 'f':
          if (!e.ctrlKey && !e.metaKey) {
            actions.onFlipPattern();
          }
          break;
        case 'z':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.shiftKey) {
              actions.onRedo();
            } else {
              actions.onUndo();
            }
          }
          break;
        case 'y':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            actions.onRedo();
          }
          break;
        case 's':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            actions.onScreenshot();
          }
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [actions]);
}
