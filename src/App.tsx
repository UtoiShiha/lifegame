import { useCallback, useRef, useState } from 'react';
import type { Viewport, PatternData } from '@/types';
import { useGameState } from '@/hooks/useGameState';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useTheme } from '@/hooks/useTheme';
import { CELL_SIZE, DEFAULT_GRID_SIZE } from '@/constants/defaults';
import { Header } from '@/components/Header';
import { GameCanvas } from '@/components/GameCanvas';
import { BottomSheet } from '@/components/BottomSheet';

export default function App() {
  const { state, dispatch } = useGameState();
  const { mode, toggle: toggleTheme, colors } = useTheme();
  const [selectedPattern, setSelectedPattern] = useState<PatternData | null>(null);
  const changedCellsRef = useRef<Array<[number, number]> | null>(null);

  const { doStep } = useGameLoop(state, dispatch);

  const handleViewportChange = useCallback(
    (viewport: Viewport) => dispatch({ type: 'SET_VIEWPORT', viewport }),
    [dispatch],
  );

  const handleToggleCell = useCallback(
    (row: number, col: number) => {
      dispatch({ type: 'TOGGLE_CELL', row, col });
      changedCellsRef.current = null; // force full redraw
    },
    [dispatch],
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
      dispatch({ type: 'STAMP_PATTERN', pattern, row, col });
      changedCellsRef.current = null;
    },
    [dispatch],
  );

  const handleStep = useCallback(() => {
    const changed = doStep();
    changedCellsRef.current = changed;
  }, [doStep]);

  const handleClear = useCallback(() => {
    dispatch({ type: 'CLEAR' });
    changedCellsRef.current = null;
  }, [dispatch]);

  const handleRandomize = useCallback(() => {
    dispatch({ type: 'RANDOMIZE' });
    // Center viewport on grid
    const totalWidth = DEFAULT_GRID_SIZE.cols * CELL_SIZE;
    const totalHeight = DEFAULT_GRID_SIZE.rows * CELL_SIZE;
    dispatch({
      type: 'SET_VIEWPORT',
      viewport: {
        offsetX: -totalWidth / 2 + window.innerWidth / 2,
        offsetY: -totalHeight / 2 + window.innerHeight / 2,
        scale: 1,
      },
    });
    changedCellsRef.current = null;
  }, [dispatch]);

  return (
    <div className="flex flex-col h-[100dvh] bg-[var(--bg)] select-none">
      <Header
        generation={state.generation}
        themeMode={mode}
        onThemeToggle={toggleTheme}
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
        selectedPattern={selectedPattern}
        onToggleRunning={() => dispatch({ type: 'TOGGLE_RUNNING' })}
        onStep={handleStep}
        onClear={handleClear}
        onRandomize={handleRandomize}
        onSpeedChange={(speed) => dispatch({ type: 'SET_SPEED', speed })}
        onTogglePaintMode={() => dispatch({ type: 'TOGGLE_PAINT_MODE' })}
        onSelectPattern={setSelectedPattern}
      />
    </div>
  );
}
