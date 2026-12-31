import { tr } from "../../../lib/tr";

export const PALETTE = ["#ff6b81", "#ffd166", "#3ddc97", "#4dabf7", "#b583ff", "#ff9f43"];

export type FloodLevel = { key: string; label: string; size: number; colors: number; slack: number };

export const FLOOD_LEVELS: FloodLevel[] = [
  { key: "easy", label: tr("쉬움 (8×8 · 4색)"), size: 8, colors: 4, slack: 4 },
  { key: "normal", label: tr("보통 (12×12 · 5색)"), size: 12, colors: 5, slack: 5 },
  { key: "hard", label: tr("어려움 (16×16 · 6색)"), size: 16, colors: 6, slack: 6 },
];

export function makeBoard(size: number, colors: number): number[] {
  return Array.from({ length: size * size }, () => Math.floor(Math.random() * colors));
}

/** 왼쪽 위 칸과 이어진 같은 색 영역의 인덱스들 */
export function region(board: number[], size: number): number[] {
  const color = board[0];
  const seen = new Set<number>([0]);
  const stack = [0];
  while (stack.length) {
    const i = stack.pop() as number;
    const r = Math.floor(i / size);
    const c = i % size;
    const next: number[] = [];
    if (r > 0) next.push(i - size);
    if (r < size - 1) next.push(i + size);
    if (c > 0) next.push(i - 1);
    if (c < size - 1) next.push(i + 1);
    for (const n of next) {
      if (!seen.has(n) && board[n] === color) {
        seen.add(n);
        stack.push(n);
      }
    }
  }
  return [...seen];
}

/** 왼쪽 위 영역을 color 로 칠한다. 바뀌지 않으면 null. */
export function fill(board: number[], size: number, color: number): number[] | null {
  if (board[0] === color) return null;
  const reg = region(board, size);
  const next = [...board];
  for (const i of reg) next[i] = color;
  return next;
}

export const isFlooded = (board: number[]) => board.every((v) => v === board[0]);

/** 매번 가장 큰 영역이 되는 색을 고르는 방식으로 풀었을 때의 이동 횟수 */
export function greedyMoves(board: number[], size: number, colors: number): number {
  let b = board;
  let n = 0;
  while (!isFlooded(b) && n < 500) {
    let best = -1;
    let bestSize = -1;
    for (let c = 0; c < colors; c++) {
      const nb = fill(b, size, c);
      if (!nb) continue;
      const sz = region(nb, size).length;
      if (sz > bestSize) {
        bestSize = sz;
        best = c;
      }
    }
    b = fill(b, size, best) as number[];
    n += 1;
  }
  return n;
}

/** 새 판과 이동 제한. 제한은 '컴퓨터식 풀이 + 여유분'이라 항상 풀 수 있어요. */
export function newGame(level: FloodLevel): { board: number[]; limit: number } {
  const board = makeBoard(level.size, level.colors);
  return { board, limit: greedyMoves(board, level.size, level.colors) + level.slack };
}
