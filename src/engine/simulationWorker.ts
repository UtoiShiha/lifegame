/// <reference lib="webworker" />

interface WorkerMessage {
  grid: ArrayBuffer;
  rows: number;
  cols: number;
  wrapEdges: boolean;
  birthSet: number[];
  survivalSet: number[];
  aging: boolean;
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const { grid: gridBuffer, rows, cols, wrapEdges, birthSet, survivalSet, aging } = e.data;
  const grid = new Uint8Array(gridBuffer);
  const next = new Uint8Array(grid.length);
  const changedCells: number[] = []; // flat pairs [r, c, r, c, ...]

  const birth = new Set(birthSet);
  const survival = new Set(survivalSet);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let neighbors = 0;

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          let nr: number, nc: number;
          if (wrapEdges) {
            nr = ((r + dr) % rows + rows) % rows;
            nc = ((c + dc) % cols + cols) % cols;
          } else {
            nr = r + dr;
            nc = c + dc;
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          }
          if (grid[nr * cols + nc]!) neighbors++;
        }
      }

      const idx = r * cols + c;
      const current = grid[idx]!;
      const alive = current > 0;

      let nextState: number;
      if (alive) {
        if (survival.has(neighbors)) {
          nextState = aging ? Math.min(current + 1, 255) : 1;
        } else {
          nextState = 0;
        }
      } else {
        nextState = birth.has(neighbors) ? 1 : 0;
      }

      next[idx] = nextState;
      if ((nextState > 0) !== alive || (aging && nextState !== current)) {
        changedCells.push(r, c);
      }
    }
  }

  const nextBuffer = next.buffer;
  (self as unknown as DedicatedWorkerGlobalScope).postMessage(
    { grid: nextBuffer, changedCells },
    { transfer: [nextBuffer] },
  );
};
