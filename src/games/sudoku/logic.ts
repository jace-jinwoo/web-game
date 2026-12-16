import { mulberry32, shuffleWith } from "../../../lib/rng";

/** 퍼즐 생성에 쓰는 난수. 오늘의 퍼즐은 날짜 시드로 바꿔서 모두에게 같은 판이 나오게 해요. */
let rand: () => number = Math.random;
const shuffle = <T,>(arr: readonly T[]) => shuffleWith(arr, rand);

export type Grid = number[]; // 81칸, 0 = 빈칸
export type Level = "easy" | "normal" | "hard";

export const CLUES: Record<Level, number> = { easy: 40, normal: 32, hard: 26 };

const peersCache: number[][] = Array.from({ length: 81 }, (_, i) => {
  const r = Math.floor(i / 9);
  const c = i % 9;
  const set = new Set<number>();
  for (let k = 0; k < 9; k++) {
    set.add(r * 9 + k);
    set.add(k * 9 + c);
  }
  const br = r - (r % 3);
  const bc = c - (c % 3);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) set.add((br + y) * 9 + bc + x);
  set.delete(i);
  return [...set];
});

export const peers = (i: number) => peersCache[i];

function candidates(g: Grid, i: number): number[] {
  const used = new Set<number>();
  for (const p of peersCache[i]) if (g[p]) used.add(g[p]);
  const out: number[] = [];
  for (let n = 1; n <= 9; n++) if (!used.has(n)) out.push(n);
  return out;
}

/** 해의 개수를 limit 개까지만 센다. (유일해 검사용) */
export function countSolutions(g: Grid, limit = 2): number {
  const work = [...g];
  let found = 0;
  const rec = (): void => {
    if (found >= limit) return;
    let best = -1;
    let bestC: number[] = [];
    for (let i = 0; i < 81; i++) {
      if (work[i]) continue;
      const c = candidates(work, i);
      if (best === -1 || c.length < bestC.length) {
        best = i;
        bestC = c;
        if (c.length === 0) return;
        if (c.length === 1) break;
      }
    }
    if (best === -1) {
      found += 1;
      return;
    }
    for (const n of bestC) {
      work[best] = n;
      rec();
      if (found >= limit) break;
    }
    work[best] = 0;
  };
  rec();
  return found;
}

export function randomSolved(): Grid {
  const g: Grid = Array(81).fill(0);
  const rec = (): boolean => {
    let best = -1;
    let bestC: number[] = [];
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const c = candidates(g, i);
      if (best === -1 || c.length < bestC.length) {
        best = i;
        bestC = c;
        if (c.length === 0) return false;
      }
    }
    if (best === -1) return true;
    for (const n of shuffle(bestC)) {
      g[best] = n;
      if (rec()) return true;
    }
    g[best] = 0;
    return false;
  };
  rec();
  return g;
}

/** 한 번의 시도: 유일해를 유지하면서 칸을 비운다. */
function carve(solution: Grid, target: number): Grid {
  const puzzle = [...solution];
  let clues = 81;
  for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k))) {
    if (clues <= target) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, 2) !== 1) puzzle[i] = keep;
    else clues -= 1;
  }
  return puzzle;
}

/** 유일해를 유지하면서 칸을 비워 문제를 만든다. 목표 힌트 수에 못 미치면 몇 번 더 시도한다. */
export function makePuzzle(level: Level, seed?: number): { puzzle: Grid; solution: Grid } {
  rand = seed === undefined ? Math.random : mulberry32(seed);
  try {
    return makePuzzleInner(level);
  } finally {
    rand = Math.random;
  }
}

function makePuzzleInner(level: Level): { puzzle: Grid; solution: Grid } {
  const target = CLUES[level];
  let best: { puzzle: Grid; solution: Grid } | null = null;
  let bestClues = 82;
  for (let attempt = 0; attempt < 8; attempt++) {
    const solution = randomSolved();
    const puzzle = carve(solution, target);
    const clues = puzzle.filter(Boolean).length;
    if (clues < bestClues) {
      best = { puzzle, solution };
      bestClues = clues;
    }
    if (clues <= target) break;
  }
  return best as { puzzle: Grid; solution: Grid };
}

/** 같은 줄/칸/박스에서 겹치는 칸의 인덱스 */
export function conflicts(g: Grid): Set<number> {
  const bad = new Set<number>();
  for (let i = 0; i < 81; i++) {
    if (!g[i]) continue;
    for (const p of peersCache[i]) if (g[p] === g[i]) bad.add(i);
  }
  return bad;
}

export const isComplete = (g: Grid, solution: Grid) => g.every((v, i) => v === solution[i]);
