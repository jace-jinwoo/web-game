import { tr } from "../../lib/tr";

/** 장기 규칙과 컴퓨터. 칸 번호 = 줄*9+칸 (0번 줄이 상대 쪽 끝). 양수 = 나(초), 음수 = 컴퓨터(한) */
export const K = 1, A = 2, E = 3, H = 4, R = 5, C = 6, P = 7;
export const JKO = ["", "궁", "사", "상", "마", "차", "포", "졸"];
export const JNAME = ["", tr("궁"), tr("사"), tr("상"), tr("마"), tr("차"), tr("포"), tr("졸")];
export const POINT = [0, 0, 3, 3, 5, 13, 7, 2];
const VAL = [0, 100000, 300, 310, 500, 1300, 720, 210];
export const SETUPS = [
  { key: "HEEH", label: tr("마상상마") },
  { key: "EHHE", label: tr("상마마상") },
  { key: "HEHE", label: tr("마상마상") },
  { key: "EHEH", label: tr("상마상마") },
] as const;
export type JM = { f: number; t: number };
export type Bd = Int8Array;
const at = (r: number, c: number) => r * 9 + c;

export function jInit(mine: string, foe: string): Bd {
  const b = new Int8Array(90);
  const back = (s: string) => {
    const m = [...s].map((x) => (x === "H" ? H : E));
    return [R, m[0], m[1], A, 0, A, m[2], m[3], R];
  };
  back(mine).forEach((v, c) => (b[at(9, c)] = v));
  back(foe).forEach((v, c) => (b[at(0, c)] = -v));
  b[at(8, 4)] = K;
  b[at(1, 4)] = -K;
  for (const c of [1, 7]) {
    b[at(7, c)] = C;
    b[at(2, c)] = -C;
  }
  for (const c of [0, 2, 4, 6, 8]) {
    b[at(6, c)] = P;
    b[at(3, c)] = -P;
  }
  return b;
}
const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const inb = (r: number, c: number) => r >= 0 && r < 10 && c >= 0 && c < 9;
/** 0 = 궁 밖, 1 = 가운데, 2 = 귀퉁이(대각선이 있는 자리), 3 = 궁 안의 나머지 */
const PAL = Array.from({ length: 90 }, (_, i) => {
  const r = Math.floor(i / 9);
  const c = i % 9;
  if (c < 3 || c > 5 || (r > 2 && r < 7)) return 0;
  const rr = r <= 2 ? r : r - 7;
  if (rr === 1 && c === 4) return 1;
  return rr !== 1 && c !== 4 ? 2 : 3;
});

/** 한 말이 갈 수 있는 자리 (왕이 위험해지는지는 따지지 않아요) */
function gen(b: Bd, i: number, out: JM[]) {
  const v = b[i];
  const s = v > 0 ? 1 : -1;
  const r = Math.floor(i / 9);
  const c = i % 9;
  const add = (t: number) => {
    if (b[t] * s <= 0) out.push({ f: i, t });
  };
  switch (v * s) {
    case K:
    case A:
      for (const [dr, dc] of ORTH) if (inb(r + dr, c + dc) && PAL[at(r + dr, c + dc)]) add(at(r + dr, c + dc));
      if (PAL[i] === 1 || PAL[i] === 2) for (const [dr, dc] of DIAG) {
        const t = inb(r + dr, c + dc) ? at(r + dr, c + dc) : -1;
        if (t >= 0 && PAL[t] && PAL[t] !== 3) add(t);
      }
      break;
    case P: {
      for (const [dr, dc] of [[-s, 0], [0, -1], [0, 1]]) if (inb(r + dr, c + dc)) add(at(r + dr, c + dc));
      if (PAL[i] === 1 || PAL[i] === 2) for (const dc of [-1, 1]) {
        const t = inb(r - s, c + dc) ? at(r - s, c + dc) : -1;
        if (t >= 0 && PAL[t] && PAL[t] !== 3) add(t);
      }
      break;
    }
    case H:
      for (const [dr, dc] of ORTH) {
        if (!inb(r + dr, c + dc) || b[at(r + dr, c + dc)]) continue;
        for (const k of [-1, 1]) {
          const nr = r + dr * 2 + (dr ? 0 : k);
          const nc = c + dc * 2 + (dc ? 0 : k);
          if (inb(nr, nc)) add(at(nr, nc));
        }
      }
      break;
    case E:
      for (const [dr, dc] of ORTH) {
        if (!inb(r + dr, c + dc) || b[at(r + dr, c + dc)]) continue;
        for (const k of [-1, 1]) {
          const mr = r + dr * 2 + (dr ? 0 : k);
          const mc = c + dc * 2 + (dc ? 0 : k);
          const nr = r + dr * 3 + (dr ? 0 : k * 2);
          const nc = c + dc * 3 + (dc ? 0 : k * 2);
          if (inb(nr, nc) && !b[at(mr, mc)]) add(at(nr, nc));
        }
      }
      break;
    case R:
      for (const [dr, dc] of ORTH) for (let k = 1; inb(r + dr * k, c + dc * k); k++) {
        const t = at(r + dr * k, c + dc * k);
        add(t);
        if (b[t]) break;
      }
      if (PAL[i] === 1 || PAL[i] === 2) for (const [dr, dc] of DIAG) for (let k = 1; k < 3 && inb(r + dr * k, c + dc * k); k++) {
        const t = at(r + dr * k, c + dc * k);
        if (!PAL[t] || PAL[t] === 3) break;
        add(t);
        if (b[t]) break;
      }
      break;
    case C: {
      const line = (dr: number, dc: number, pal: boolean) => {
        let over = false;
        for (let k = 1; inb(r + dr * k, c + dc * k); k++) {
          const t = at(r + dr * k, c + dc * k);
          if (pal && (!PAL[t] || PAL[t] === 3)) break;
          const isC = Math.abs(b[t]) === C;
          if (!over) {
            if (!b[t]) continue;
            if (isC) break; // 포는 포를 넘지 못해요
            over = true;
          } else {
            if (b[t]) {
              if (!isC) add(t); // 포는 포를 잡지 못해요
              break;
            }
            add(t);
          }
        }
      };
      for (const [dr, dc] of ORTH) line(dr, dc, false);
      if (PAL[i] === 2) for (const [dr, dc] of DIAG) line(dr, dc, true);
    }
  }
}
export function jGen(b: Bd, side: number): JM[] {
  const out: JM[] = [];
  for (let i = 0; i < 90; i++) if (b[i] * side > 0) gen(b, i, out);
  return out;
}
export function jDo(b: Bd, m: JM): Bd {
  const n = b.slice();
  n[m.t] = n[m.f];
  n[m.f] = 0;
  return n;
}
export function jCheck(b: Bd, side: number): boolean {
  const k = b.indexOf(K * side);
  return k < 0 || jGen(b, -side).some((m) => m.t === k);
}
export const jLegal = (b: Bd, side: number) => jGen(b, side).filter((m) => !jCheck(jDo(b, m), side));
/** 남은 말 점수. 나중에 두는 한(컴퓨터)은 덤 1.5점을 받아요 */
export function jScore(b: Bd): [number, number] {
  let me = 0;
  let ai = 1.5;
  for (const v of b) v > 0 ? (me += POINT[v]) : v < 0 && (ai += POINT[-v]);
  return [me, ai];
}
/** 둔 쪽(side)에서 본 점수 */
function evaluate(b: Bd, side: number) {
  let s = 0;
  for (let i = 0; i < 90; i++) {
    const v = b[i];
    if (!v) continue;
    const sg = v > 0 ? 1 : -1;
    const p = v * sg;
    const r = Math.floor(i / 9);
    const c = i % 9;
    const adv = sg > 0 ? 9 - r : r;
    let e = VAL[p] - Math.abs(c - 4) * (p === H || p === E || p === C ? 4 : p === P ? 5 : 1);
    if (p === P) e += adv * 5;
    if (p === H) e += Math.min(adv, 6) * 5;
    if (p === R) e += adv > 2 ? 14 : 0;
    s += sg * e;
  }
  return s * side;
}
let stop = 0;
let nodes = 0;
class Timeout extends Error {}
function search(b: Bd, side: number, d: number, a: number, z: number): number {
  if ((++nodes & 1023) === 0 && Date.now() > stop) throw new Timeout();
  const ms = jGen(b, side);
  for (const m of ms) if (Math.abs(b[m.t]) === K) return 90000 + d;
  const quiet = d <= 0;
  if (quiet) {
    const st = evaluate(b, side);
    if (st >= z || d <= -3) return st;
    if (st > a) a = st;
  }
  const w = (m: JM) => (b[m.t] ? VAL[Math.abs(b[m.t])] * 8 - VAL[Math.abs(b[m.f])] : -1);
  const list = quiet ? ms.filter((m) => b[m.t]) : ms;
  list.sort((x, y) => w(y) - w(x));
  let best = quiet ? a : -Infinity;
  for (const m of list) {
    const cap = b[m.t];
    b[m.t] = b[m.f];
    b[m.f] = 0;
    let v: number;
    try {
      v = -search(b, -side, d - 1, -z, -a);
    } finally {
      b[m.f] = b[m.t];
      b[m.t] = cap;
    }
    if (v > best) best = v;
    if (v > a) a = v;
    if (a >= z) break;
  }
  return best === -Infinity ? evaluate(b, side) : best;
}
/** 정해진 깊이까지, 시간을 넘기지 않는 만큼 깊게 읽어요. 둘 수 있는 수가 없으면 null(한수 쉼) */
export function jBestMove(b0: Bd, side: number, depth: number, ms: number, avoid: Set<string> = new Set()): JM | null {
  let list = jLegal(b0, side);
  if (!list.length) return null;
  // 같은 판이 되풀이되는 수는 다른 수가 있으면 피해요
  const fresh = list.filter((m) => !avoid.has(jDo(b0, m).join()));
  if (fresh.length) list = fresh;
  stop = Date.now() + ms;
  nodes = 0;
  let best = list[Math.floor(Math.random() * list.length)];
  for (let d = 1; d <= depth; d++) {
    try {
      const sc = list.map((m) => ({ m, v: 0 }));
      let a = -Infinity;
      for (const x of sc) {
        x.v = -search(jDo(b0, x.m), -side, d - 1, -Infinity, -a + 12) + Math.random() * 10;
        a = Math.max(a, x.v);
      }
      sc.sort((p, q) => q.v - p.v);
      best = sc[0].m;
      list = sc.map((x) => x.m);
    } catch (e) {
      if (e instanceof Timeout) break;
      throw e;
    }
  }
  return best;
}
