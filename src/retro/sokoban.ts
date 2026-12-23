/** 창고지기(소코반) 규칙과 풀이 탐색. 칸: # 벽, 공백 바닥, . 목표, $ 상자, @ 사람, * 목표 위 상자, + 목표 위 사람 */
export type SokState = { w: number; h: number; wall: boolean[]; goal: boolean[]; box: Set<number>; me: number };
export function parseSok(rows: string[]): SokState {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const s: SokState = { w, h, wall: Array(w * h).fill(false), goal: Array(w * h).fill(false), box: new Set(), me: 0 };
  rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      const i = y * w + x;
      s.wall[i] = c === "#";
      s.goal[i] = c === "." || c === "*" || c === "+";
      if (c === "$" || c === "*") s.box.add(i);
      if (c === "@" || c === "+") s.me = i;
    }),
  );
  return s;
}
export const sokWon = (s: SokState) => [...s.box].every((b) => s.goal[b]);
/** 한 칸 움직인 결과 (못 움직이면 null) */
export function sokMove(s: SokState, d: number): { s: SokState; push: boolean } | null {
  const to = s.me + d;
  if (s.wall[to]) return null;
  if (!s.box.has(to)) return { s: { ...s, me: to }, push: false };
  const nx = to + d;
  if (s.wall[nx] || s.box.has(nx)) return null;
  const box = new Set(s.box);
  box.delete(to);
  box.add(nx);
  return { s: { ...s, box, me: to }, push: true };
}
/** 상자 밀기 횟수가 가장 적은 풀이의 밀기 수. 못 풀면 -1 (상태가 너무 많으면 -2) */
export function sokSolve(s: SokState, limit = 200000): number {
  const dirs = [1, -1, s.w, -s.w];
  const dead = (b: number) => !s.goal[b] && dirs.slice(0, 2).some((a) => s.wall[b + a]) && dirs.slice(2).some((a) => s.wall[b + a]);
  const reach = (box: Set<number>, me: number) => {
    const seen = new Set([me]);
    const q = [me];
    for (let i = 0; i < q.length; i++) for (const d of dirs) {
      const n = q[i] + d;
      if (!s.wall[n] && !box.has(n) && !seen.has(n)) {
        seen.add(n);
        q.push(n);
      }
    }
    return seen;
  };
  const key = (box: Set<number>, r: Set<number>) => [...box].sort((a, b) => a - b).join() + "|" + Math.min(...r);
  let front = [{ box: s.box, me: s.me }];
  const seen = new Set([key(s.box, reach(s.box, s.me))]);
  for (let depth = 0; front.length; depth++) {
    const next: typeof front = [];
    for (const st of front) {
      if ([...st.box].every((b) => s.goal[b])) return depth;
      const r = reach(st.box, st.me);
      for (const b of st.box) for (const d of dirs) {
        const to = b + d;
        if (!r.has(b - d) || s.wall[to] || st.box.has(to) || dead(to)) continue;
        const box = new Set(st.box);
        box.delete(b);
        box.add(to);
        const k = key(box, reach(box, b));
        if (seen.has(k)) continue;
        seen.add(k);
        next.push({ box, me: b });
      }
      if (seen.size > limit) return -2;
    }
    front = next;
  }
  return -1;
}
