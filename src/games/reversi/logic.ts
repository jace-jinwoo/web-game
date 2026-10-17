export const N = 8;
export type Disc = 0 | 1 | 2; // 0 빈칸, 1 흑(사람), 2 백(컴퓨터)
export type Board = Disc[];

const DIRS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

export function initialBoard(): Board {
  const b = Array(N * N).fill(0) as Board;
  b[3 * N + 3] = 2;
  b[4 * N + 4] = 2;
  b[3 * N + 4] = 1;
  b[4 * N + 3] = 1;
  return b;
}

/** idx 에 who 가 두었을 때 뒤집히는 칸들 (둘 수 없으면 빈 배열) */
export function flips(b: Board, idx: number, who: Disc): number[] {
  if (b[idx] !== 0) return [];
  const r0 = Math.floor(idx / N);
  const c0 = idx % N;
  const opp: Disc = who === 1 ? 2 : 1;
  const out: number[] = [];
  for (const [dr, dc] of DIRS) {
    const line: number[] = [];
    let r = r0 + dr;
    let c = c0 + dc;
    while (r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === opp) {
      line.push(r * N + c);
      r += dr;
      c += dc;
    }
    if (line.length && r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === who) out.push(...line);
  }
  return out;
}

export function legalMoves(b: Board, who: Disc): number[] {
  const out: number[] = [];
  for (let i = 0; i < N * N; i++) if (flips(b, i, who).length) out.push(i);
  return out;
}

export function place(b: Board, idx: number, who: Disc): Board {
  const f = flips(b, idx, who);
  const next = [...b] as Board;
  next[idx] = who;
  for (const i of f) next[i] = who;
  return next;
}

export function count(b: Board): { black: number; white: number } {
  let black = 0;
  let white = 0;
  for (const v of b) {
    if (v === 1) black += 1;
    else if (v === 2) white += 1;
  }
  return { black, white };
}

// 모서리는 크게 가산, 모서리 옆 칸은 감산하는 고전적 가중치
const W = [
  100, -20, 10, 5, 5, 10, -20, 100,
  -20, -50, -2, -2, -2, -2, -50, -20,
  10, -2, 1, 1, 1, 1, -2, 10,
  5, -2, 1, 0, 0, 1, -2, 5,
  5, -2, 1, 0, 0, 1, -2, 5,
  10, -2, 1, 1, 1, 1, -2, 10,
  -20, -50, -2, -2, -2, -2, -50, -20,
  100, -20, 10, 5, 5, 10, -20, 100,
];

function evaluate(b: Board, who: Disc): number {
  const opp: Disc = who === 1 ? 2 : 1;
  let s = 0;
  for (let i = 0; i < N * N; i++) {
    if (b[i] === who) s += W[i];
    else if (b[i] === opp) s -= W[i];
  }
  s += (legalMoves(b, who).length - legalMoves(b, opp).length) * 3;
  return s;
}

function search(b: Board, turn: Disc, me: Disc, depth: number, alpha: number, beta: number): number {
  const opp: Disc = turn === 1 ? 2 : 1;
  const moves = legalMoves(b, turn);
  if (depth === 0) return evaluate(b, me);
  if (moves.length === 0) {
    if (legalMoves(b, opp).length === 0) {
      const { black, white } = count(b);
      const diff = me === 1 ? black - white : white - black;
      return diff * 1000;
    }
    return search(b, opp, me, depth - 1, alpha, beta);
  }
  if (turn === me) {
    let best = -Infinity;
    for (const m of moves) {
      best = Math.max(best, search(place(b, m, turn), opp, me, depth - 1, alpha, beta));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of moves) {
    best = Math.min(best, search(place(b, m, turn), opp, me, depth - 1, alpha, beta));
    beta = Math.min(beta, best);
    if (alpha >= beta) break;
  }
  return best;
}

export type AiLevel = "easy" | "normal" | "hard";

export function aiMove(b: Board, who: Disc, level: AiLevel): number {
  const moves = legalMoves(b, who);
  if (!moves.length) return -1;
  if (level === "easy") return moves[Math.floor(Math.random() * moves.length)];
  const depth = level === "normal" ? 2 : 4;
  const opp: Disc = who === 1 ? 2 : 1;
  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const s = search(place(b, m, who), opp, who, depth - 1, -Infinity, Infinity);
    if (s > bestScore) {
      bestScore = s;
      best = m;
    }
  }
  return best;
}
