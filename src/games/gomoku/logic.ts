export const N = 15;
export type Stone = 0 | 1 | 2; // 0 빈칸, 1 흑(사람), 2 백(컴퓨터)
export type Board = Stone[];

export const emptyBoard = (): Board => Array(N * N).fill(0) as Board;

const DIRS: [number, number][] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];

const inside = (r: number, c: number) => r >= 0 && r < N && c >= 0 && c < N;

/** 방금 둔 돌로 5목(이상)이 완성됐다면 그 줄의 칸들을, 아니면 null */
export function winLine(b: Board, idx: number): number[] | null {
  const who = b[idx];
  if (!who) return null;
  const r0 = Math.floor(idx / N);
  const c0 = idx % N;
  for (const [dr, dc] of DIRS) {
    const line = [idx];
    for (const s of [1, -1]) {
      let r = r0 + dr * s;
      let c = c0 + dc * s;
      while (inside(r, c) && b[r * N + c] === who) {
        line.push(r * N + c);
        r += dr * s;
        c += dc * s;
      }
    }
    if (line.length >= 5) return line;
  }
  return null;
}

/** (r,c) 에 who 가 두었을 때 한 방향의 모양 점수 */
function shapeScore(count: number, open: number): number {
  if (count >= 5) return 100000;
  if (count === 4) return open === 2 ? 10000 : open === 1 ? 1000 : 0;
  if (count === 3) return open === 2 ? 1000 : open === 1 ? 100 : 0;
  if (count === 2) return open === 2 ? 100 : open === 1 ? 10 : 0;
  if (count === 1) return open === 2 ? 10 : open === 1 ? 1 : 0;
  return 0;
}

function evalCell(b: Board, r: number, c: number, who: Stone): number {
  let total = 0;
  for (const [dr, dc] of DIRS) {
    let count = 1;
    let open = 0;
    for (const s of [1, -1]) {
      let rr = r + dr * s;
      let cc = c + dc * s;
      while (inside(rr, cc) && b[rr * N + cc] === who) {
        count += 1;
        rr += dr * s;
        cc += dc * s;
      }
      if (inside(rr, cc) && b[rr * N + cc] === 0) open += 1;
    }
    total += shapeScore(count, open);
  }
  return total;
}

/** 컴퓨터(백)의 한 수: 공격 점수와 수비 점수를 합쳐 가장 높은 빈칸을 고른다. */
export function aiMove(b: Board, ai: Stone = 2): number {
  const human: Stone = ai === 1 ? 2 : 1;
  let any = false;
  for (const v of b) if (v) any = true;
  if (!any) return Math.floor(N / 2) * N + Math.floor(N / 2);

  let best = -1;
  let bestScore = -1;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const i = r * N + c;
      if (b[i]) continue;
      // 주변에 돌이 하나도 없는 먼 칸은 건너뛴다
      let near = false;
      for (let dr = -2; dr <= 2 && !near; dr++)
        for (let dc = -2; dc <= 2; dc++)
          if (inside(r + dr, c + dc) && b[(r + dr) * N + c + dc]) {
            near = true;
            break;
          }
      if (!near) continue;
      const mine = evalCell(b, r, c, ai);
      const theirs = evalCell(b, r, c, human);
      const center = 7 - Math.max(Math.abs(r - 7), Math.abs(c - 7));
      const score = Math.max(mine * 1.1, theirs) + Math.min(mine, theirs) * 0.3 + center * 0.01 + Math.random() * 0.005;
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
  }
  return best;
}

export const isFull = (b: Board) => b.every((v) => v !== 0);
