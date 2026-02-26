import { useReducer, useCallback, useEffect, useRef } from 'react';
import type { GameState, GameAction, GridSize } from '@/types';
import { DEFAULT_GRID_SIZE, SPEED_DEFAULT, ZOOM_DEFAULT } from '@/constants/defaults';
import { createGrid, clearGrid, randomizeGrid, toggleCell, setCells, resizeGrid } from '@/engine/grid';
import { stampPattern } from '@/engine/patterns';
import { CONWAY_RULE } from '@/engine/simulation';
import { loadFromStorage, saveToStorage } from '@/utils/helpers';

const STORAGE_KEY = 'lifegame-state';
const SAVE_DEBOUNCE_MS = 300;

interface SavedState {
  grid: number[];
  generation: number;
  rows: number;
  cols: number;
}

function loadSavedGrid(size: GridSize): { grid: Uint8Array; generation: number } | null {
  const saved = loadFromStorage<SavedState | null>(STORAGE_KEY, null);
  if (!saved || !saved.grid || saved.rows !== size.rows || saved.cols !== size.cols) return null;
  return {
    grid: new Uint8Array(saved.grid),
    generation: saved.generation || 0,
  };
}

function createInitialState(size: GridSize = DEFAULT_GRID_SIZE): GameState {
  const saved = loadSavedGrid(size);
  return {
    grid: saved ? saved.grid : createGrid(size),
    size,
    generation: saved ? saved.generation : 0,
    running: false,
    speed: SPEED_DEFAULT,
    viewport: { offsetX: 0, offsetY: 0, scale: ZOOM_DEFAULT },
    paintMode: false,
    wrapEdges: false,
    rule: CONWAY_RULE,
    showAging: false,
    populationHistory: [],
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
    case 'STEP': {
      const pop = countAliveFast(action.nextGrid);
      const history = [...state.populationHistory, pop];
      if (history.length > 100) history.shift();
      return {
        ...state,
        grid: action.nextGrid,
        generation: state.generation + 1,
        populationHistory: history,
      };
    }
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
        populationHistory: [],
      };
    case 'RANDOMIZE':
      return {
        ...state,
        grid: randomizeGrid(state.size),
        generation: 0,
        running: false,
        populationHistory: [],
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
    case 'TOGGLE_WRAP_EDGES':
      return { ...state, wrapEdges: !state.wrapEdges };
    case 'SET_RULE':
      return { ...state, rule: action.rule };
    case 'SET_GRID_SIZE': {
      const newGrid = resizeGrid(state.grid, state.size, action.size);
      return {
        ...state,
        grid: newGrid,
        size: action.size,
        generation: 0,
        running: false,
        populationHistory: [],
      };
    }
    case 'LOAD_GRID':
      return {
        ...state,
        grid: action.grid,
        generation: action.generation,
        running: false,
        populationHistory: [],
      };
    case 'TOGGLE_AGING':
      return { ...state, showAging: !state.showAging };
    case 'UNDO':
      return {
        ...state,
        grid: action.grid,
        generation: action.generation,
        populationHistory: [],
      };
    case 'REDO':
      return {
        ...state,
        grid: action.grid,
        generation: action.generation,
        populationHistory: [],
      };
    default: {
      const _exhaustiveCheck: never = action;
      return _exhaustiveCheck ? state : state;
    }
  }
}

function countAliveFast(grid: Uint8Array): number {
  let count = 0;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i]) count++;
  }
  return count;
}

export function useGameState() {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialState());

  // Debounced persistence to localStorage
  const saveTimerRef = useRef<number>(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    // Save on grid-changing actions (debounced)
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      const s = stateRef.current;
      const data: SavedState = {
        grid: Array.from(s.grid),
        generation: s.generation,
        rows: s.size.rows,
        cols: s.size.cols,
      };
      saveToStorage(STORAGE_KEY, data);
    }, SAVE_DEBOUNCE_MS);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state.grid, state.generation]);

  const toggleCellAction = useCallback(
    (row: number, col: number) => dispatch({ type: 'TOGGLE_CELL', row, col }),
    [],
  );

  return { state, dispatch, toggleCell: toggleCellAction };
}
