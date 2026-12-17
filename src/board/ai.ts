/** 보드게임 AI (브라우저·테스트 공통). 모두 순수 함수예요. */

// ---------- 틱택토 ----------
export const TTT_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export function tttWinner(b: string[]): string | null {
  for (const [a, c, d] of TTT_LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  return b.every(Boolean) ? "draw" : null;
}
export function tttBest(b: string[], me: string, foe: string): number {
  let best = -Infinity;
  let move = b.indexOf("");
  const mm = (bd: string[], turn: string, depth: number): number => {
    const w = tttWinner(bd);
    if (w === me) return 10 - depth;
    if (w === foe) return depth - 10;
    if (w === "draw") return 0;
    let v = turn === me ? -Infinity : Infinity;
    for (let i = 0; i < 9; i++)
      if (!bd[i]) {
        bd[i] = turn;
        const s = mm(bd, turn === me ? foe : me, depth + 1);
        bd[i] = "";
        v = turn === me ? Math.max(v, s) : Math.min(v, s);
      }
    return v;
  };
  for (let i = 0; i < 9; i++)
    if (!b[i]) {
      b[i] = me;
      const s = mm(b, foe, 1);
      b[i] = "";
      if (s > best) {
        best = s;
        move = i;
      }
    }
  return move;
}

// ---------- 사목 (7x6) ----------
export const C4W = 7;
export const C4H = 6;
export function c4Drop(b: number[], col: number, p: number): number {
  for (let r = C4H - 1; r >= 0; r--)
    if (!b[r * C4W + col]) {
      b[r * C4W + col] = p;
      return r;
    }
  return -1;
}
export function c4Winner(b: number[]): number {
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (let r = 0; r < C4H; r++)
    for (let c = 0; c < C4W; c++) {
      const p = b[r * C4W + c];
      if (!p) continue;
      for (const [dx, dy] of dirs) {
        let k = 1;
        while (k < 4) {
          const rr = r + dy * k;
          const cc = c + dx * k;
          if (rr < 0 || rr >= C4H || cc < 0 || cc >= C4W || b[rr * C4W + cc] !== p) break;
          k++;
        }
        if (k === 4) return p;
      }
    }
  return b.every(Boolean) ? -1 : 0;
}
function c4Score(b: number[], p: number): number {
  let s = 0;
  const o = 3 - p;
  for (let r = 0; r < C4H; r++) s += (b[r * C4W + 3] === p ? 3 : 0) - (b[r * C4W + 3] === o ? 3 : 0);
  const win = (cells: number[]) => {
    const mine = cells.filter((x) => x === p).length;
    const theirs = cells.filter((x) => x === o).length;
    if (mine && theirs) return 0;
    if (mine === 3) return 5;
    if (mine === 2) return 2;
    if (theirs === 3) return -4;
    if (theirs === 2) return -1;
    return 0;
  };
  for (let r = 0; r < C4H; r++)
    for (let c = 0; c < C4W; c++)
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        const cells: number[] = [];
        for (let k = 0; k < 4; k++) {
          const rr = r + dy * k;
          const cc = c + dx * k;
          if (rr < 0 || rr >= C4H || cc < 0 || cc >= C4W) break;
          cells.push(b[rr * C4W + cc]);
        }
        if (cells.length === 4) s += win(cells);
      }
  return s;
}
export function c4Best(b: number[], p: number, depth: number): number {
  const order = [3, 2, 4, 1, 5, 0, 6];
  const ab = (bd: number[], d: number, alpha: number, beta: number, turn: number): number => {
    const w = c4Winner(bd);
    if (w === p) return 100000 + d;
    if (w === 3 - p) return -100000 - d;
    if (w === -1) return 0;
    if (d === 0) return c4Score(bd, p);
    if (turn === p) {
      let v = -Infinity;
      for (const c of order) {
        if (bd[c]) continue;
        const r = c4Drop(bd, c, turn);
        v = Math.max(v, ab(bd, d - 1, alpha, beta, 3 - turn));
        bd[r * C4W + c] = 0;
        alpha = Math.max(alpha, v);
        if (alpha >= beta) break;
      }
      return v;
    }
    let v = Infinity;
    for (const c of order) {
      if (bd[c]) continue;
      const r = c4Drop(bd, c, turn);
      v = Math.min(v, ab(bd, d - 1, alpha, beta, 3 - turn));
      bd[r * C4W + c] = 0;
      beta = Math.min(beta, v);
      if (alpha >= beta) break;
    }
    return v;
  };
  let best = -Infinity;
  let move = order.find((c) => !b[c]) ?? 0;
  for (const c of order) {
    if (b[c]) continue;
    const r = c4Drop(b, c, p);
    const v = ab(b, depth - 1, -Infinity, Infinity, 3 - p) + (Math.random() - 0.5) * 0.5;
    b[r * C4W + c] = 0;
    if (v > best) {
      best = v;
      move = c;
    }
  }
  return move;
}

// ---------- 만칼라 (칼라 규칙: 구멍 6개, 씨앗 4개) ----------
// 0~5: 내 구멍, 6: 내 창고, 7~12: 상대 구멍, 13: 상대 창고
export function kalahMove(b: number[], pit: number, side: 0 | 1): { board: number[]; again: boolean } {
  const s = b.slice();
  let seeds = s[pit];
  s[pit] = 0;
  let i = pit;
  const skip = side === 0 ? 13 : 6;
  while (seeds > 0) {
    i = (i + 1) % 14;
    if (i === skip) continue;
    s[i]++;
    seeds--;
  }
  const store = side === 0 ? 6 : 13;
  const mine = side === 0 ? i >= 0 && i <= 5 : i >= 7 && i <= 12;
  if (mine && s[i] === 1 && s[12 - i] > 0) {
    s[store] += s[12 - i] + 1;
    s[i] = 0;
    s[12 - i] = 0;
  }
  // 한쪽이 비면 남은 씨앗은 각자 창고로
  const a = s.slice(0, 6).reduce((x, y) => x + y, 0);
  const c = s.slice(7, 13).reduce((x, y) => x + y, 0);
  if (a === 0 || c === 0) {
    s[6] += a;
    s[13] += c;
    for (let k = 0; k < 6; k++) s[k] = 0;
    for (let k = 7; k < 13; k++) s[k] = 0;
  }
  return { board: s, again: i === store };
}
export const kalahOver = (b: number[]) => b.slice(0, 6).every((x) => !x) && b.slice(7, 13).every((x) => !x);
export function kalahBest(b: number[], depth: number): number {
  const mm = (bd: number[], d: number, side: 0 | 1, alpha: number, beta: number): number => {
    if (d === 0 || kalahOver(bd)) return bd[13] - bd[6];
    const pits = side === 1 ? [12, 11, 10, 9, 8, 7] : [5, 4, 3, 2, 1, 0];
    let v = side === 1 ? -Infinity : Infinity;
    for (const p of pits) {
      if (!bd[p]) continue;
      const r = kalahMove(bd, p, side);
      const nextSide = r.again && !kalahOver(r.board) ? side : ((1 - side) as 0 | 1);
      const s = mm(r.board, d - 1, nextSide, alpha, beta);
      if (side === 1) {
        v = Math.max(v, s);
        alpha = Math.max(alpha, v);
      } else {
        v = Math.min(v, s);
        beta = Math.min(beta, v);
      }
      if (alpha >= beta) break;
    }
    return v;
  };
  let best = -Infinity;
  let move = [7, 8, 9, 10, 11, 12].find((p) => b[p]) ?? 7;
  for (const p of [12, 11, 10, 9, 8, 7]) {
    if (!b[p]) continue;
    const r = kalahMove(b, p, 1);
    const s = mm(r.board, depth - 1, r.again ? 1 : 0, -Infinity, Infinity) + (r.again ? 0.5 : 0);
    if (s > best) {
      best = s;
      move = p;
    }
  }
  return move;
}

// ---------- 체커 (8x8, 잡기 의무, 연속 잡기, 왕) ----------
// 1: 내 말, 2: 내 왕, -1: 상대 말, -2: 상대 왕. 나는 아래(행 5~7)에서 위로 올라가요.
export type CMove = { from: number; path: number[]; caps: number[] };
const inB = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;
export function checkersInit(): number[] {
  const b = Array(64).fill(0);
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if ((r + c) % 2 === 1) {
        if (r < 3) b[r * 8 + c] = -1;
        if (r > 4) b[r * 8 + c] = 1;
      }
  return b;
}
function dirsOf(v: number) {
  if (Math.abs(v) === 2) return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  return v > 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
}
export function checkersMoves(b: number[], side: 1 | -1): CMove[] {
  const caps: CMove[] = [];
  const steps: CMove[] = [];
  for (let i = 0; i < 64; i++) {
    const v = b[i];
    if (!v || Math.sign(v) !== side) continue;
    const r0 = Math.floor(i / 8);
    const c0 = i % 8;
    const jump = (bd: number[], pos: number, path: number[], taken: number[]) => {
      const r = Math.floor(pos / 8);
      const c = pos % 8;
      let any = false;
      for (const [dr, dc] of dirsOf(v)) {
        const mr = r + dr;
        const mc = c + dc;
        const tr = r + 2 * dr;
        const tc = c + 2 * dc;
        if (!inB(tr, tc)) continue;
        const mid = mr * 8 + mc;
        const to = tr * 8 + tc;
        if (bd[mid] && Math.sign(bd[mid]) === -side && !taken.includes(mid) && !bd[to]) {
          any = true;
          const nb = bd.slice();
          nb[to] = nb[pos];
          nb[pos] = 0;
          const crowned = Math.abs(v) === 1 && ((side === 1 && tr === 0) || (side === -1 && tr === 7));
          if (crowned) caps.push({ from: i, path: [...path, to], caps: [...taken, mid] });
          else jump(nb, to, [...path, to], [...taken, mid]);
        }
      }
      if (!any && path.length) caps.push({ from: i, path, caps: taken });
    };
    jump(b, i, [], []);
    for (const [dr, dc] of dirsOf(v)) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (inB(r, c) && !b[r * 8 + c]) steps.push({ from: i, path: [r * 8 + c], caps: [] });
    }
  }
  return caps.length ? caps : steps;
}
export function checkersApply(b: number[], m: CMove): number[] {
  const nb = b.slice();
  const v = nb[m.from];
  nb[m.from] = 0;
  for (const c of m.caps) nb[c] = 0;
  const to = m.path[m.path.length - 1];
  const r = Math.floor(to / 8);
  nb[to] = Math.abs(v) === 1 && ((v > 0 && r === 0) || (v < 0 && r === 7)) ? v * 2 : v;
  return nb;
}
function checkersEval(b: number[]) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const v = b[i];
    if (!v) continue;
    const r = Math.floor(i / 8);
    const base = Math.abs(v) === 2 ? 3 : 1 + (v < 0 ? r : 7 - r) * 0.06;
    s += v < 0 ? base : -base;
  }
  return s;
}
export function checkersBest(b: number[], depth: number): CMove | null {
  const mm = (bd: number[], d: number, side: 1 | -1, alpha: number, beta: number): number => {
    const ms = checkersMoves(bd, side);
    if (!ms.length) return side === -1 ? -1000 - d : 1000 + d;
    if (d === 0) return checkersEval(bd);
    let v = side === -1 ? -Infinity : Infinity;
    for (const m of ms) {
      const s = mm(checkersApply(bd, m), d - 1, side === 1 ? -1 : 1, alpha, beta);
      if (side === -1) {
        v = Math.max(v, s);
        alpha = Math.max(alpha, v);
      } else {
        v = Math.min(v, s);
        beta = Math.min(beta, v);
      }
      if (alpha >= beta) break;
    }
    return v;
  };
  const ms = checkersMoves(b, -1);
  if (!ms.length) return null;
  let best = -Infinity;
  let pick = ms[0];
  for (const m of ms) {
    const s = mm(checkersApply(b, m), depth - 1, 1, -Infinity, Infinity) + Math.random() * 0.05;
    if (s > best) {
      best = s;
      pick = m;
    }
  }
  return pick;
}

// ---------- 도트 앤 박스 ----------
// n x n 상자. 선: 가로 (n+1)*n, 세로 n*(n+1)
export function dbLines(n: number) {
  return (n + 1) * n * 2;
}
/** 상자 k(행 r, 열 c)를 둘러싼 선 번호 4개 */
export function dbBoxLines(n: number, r: number, c: number) {
  const H = (n + 1) * n;
  return [r * n + c, (r + 1) * n + c, H + r * (n + 1) + c, H + r * (n + 1) + c + 1];
}
export function dbBest(n: number, lines: boolean[]): number {
  const free = lines.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  const sidesAfter = (ln: number) => {
    let completes = 0;
    let gives = 0;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const ls = dbBoxLines(n, r, c);
        if (!ls.includes(ln)) continue;
        const cnt = ls.filter((x) => lines[x] || x === ln).length;
        if (cnt === 4) completes++;
        if (cnt === 3) gives++;
      }
    return { completes, gives };
  };
  const scored = free.map((ln) => ({ ln, ...sidesAfter(ln) }));
  const take = scored.filter((s) => s.completes > 0);
  if (take.length) return take[0].ln;
  const safe = scored.filter((s) => s.gives === 0);
  if (safe.length) return safe[Math.floor(Math.random() * safe.length)].ln;
  scored.sort((a, b) => a.gives - b.gives);
  return scored[0].ln;
}
