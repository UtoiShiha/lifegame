import { useEffect, useRef, useCallback } from 'react';
import type { GameState, GameAction } from '@/types';
import { step } from '@/engine/simulation';

export function useGameLoop(state: GameState, dispatch: React.Dispatch<GameAction>) {
  const stateRef = useRef(state);
  stateRef.current = state;

  const lastStepRef = useRef(0);

  const doStep = useCallback(() => {
    const { grid, size, wrapEdges, rule, showAging } = stateRef.current;
    const result = step(grid, size, wrapEdges, rule, showAging);
    dispatch({ type: 'STEP', nextGrid: result.grid, changedCells: result.changedCells });
    return result.changedCells;
  }, [dispatch]);

  useEffect(() => {
    if (!state.running) return;

    let rafId: number;

    const loop = (timestamp: number) => {
      const interval = 1000 / stateRef.current.speed;
      if (timestamp - lastStepRef.current >= interval) {
        lastStepRef.current = timestamp;
        doStep();
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(rafId);
  }, [state.running, doStep]);

  return { doStep };
}
