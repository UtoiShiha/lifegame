import { useCallback, useMemo, useRef, useState } from 'react';
import type { Viewport, PatternData, GameRule, GridSize, Grid } from '@/types';
import { useGameState } from '@/hooks/useGameState';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useTheme } from '@/hooks/useTheme';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { CELL_SIZE, SPEED_MIN, SPEED_MAX } from '@/constants/defaults';
import { countAlive } from '@/engine/grid';
import { rotatePattern, flipPattern } from '@/engine/patterns';
import { toRLE } from '@/engine/rle';
import { parseRLE } from '@/engine/rle';
import { vibrateCell, vibratePattern, vibrateToggle } from '@/utils/haptics';
import { loadFromStorage, saveToStorage } from '@/utils/helpers';
import { Header } from '@/components/Header';
import { GameCanvas } from '@/components/GameCanvas';
import { BottomSheet } from '@/components/BottomSheet';
import { HelpModal } from '@/components/HelpModal';
import { RLEModal } from '@/components/RLEModal';
import { OnboardingTour } from '@/components/OnboardingTour';

const CUSTOM_PATTERNS_KEY = 'lifegame-custom-patterns';
const UNDO_LIMIT = 50;

export default function App() {
  const { state, dispatch } = useGameState();
  const { mode, toggle: toggleTheme, colors } = useTheme();
  const [selectedPattern, setSelectedPattern] = useState<PatternData | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showRLE, setShowRLE] = useState(false);
  const [customPatterns, setCustomPatterns] = useState<PatternData[]>(() =>
    loadFromStorage<PatternData[]>(CUSTOM_PATTERNS_KEY, []),
  );
  const changedCellsRef = useRef<Array<[number, number]> | null>(null);

  // Undo/Redo stacks
  const pastStatesRef = useRef<Array<{ grid: Grid; generation: number }>>([]);
  const futureStatesRef = useRef<Array<{ grid: Grid; generation: number }>>([]);

  const { doStep } = useGameLoop(state, dispatch);

  const population = useMemo(() => countAlive(state.grid), [state.grid]);

  // Helper to push current state to undo stack before mutations
  const pushUndo = useCallback(() => {
    pastStatesRef.current.push({
      grid: state.grid.slice(),
      generation: state.generation,
    });
    if (pastStatesRef.current.length > UNDO_LIMIT) {
      pastStatesRef.current.shift();
    }
    futureStatesRef.current = [];
  }, [state.grid, state.generation]);

  const handleViewportChange = useCallback(
    (viewport: Viewport) => dispatch({ type: 'SET_VIEWPORT', viewport }),
    [dispatch],
  );

  const handleToggleCell = useCallback(
    (row: number, col: number) => {
      pushUndo();
      dispatch({ type: 'TOGGLE_CELL', row, col });
      vibrateCell();
      changedCellsRef.current = null;
    },
    [dispatch, pushUndo],
  );

  const handlePaintCell = useCallback(
    (row: number, col: number, value: number) => {
      dispatch({ type: 'SET_CELLS', cells: [[row, col, value]] });
      changedCellsRef.current = null;
    },
    [dispatch],
  );

  const handleStampPattern = useCallback(
    (pattern: PatternData, row: number, col: number) => {
      pushUndo();
      dispatch({ type: 'STAMP_PATTERN', pattern, row, col });
      vibratePattern();
      changedCellsRef.current = null;
    },
    [dispatch, pushUndo],
  );

  const handleStep = useCallback(() => {
    const changed = doStep();
    changedCellsRef.current = changed;
  }, [doStep]);

  const handleClear = useCallback(() => {
    pushUndo();
    dispatch({ type: 'CLEAR' });
    changedCellsRef.current = null;
  }, [dispatch, pushUndo]);

  const handleRandomize = useCallback(() => {
    pushUndo();
    dispatch({ type: 'RANDOMIZE' });
    const totalWidth = state.size.cols * CELL_SIZE;
    const totalHeight = state.size.rows * CELL_SIZE;
    dispatch({
      type: 'SET_VIEWPORT',
      viewport: {
        offsetX: -totalWidth / 2 + window.innerWidth / 2,
        offsetY: -totalHeight / 2 + window.innerHeight / 2,
        scale: 1,
      },
    });
    changedCellsRef.current = null;
  }, [dispatch, pushUndo, state.size]);

  const handleToggleRunning = useCallback(() => {
    vibrateToggle();
    dispatch({ type: 'TOGGLE_RUNNING' });
  }, [dispatch]);

  const handleUndo = useCallback(() => {
    const past = pastStatesRef.current.pop();
    if (!past) return;
    futureStatesRef.current.push({
      grid: state.grid.slice(),
      generation: state.generation,
    });
    dispatch({ type: 'UNDO', grid: past.grid, generation: past.generation });
    changedCellsRef.current = null;
  }, [dispatch, state.grid, state.generation]);

  const handleRedo = useCallback(() => {
    const future = futureStatesRef.current.pop();
    if (!future) return;
    pastStatesRef.current.push({
      grid: state.grid.slice(),
      generation: state.generation,
    });
    dispatch({ type: 'REDO', grid: future.grid, generation: future.generation });
    changedCellsRef.current = null;
  }, [dispatch, state.grid, state.generation]);

  const handleRotatePattern = useCallback(() => {
    if (selectedPattern) {
      setSelectedPattern(rotatePattern(selectedPattern));
    }
  }, [selectedPattern]);

  const handleFlipPattern = useCallback(() => {
    if (selectedPattern) {
      setSelectedPattern(flipPattern(selectedPattern));
    }
  }, [selectedPattern]);

  const handleGridSizeChange = useCallback((size: GridSize) => {
    pushUndo();
    dispatch({ type: 'SET_GRID_SIZE', size });
    const totalWidth = size.cols * CELL_SIZE;
    const totalHeight = size.rows * CELL_SIZE;
    dispatch({
      type: 'SET_VIEWPORT',
      viewport: {
        offsetX: -totalWidth / 2 + window.innerWidth / 2,
        offsetY: -totalHeight / 2 + window.innerHeight / 2,
        scale: 1,
      },
    });
    changedCellsRef.current = null;
  }, [dispatch, pushUndo]);

  const handleRuleChange = useCallback((rule: GameRule) => {
    dispatch({ type: 'SET_RULE', rule });
  }, [dispatch]);

  const handleDeleteCustomPattern = useCallback((name: string) => {
    setCustomPatterns((prev) => {
      const next = prev.filter((p) => p.name !== name);
      saveToStorage(CUSTOM_PATTERNS_KEY, next);
      return next;
    });
    if (selectedPattern?.name === name) setSelectedPattern(null);
  }, [selectedPattern]);

  const handleScreenshot = useCallback(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `lifegame-gen${state.generation}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [state.generation]);

  const handleShare = useCallback(async () => {
    const rle = toRLE(state.grid, state.size);
    const encoded = btoa(rle);
    const url = `${window.location.origin}${window.location.pathname}#rle=${encoded}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Game of Life', url });
        return;
      } catch {
        // user cancelled or not supported
      }
    }

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // fallback: do nothing
    }
  }, [state.grid, state.size]);

  const handleRLEImport = useCallback((rleText: string) => {
    const pattern = parseRLE(rleText);
    if (!pattern) return;
    // Stamp at center
    const centerRow = Math.floor(state.size.rows / 2);
    const centerCol = Math.floor(state.size.cols / 2);
    pushUndo();
    dispatch({ type: 'STAMP_PATTERN', pattern, row: centerRow, col: centerCol });
    changedCellsRef.current = null;
  }, [dispatch, state.size, pushUndo]);

  const rleExport = useMemo(() => toRLE(state.grid, state.size), [state.grid, state.size]);

  const handleToggleHelp = useCallback(() => setShowHelp((v) => !v), []);

  // Load from URL hash on mount
  useState(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#rle=')) {
      try {
        const rle = atob(hash.slice(5));
        const pattern = parseRLE(rle);
        if (pattern) {
          const centerRow = Math.floor(state.size.rows / 2);
          const centerCol = Math.floor(state.size.cols / 2);
          dispatch({ type: 'STAMP_PATTERN', pattern, row: centerRow, col: centerCol });
          changedCellsRef.current = null;
          // Clear hash
          window.history.replaceState(null, '', window.location.pathname);
        }
      } catch {
        // invalid hash
      }
    }
  });

  // Keyboard shortcuts
  const shortcutActions = useMemo(
    () => ({
      onToggleRunning: handleToggleRunning,
      onStep: handleStep,
      onClear: handleClear,
      onRandomize: handleRandomize,
      onTogglePaintMode: () => dispatch({ type: 'TOGGLE_PAINT_MODE' }),
      onToggleTheme: toggleTheme,
      onSpeedUp: () =>
        dispatch({ type: 'SET_SPEED', speed: Math.min(state.speed + 5, SPEED_MAX) }),
      onSpeedDown: () =>
        dispatch({ type: 'SET_SPEED', speed: Math.max(state.speed - 5, SPEED_MIN) }),
      onDeselectPattern: () => setSelectedPattern(null),
      onToggleHelp: handleToggleHelp,
      onUndo: handleUndo,
      onRedo: handleRedo,
      onRotatePattern: handleRotatePattern,
      onFlipPattern: handleFlipPattern,
      onScreenshot: handleScreenshot,
    }),
    [
      handleToggleRunning, handleStep, handleClear, handleRandomize,
      dispatch, toggleTheme, state.speed, handleToggleHelp,
      handleUndo, handleRedo, handleRotatePattern, handleFlipPattern, handleScreenshot,
    ],
  );

  useKeyboardShortcuts(shortcutActions);

  return (
    <div className="flex flex-col h-[100dvh] bg-[var(--bg)] select-none">
      <Header
        generation={state.generation}
        population={population}
        themeMode={mode}
        onThemeToggle={toggleTheme}
        onToggleHelp={handleToggleHelp}
      />
      <GameCanvas
        state={state}
        colors={colors}
        selectedPattern={selectedPattern}
        changedCellsRef={changedCellsRef}
        onViewportChange={handleViewportChange}
        onToggleCell={handleToggleCell}
        onPaintCell={handlePaintCell}
        onStampPattern={handleStampPattern}
      />
      <BottomSheet
        running={state.running}
        speed={state.speed}
        paintMode={state.paintMode}
        wrapEdges={state.wrapEdges}
        showAging={state.showAging}
        selectedPattern={selectedPattern}
        customPatterns={customPatterns}
        gridSize={state.size}
        rule={state.rule}
        populationHistory={state.populationHistory}
        population={population}
        colors={colors}
        canUndo={pastStatesRef.current.length > 0}
        canRedo={futureStatesRef.current.length > 0}
        onToggleRunning={handleToggleRunning}
        onStep={handleStep}
        onClear={handleClear}
        onRandomize={handleRandomize}
        onSpeedChange={(speed) => dispatch({ type: 'SET_SPEED', speed })}
        onTogglePaintMode={() => dispatch({ type: 'TOGGLE_PAINT_MODE' })}
        onSelectPattern={setSelectedPattern}
        onRotatePattern={handleRotatePattern}
        onFlipPattern={handleFlipPattern}
        onToggleWrapEdges={() => dispatch({ type: 'TOGGLE_WRAP_EDGES' })}
        onToggleAging={() => dispatch({ type: 'TOGGLE_AGING' })}
        onGridSizeChange={handleGridSizeChange}
        onRuleChange={handleRuleChange}
        onDeleteCustomPattern={handleDeleteCustomPattern}
        onOpenRLE={() => setShowRLE(true)}
        onScreenshot={handleScreenshot}
        onShare={handleShare}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />
      <HelpModal open={showHelp} onClose={() => setShowHelp(false)} />
      <RLEModal
        open={showRLE}
        rleExport={rleExport}
        onImport={handleRLEImport}
        onClose={() => setShowRLE(false)}
      />
      <OnboardingTour onComplete={() => {}} />
    </div>
  );
}
