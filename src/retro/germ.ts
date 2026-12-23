/** 세균전(7×7): 한 칸 옆은 복제, 두 칸 거리는 점프. 도착한 칸 둘레의 상대 세균은 모두 내 편이 돼요. */
export const GN = 7;
export type GMove = { from: number; to: number; jump: boolean };
export function germInit(): number[] {
  const b = Array(GN * GN).fill(0);
  b[0] = b[GN * GN - 1] = 2;
  b[GN - 1] = b[GN * (GN - 1)] = 1;
  return b;
}
export function germMoves(b: number[], side: number): GMove[] {
  const out: GMove[] = [];
  for (let i = 0; i < b.length; i++) {
    if (b[i] !== side) continue;
    const x = i % GN;
    const y = Math.floor(i / GN);
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= GN || ny >= GN || b[ny * GN + nx]) continue;
        out.push({ from: i, to: ny * GN + nx, jump: Math.max(Math.abs(dx), Math.abs(dy)) === 2 });
      }
  }
  return out;
}
export function germApply(b: number[], m: GMove, side: number): number[] {
  const n = b.slice();
  if (m.jump) n[m.from] = 0;
  n[m.to] = side;
  const x = m.to % GN;
  const y = Math.floor(m.to / GN);
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= GN || ny >= GN) continue;
      if (n[ny * GN + nx] === 3 - side) n[ny * GN + nx] = side;
    }
  return n;
}
const val = (b: number[], side: number) => b.reduce((s, v) => s + (v === side ? 1 : v ? -1 : 0), 0);
/** 어디서 복제하든 결과가 같으니 한 번만 살펴봐요 */
function uniq(ms: GMove[]) {
  const seen = new Set<number>();
  return ms.filter((m) => m.jump || (!seen.has(m.to) && seen.add(m.to)));
}
function search(b: number[], side: number, depth: number, a: number, z: number): number {
  const ms = depth ? uniq(germMoves(b, side)) : [];
  if (!ms.length) return val(b, side);
  const kids = ms.map((m) => germApply(b, m, side)).map((n) => ({ n, v: val(n, side) })).sort((p, q) => q.v - p.v);
  for (const k of kids.slice(0, 24)) {
    const v = -search(k.n, 3 - side, depth - 1, -z, -a);
    if (v > a) a = v;
    if (a >= z) break;
  }
  return a;
}
export function germBest(b: number[], side: number, depth: number): GMove {
  let best = germMoves(b, side)[0];
  let bs = -Infinity;
  for (const m of uniq(germMoves(b, side))) {
    const v = -search(germApply(b, m, side), 3 - side, depth - 1, -Infinity, Infinity) + Math.random() * 0.5;
    if (v > bs) {
      bs = v;
      best = m;
    }
  }
  return best;
}
