/** 사천성 규칙: 같은 그림 두 장을 세 개 이하의 선분(두 번까지 꺾임)으로 이을 수 있으면 짝이에요. 판 바깥으로도 돌아갈 수 있어요. */
export type SGrid = { w: number; h: number; t: number[] }; // t: 0 빈칸, 1~ 그림. 바깥 한 줄은 항상 빈칸
export function makeSachun(cols: number, rows: number, kinds: number, rnd = Math.random): SGrid {
  const w = cols + 2;
  const h = rows + 2;
  const n = cols * rows;
  const deck: number[] = [];
  for (let i = 0; i < n / 2; i++) deck.push((i % kinds) + 1, (i % kinds) + 1);
  const g: SGrid = { w, h, t: Array(w * h).fill(0) };
  const cells = g.t.map((_, i) => i).filter((i) => i % w > 0 && i % w < w - 1 && i >= w && i < w * (h - 1));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  cells.forEach((c, i) => (g.t[c] = deck[i]));
  return findPair(g) ? g : shuffleSachun(g, rnd);
}
/** 두 칸을 잇는 길(꺾이는 점들). 없으면 null */
export function path(g: SGrid, a: number, b: number): number[] | null {
  if (a === b || !g.t[a] || g.t[a] !== g.t[b]) return null;
  const { w, h, t } = g;
  const dirs = [1, w, -1, -w];
  const ok = (from: number, d: number) => {
    const to = from + d;
    if (to < 0 || to >= w * h) return false;
    if (d === 1 && to % w === 0) return false;
    if (d === -1 && from % w === 0) return false;
    return true;
  };
  // (칸, 방향)별 최소 꺾임 수로 넓게 찾아요
  let front: { c: number; d: number; via: number[] }[] = dirs.map((_, d) => ({ c: a, d, via: [a] }));
  const seen = new Map<number, number>();
  for (let turns = 0; turns <= 2; turns++) {
    const next: typeof front = [];
    for (const s of front) {
      let c = s.c;
      while (ok(c, dirs[s.d])) {
        c += dirs[s.d];
        if (c === b) return [...s.via, b];
        if (t[c]) break;
        const k = c * 4 + s.d;
        if ((seen.get(k) ?? 9) <= turns) continue;
        seen.set(k, turns);
        for (const nd of [(s.d + 1) % 4, (s.d + 3) % 4]) next.push({ c, d: nd, via: [...s.via, c] });
      }
    }
    front = next;
  }
  return null;
}
export function findPair(g: SGrid): [number, number] | null {
  const by = new Map<number, number[]>();
  g.t.forEach((v, i) => v && by.set(v, [...(by.get(v) ?? []), i]));
  for (const list of by.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (path(g, list[i], list[j])) return [list[i], list[j]];
  return null;
}
/** 남은 그림만 자리를 섞어요. 이을 수 있는 짝이 꼭 하나는 있게 해요 */
export function shuffleSachun(g: SGrid, rnd = Math.random): SGrid {
  const cells = g.t.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  if (!cells.length) return g;
  for (let tries = 0; tries < 200; tries++) {
    const vals = cells.map((c) => g.t[c]);
    for (let i = vals.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [vals[i], vals[j]] = [vals[j], vals[i]];
    }
    const n = { ...g, t: g.t.slice() };
    cells.forEach((c, i) => (n.t[c] = vals[i]));
    if (findPair(n)) return n;
  }
  return g;
}
