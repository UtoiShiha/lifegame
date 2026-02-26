import { useReducer, useCallback } from 'react';
import type { GameState, GameAction, GridSize } from '@/types';
import { DEFAULT_GRID_SIZE, SPEED_DEFAULT, ZOOM_DEFAULT } from '@/constants/defaults';
import { createGrid, clearGrid, randomizeGrid, toggleCell, setCells } from '@/engine/grid';
import { stampPattern } from '@/engine/patterns';

function createInitialState(size: GridSize = DEFAULT_GRID_SIZE): GameState {
  return {
    grid: createGrid(size),
    size,
    generation: 0,
    running: false,
    speed: SPEED_DEFAULT,
    viewport: { offsetX: 0, offsetY: 0, scale: ZOOM_DEFAULT },
    paintMode: false,
  };
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'TOGGLE_CELL':
      return {
        ...state,
        grid: toggleCell(state.grid, state.size.cols, action.row, action.col),
      };
    case 'SET_CELLS':
      return {
        ...state,
        grid: setCells(state.grid, state.size.cols, action.cells),
      };
    case 'STEP':
      return {
        ...state,
        grid: action.nextGrid,
        generation: state.generation + 1,
      };
    case 'TOGGLE_RUNNING':
      return { ...state, running: !state.running };
    case 'SET_RUNNING':
      return { ...state, running: action.running };
    case 'SET_SPEED':
      return { ...state, speed: action.speed };
    case 'CLEAR':
      return {
        ...state,
        grid: clearGrid(state.grid),
        generation: 0,
        running: false,
      };
    case 'RANDOMIZE':
      return {
        ...state,
        grid: randomizeGrid(state.size),
        generation: 0,
        running: false,
      };
    case 'SET_VIEWPORT':
      return { ...state, viewport: action.viewport };
    case 'TOGGLE_PAINT_MODE':
      return { ...state, paintMode: !state.paintMode };
    case 'STAMP_PATTERN':
      return {
        ...state,
        grid: stampPattern(state.grid, state.size, action.pattern, action.row, action.col),
      };
    default:
      return state;
  }
}

export function useGameState() {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialState());

  const toggleCell = useCallback(
    (row: number, col: number) => dispatch({ type: 'TOGGLE_CELL', row, col }),
    [],
  );

  return { state, dispatch, toggleCell };
}
