export type Dir = "across" | "down";

export type Entry = {
  answer: string;
  row: number;
  col: number;
  dir: Dir;
  clue: string;
};

export type Puzzle = {
  title: string;
  entries: Entry[];
};

export type BuiltEntry = Entry & {
  idx: number;
  num: number;
  cells: { r: number; c: number }[];
};

export type BuiltPuzzle = {
  rows: number;
  cols: number;
  letters: (string | null)[][];
  nums: (number | null)[][];
  entries: BuiltEntry[];
};

/** 좌표(row, col)는 낱말의 시작 칸이에요. 음수 좌표도 자동으로 보정돼요. */
export function buildPuzzle(p: Puzzle): BuiltPuzzle {
  const chars = p.entries.map((e) => Array.from(e.answer));
  const minR = Math.min(...p.entries.map((e) => e.row));
  const minC = Math.min(...p.entries.map((e) => e.col));
  const maxR = Math.max(
    ...p.entries.map((e, i) => (e.dir === "down" ? e.row + chars[i].length - 1 : e.row)),
  );
  const maxC = Math.max(
    ...p.entries.map((e, i) => (e.dir === "across" ? e.col + chars[i].length - 1 : e.col)),
  );
  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;

  const letters: (string | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null as string | null),
  );
  const nums: (number | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null as number | null),
  );

  const entries: BuiltEntry[] = p.entries.map((e, i) => {
    const cells: { r: number; c: number }[] = [];
    chars[i].forEach((ch, k) => {
      const r = e.row - minR + (e.dir === "down" ? k : 0);
      const c = e.col - minC + (e.dir === "across" ? k : 0);
      const prev = letters[r][c];
      if (prev && prev !== ch) {
        throw new Error(`글자 충돌: ${e.answer} (${r},${c}) ${prev} vs ${ch}`);
      }
      letters[r][c] = ch;
      cells.push({ r, c });
    });
    return { ...e, idx: i, num: 0, cells };
  });

  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const starters = entries.filter((e) => e.cells[0].r === r && e.cells[0].c === c);
      if (starters.length) {
        n += 1;
        nums[r][c] = n;
        starters.forEach((e) => {
          e.num = n;
        });
      }
    }
  }

  return { rows, cols, letters, nums, entries };
}
