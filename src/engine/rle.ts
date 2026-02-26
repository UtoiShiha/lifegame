import type { Grid, GridSize, PatternData } from '@/types';

/**
 * Parse RLE (Run Length Encoded) format.
 * Format: header line "x = W, y = H, rule = ..." followed by encoded data.
 * b=dead, o=alive, $=end of row, !=end of pattern
 * Numbers prefix = run count.
 */
export function parseRLE(text: string): PatternData | null {
  const lines = text.split('\n').map((l) => l.trim());

  // Skip comment lines (starting with #)
  const dataLines = lines.filter((l) => !l.startsWith('#'));

  // Find header line
  const headerLine = dataLines.find((l) => l.startsWith('x'));
  let width = 0;
  let height = 0;

  if (headerLine) {
    const xMatch = headerLine.match(/x\s*=\s*(\d+)/);
    const yMatch = headerLine.match(/y\s*=\s*(\d+)/);
    if (xMatch) width = parseInt(xMatch[1]!, 10);
    if (yMatch) height = parseInt(yMatch[1]!, 10);
  }

  // Collect encoded data (everything after header, joined)
  const headerIndex = headerLine ? dataLines.indexOf(headerLine) : -1;
  const encoded = dataLines
    .slice(headerIndex + 1)
    .join('')
    .replace(/\s/g, '');

  const cells: Array<[number, number]> = [];
  let row = 0;
  let col = 0;
  let count = 0;
  let maxCol = 0;

  for (let i = 0; i < encoded.length; i++) {
    const ch = encoded[i]!;

    if (ch >= '0' && ch <= '9') {
      count = count * 10 + parseInt(ch, 10);
      continue;
    }

    const n = count || 1;
    count = 0;

    if (ch === 'b') {
      col += n;
    } else if (ch === 'o') {
      for (let j = 0; j < n; j++) {
        cells.push([row, col]);
        col++;
      }
    } else if (ch === '$') {
      if (col > maxCol) maxCol = col;
      row += n;
      col = 0;
    } else if (ch === '!') {
      break;
    }
  }

  if (col > maxCol) maxCol = col;
  if (!width) width = maxCol;
  if (!height) height = row + 1;

  if (cells.length === 0) return null;

  return {
    name: 'imported',
    label: 'Imported',
    width,
    height,
    cells,
  };
}

/**
 * Encode a grid region as RLE.
 */
export function toRLE(grid: Grid, size: GridSize): string {
  // Find bounding box
  let minR = size.rows, maxR = -1, minC = size.cols, maxC = -1;
  for (let r = 0; r < size.rows; r++) {
    for (let c = 0; c < size.cols; c++) {
      if (grid[r * size.cols + c]) {
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
      }
    }
  }

  if (maxR < 0) return 'x = 0, y = 0\n!';

  const w = maxC - minC + 1;
  const h = maxR - minR + 1;
  let header = `x = ${w}, y = ${h}, rule = B3/S23`;
  let data = '';

  for (let r = minR; r <= maxR; r++) {
    let runChar = '';
    let runLen = 0;

    for (let c = minC; c <= maxC; c++) {
      const alive = grid[r * size.cols + c]! > 0;
      const ch = alive ? 'o' : 'b';

      if (ch === runChar) {
        runLen++;
      } else {
        if (runLen > 0) {
          data += runLen > 1 ? `${runLen}${runChar}` : runChar;
        }
        runChar = ch;
        runLen = 1;
      }
    }

    // Flush remaining (skip trailing dead cells)
    if (runChar === 'o' && runLen > 0) {
      data += runLen > 1 ? `${runLen}${runChar}` : runChar;
    }

    if (r < maxR) {
      data += '$';
    }
  }

  data += '!';

  // Wrap lines at 70 chars
  let wrapped = '';
  for (let i = 0; i < data.length; i += 70) {
    wrapped += data.slice(i, i + 70) + '\n';
  }

  return `${header}\n${wrapped.trimEnd()}`;
}

/**
 * Encode cells from a pattern into RLE.
 */
export function patternToRLE(pattern: PatternData): string {
  let data = '';

  const cellSet = new Set(pattern.cells.map(([r, c]) => `${r},${c}`));

  for (let r = 0; r < pattern.height; r++) {
    let runChar = '';
    let runLen = 0;

    for (let c = 0; c < pattern.width; c++) {
      const ch = cellSet.has(`${r},${c}`) ? 'o' : 'b';

      if (ch === runChar) {
        runLen++;
      } else {
        if (runLen > 0) {
          data += runLen > 1 ? `${runLen}${runChar}` : runChar;
        }
        runChar = ch;
        runLen = 1;
      }
    }

    if (runChar === 'o' && runLen > 0) {
      data += runLen > 1 ? `${runLen}${runChar}` : runChar;
    }

    if (r < pattern.height - 1) {
      data += '$';
    }
  }

  data += '!';
  return `x = ${pattern.width}, y = ${pattern.height}, rule = B3/S23\n${data}`;
}
