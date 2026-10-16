import type { Dir, Entry, Puzzle } from "./crosswords";
import type { Word } from "./wordBank";
import { shuffleWith } from "./rng";

export type GenOptions = {
  /** 목표 낱말 수 */
  count: number;
  /** 가로·세로 최대 칸 수 */
  span: number;
  minLen: number;
  maxLen: number;
};

type Placed = { word: Word; chars: string[]; row: number; col: number; dir: Dir };

const k = (r: number, c: number) => `${r},${c}`;

/**
 * 배치가 올바른지 검사해요.
 *  - 겹치는 칸의 글자가 같아야 하고
 *  - 가로·세로로 2칸 이상 이어진 글자 줄이 "배치한 낱말"과 정확히 일치해야 해요.
 *    (우연히 붙어서 생기는 의도치 않은 낱말이 없어야 한다는 뜻)
 */
export function isValidLayout(placed: Placed[], span: number): boolean {
  const grid = new Map<string, string>();
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;

  for (const p of placed) {
    for (let i = 0; i < p.chars.length; i++) {
      const r = p.row + (p.dir === "down" ? i : 0);
      const c = p.col + (p.dir === "across" ? i : 0);
      const prev = grid.get(k(r, c));
      if (prev !== undefined && prev !== p.chars[i]) return false;
      grid.set(k(r, c), p.chars[i]);
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
      minC = Math.min(minC, c);
      maxC = Math.max(maxC, c);
    }
  }
  if (maxR - minR + 1 > span || maxC - minC + 1 > span) return false;

  const expected = new Set(
    placed.map((p) => `${p.dir === "across" ? "A" : "D"}:${p.row}:${p.col}:${p.chars.length}`),
  );
  const found = new Set<string>();

  for (let r = minR; r <= maxR; r++) {
    let c = minC;
    while (c <= maxC + 1) {
      if (grid.has(k(r, c))) {
        const start = c;
        while (grid.has(k(r, c))) c++;
        if (c - start >= 2) found.add(`A:${r}:${start}:${c - start}`);
      } else {
        c++;
      }
    }
  }
  for (let c = minC; c <= maxC; c++) {
    let r = minR;
    while (r <= maxR + 1) {
      if (grid.has(k(r, c))) {
        const start = r;
        while (grid.has(k(r, c))) r++;
        if (r - start >= 2) found.add(`D:${start}:${c}:${r - start}`);
      } else {
        r++;
      }
    }
  }

  if (found.size !== expected.size) return false;
  for (const f of found) if (!expected.has(f)) return false;
  return true;
}

function tryBuild(pool: Word[], opt: GenOptions, rand: () => number): Placed[] | null {
  const words = shuffleWith(pool, rand);
  const first = words[0];
  const placed: Placed[] = [
    { word: first, chars: Array.from(first.answer), row: 0, col: 0, dir: rand() < 0.5 ? "across" : "down" },
  ];
  const used = new Set([first.answer]);

  for (let w = 1; w < words.length && placed.length < opt.count; w++) {
    const cand = words[w];
    if (used.has(cand.answer)) continue;
    const chars = Array.from(cand.answer);

    const options: Placed[] = [];
    for (const p of placed) {
      const dir: Dir = p.dir === "across" ? "down" : "across";
      for (let i = 0; i < p.chars.length; i++) {
        for (let j = 0; j < chars.length; j++) {
          if (p.chars[i] !== chars[j]) continue;
          const row = p.dir === "across" ? p.row - j : p.row + i;
          const col = p.dir === "across" ? p.col + i : p.col - j;
          options.push({ word: cand, chars, row, col, dir });
        }
      }
    }
    if (!options.length) continue;

    for (const o of shuffleWith(options, rand)) {
      if (isValidLayout([...placed, o], opt.span)) {
        placed.push(o);
        used.add(cand.answer);
        break;
      }
    }
  }
  return placed.length >= opt.count ? placed : null;
}

/**
 * 낱말 은행에서 무작위로 크로스워드를 만들어요.
 * 실패하면 여러 번 재시도하고, 그래도 안 되면 낱말 수를 줄여서라도 반드시 퍼즐을 돌려줘요.
 */
export function generatePuzzle(
  bank: readonly Word[],
  opt: GenOptions,
  rand: () => number = Math.random,
): Puzzle {
  const pool = bank.filter((w) => {
    const n = Array.from(w.answer).length;
    return n >= opt.minLen && n <= opt.maxLen;
  });

  for (let count = opt.count; count >= 2; count--) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const placed = tryBuild(pool, { ...opt, count }, rand);
      if (placed) {
        const entries: Entry[] = placed.map((p) => ({
          answer: p.word.answer,
          clue: p.word.clue,
          row: p.row,
          col: p.col,
          dir: p.dir,
        }));
        return { title: "랜덤 퍼즐", entries };
      }
    }
  }
  throw new Error("크로스워드를 만들지 못했어요. 낱말 은행을 확인해 주세요.");
}
