/** 퍼즐 게임 규칙 (순수 함수 — 테스트에서도 사용) */

// ---------- 2048 ----------
export function slide2048(g: number[], dir: "L" | "R" | "U" | "D"): { g: number[]; gained: number; moved: boolean } {
  const n = 4;
  const out = g.slice();
  let gained = 0;
  for (let k = 0; k < n; k++) {
    const idx = Array.from({ length: n }, (_, j) => {
      if (dir === "L") return k * n + j;
      if (dir === "R") return k * n + (n - 1 - j);
      if (dir === "U") return j * n + k;
      return (n - 1 - j) * n + k;
    });
    const vals = idx.map((i) => g[i]).filter(Boolean);
    const merged: number[] = [];
    for (let j = 0; j < vals.length; j++) {
      if (vals[j] === vals[j + 1]) {
        merged.push(vals[j] * 2);
        gained += vals[j] * 2;
        j++;
      } else merged.push(vals[j]);
    }
    idx.forEach((i, j) => (out[i] = merged[j] ?? 0));
  }
  return { g: out, gained, moved: out.some((v, i) => v !== g[i]) };
}
export function spawn2048(g: number[]) {
  const free = g.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  if (!free.length) return g;
  const out = g.slice();
  out[free[Math.floor(Math.random() * free.length)]] = Math.random() < 0.9 ? 2 : 4;
  return out;
}
export const canMove2048 = (g: number[]) => (["L", "R", "U", "D"] as const).some((d) => slide2048(g, d).moved);

// ---------- 지뢰 찾기 ----------
export function mineField(w: number, h: number, mines: number, safe: number): boolean[] {
  const f = Array(w * h).fill(false);
  const sx = safe % w;
  const sy = Math.floor(safe / w);
  const banned = (i: number) => Math.abs((i % w) - sx) <= 1 && Math.abs(Math.floor(i / w) - sy) <= 1;
  let placed = 0;
  while (placed < mines) {
    const i = Math.floor(Math.random() * w * h);
    if (f[i] || banned(i)) continue;
    f[i] = true;
    placed++;
  }
  return f;
}
export function neighbors(i: number, w: number, h: number) {
  const x = i % w;
  const y = Math.floor(i / w);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) out.push(ny * w + nx);
    }
  return out;
}
export function reveal(field: boolean[], open: boolean[], i: number, w: number, h: number) {
  const o = open.slice();
  const stack = [i];
  while (stack.length) {
    const k = stack.pop()!;
    if (o[k]) continue;
    o[k] = true;
    if (field[k]) continue;
    const ns = neighbors(k, w, h);
    if (ns.every((j) => !field[j])) for (const j of ns) if (!o[j]) stack.push(j);
  }
  return o;
}

// ---------- 15 퍼즐 ----------
export function shuffle15(n: number, steps = 300): number[] {
  // 정답 상태에서 무작위로 빈칸을 움직여서 항상 풀 수 있는 판을 만들어요
  const g = Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n));
  let e = n * n - 1;
  let prev = -1;
  for (let s = 0; s < steps; s++) {
    const opts = neighbors4(e, n).filter((x) => x !== prev);
    const t = opts[Math.floor(Math.random() * opts.length)];
    [g[e], g[t]] = [g[t], g[e]];
    prev = e;
    e = t;
  }
  return g;
}
export function neighbors4(i: number, n: number) {
  const x = i % n;
  const y = Math.floor(i / n);
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n).map(([dx, dy]) => (y + dy) * n + x + dx);
}
export const solved15 = (g: number[]) => g.every((v, i) => v === (i + 1) % g.length);

// ---------- 불 끄기 ----------
export function toggleLights(g: boolean[], i: number, n: number) {
  const o = g.slice();
  for (const k of [i, ...neighbors4(i, n)]) o[k] = !o[k];
  return o;
}
export function makeLights(n: number, presses: number) {
  let g = Array(n * n).fill(false);
  while (g.every((v) => !v)) for (let k = 0; k < presses; k++) g = toggleLights(g, Math.floor(Math.random() * n * n), n);
  return g;
}

// ---------- 네모로직 ----------
export function clues(line: boolean[]) {
  const out: number[] = [];
  let run = 0;
  for (const v of line) {
    if (v) run++;
    else if (run) {
      out.push(run);
      run = 0;
    }
  }
  if (run) out.push(run);
  return out.length ? out : [0];
}
/** 줄 단위 추론만으로 풀리는(유일해) 무작위 그림을 만들어요 */
export function makeNonogram(n: number, density = 0.58): boolean[] {
  for (let tries = 0; tries < 400; tries++) {
    const g = Array.from({ length: n * n }, () => Math.random() < density);
    if (lineSolve(n, g)) return g;
  }
  return Array.from({ length: n * n }, (_, i) => (i % n) + Math.floor(i / n) < n);
}
function lineOptions(len: number, cl: number[]): boolean[][] {
  if (cl.length === 1 && cl[0] === 0) return [Array(len).fill(false)];
  const res: boolean[][] = [];
  const rec = (pos: number, k: number, acc: boolean[]) => {
    if (k === cl.length) {
      res.push([...acc, ...Array(len - acc.length).fill(false)]);
      return;
    }
    const rest = cl.slice(k + 1).reduce((a, b) => a + b + 1, 0);
    for (let s = pos; s + cl[k] + rest <= len; s++) {
      const next = [...acc, ...Array(s - acc.length).fill(false), ...Array(cl[k]).fill(true)];
      if (k < cl.length - 1) next.push(false);
      rec(next.length, k + 1, next);
    }
  };
  rec(0, 0, []);
  return res;
}
export function lineSolve(n: number, g: boolean[]): boolean {
  const rows = Array.from({ length: n }, (_, r) => clues(g.slice(r * n, r * n + n)));
  const cols = Array.from({ length: n }, (_, c) => clues(Array.from({ length: n }, (_, r) => g[r * n + c])));
  const st: (boolean | null)[] = Array(n * n).fill(null);
  const ro = rows.map((cl) => lineOptions(n, cl));
  const co = cols.map((cl) => lineOptions(n, cl));
  let changed = true;
  while (changed) {
    changed = false;
    for (let pass = 0; pass < 2; pass++)
      for (let k = 0; k < n; k++) {
        const idx = Array.from({ length: n }, (_, j) => (pass === 0 ? k * n + j : j * n + k));
        const opts = (pass === 0 ? ro : co)[k].filter((o) => o.every((v, j) => st[idx[j]] === null || st[idx[j]] === v));
        if (pass === 0) ro[k] = opts;
        else co[k] = opts;
        if (!opts.length) return false;
        for (let j = 0; j < n; j++) {
          if (st[idx[j]] !== null) continue;
          if (opts.every((o) => o[j] === opts[0][j])) {
            st[idx[j]] = opts[0][j];
            changed = true;
          }
        }
      }
  }
  return st.every((v) => v !== null);
}

// ---------- 미로 ----------
/** 벽 정보: cell 마다 [위, 오른쪽, 아래, 왼쪽] 벽이 있는지 */
export function makeMaze(w: number, h: number): boolean[][] {
  const walls = Array.from({ length: w * h }, () => [true, true, true, true]);
  const seen = Array(w * h).fill(false);
  const stack = [0];
  seen[0] = true;
  while (stack.length) {
    const c = stack[stack.length - 1];
    const x = c % w;
    const y = Math.floor(c / w);
    const opts = ([[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]] as const).filter(([dx, dy]) => x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h && !seen[(y + dy) * w + x + dx]);
    if (!opts.length) {
      stack.pop();
      continue;
    }
    const [dx, dy, a, b] = opts[Math.floor(Math.random() * opts.length)];
    const n = (y + dy) * w + x + dx;
    walls[c][a] = false;
    walls[n][b] = false;
    seen[n] = true;
    stack.push(n);
  }
  return walls;
}

// ---------- 보석 맞추기 ----------
export function findMatches(g: number[], w: number, h: number): Set<number> {
  const out = new Set<number>();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w - 2; x++) {
      const v = g[y * w + x];
      if (v >= 0 && v === g[y * w + x + 1] && v === g[y * w + x + 2]) {
        let k = x;
        while (k < w && g[y * w + k] === v) out.add(y * w + k++);
      }
    }
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h - 2; y++) {
      const v = g[y * w + x];
      if (v >= 0 && v === g[(y + 1) * w + x] && v === g[(y + 2) * w + x]) {
        let k = y;
        while (k < h && g[k * w + x] === v) out.add(k++ * w + x);
      }
    }
  return out;
}
export function collapse(g: number[], w: number, h: number, kinds: number) {
  const o = g.slice();
  for (let x = 0; x < w; x++) {
    const col = [];
    for (let y = h - 1; y >= 0; y--) if (o[y * w + x] >= 0) col.push(o[y * w + x]);
    for (let y = h - 1, k = 0; y >= 0; y--, k++) o[y * w + x] = k < col.length ? col[k] : Math.floor(Math.random() * kinds);
  }
  return o;
}
export function hasMove(g: number[], w: number, h: number) {
  for (let i = 0; i < w * h; i++)
    for (const j of [i + 1, i + w]) {
      if ((j === i + 1 && i % w === w - 1) || j >= w * h) continue;
      const t = g.slice();
      [t[i], t[j]] = [t[j], t[i]];
      if (findMatches(t, w, h).size) return true;
    }
  return false;
}
export function makeGems(w: number, h: number, kinds: number) {
  for (;;) {
    const g = Array.from({ length: w * h }, () => Math.floor(Math.random() * kinds));
    if (!findMatches(g, w, h).size && hasMove(g, w, h)) return g;
  }
}
