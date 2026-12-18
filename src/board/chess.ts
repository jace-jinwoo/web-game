/**
 * 체스 규칙 엔진 (캐슬링·앙파상·승격 포함) + 컴퓨터 AI (알파베타 탐색).
 * 칸 번호: 0 = a8(위 왼쪽) … 63 = h1(아래 오른쪽). 대문자 = 백(나), 소문자 = 흑(컴퓨터).
 */
export type Side = "w" | "b";
export type CState = { b: string[]; turn: Side; castle: string; ep: number; half: number };
export type CMove = { from: number; to: number; promo?: string; ep?: boolean; castle?: "K" | "Q" };

export function chessInit(): CState {
  const r = "rnbqkbnr".split("");
  const b = [...r, ..."pppppppp".split(""), ...Array(32).fill(""), ..."PPPPPPPP".split(""), ...r.map((c) => c.toUpperCase())];
  return { b, turn: "w", castle: "KQkq", ep: -1, half: 0 };
}

const isW = (p: string) => p !== "" && p === p.toUpperCase();
const sideOf = (p: string): Side | null => (p ? (isW(p) ? "w" : "b") : null);
const rc = (i: number) => [Math.floor(i / 8), i % 8];
const on = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;
const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];

/** side 쪽 말이 칸 sq 를 공격하는지 */
export function attacked(b: string[], sq: number, by: Side): boolean {
  const [r, c] = rc(sq);
  const own = (p: string, t: string) => p !== "" && sideOf(p) === by && p.toLowerCase() === t;
  const pr = by === "w" ? r + 1 : r - 1; // 백 폰은 아래에서 위로 공격해요
  for (const dc of [-1, 1]) if (on(pr, c + dc) && own(b[pr * 8 + c + dc], "p")) return true;
  for (const [dr, dc] of KN) if (on(r + dr, c + dc) && own(b[(r + dr) * 8 + c + dc], "n")) return true;
  for (const [dr, dc] of KG) if (on(r + dr, c + dc) && own(b[(r + dr) * 8 + c + dc], "k")) return true;
  for (const [dirs, kinds] of [[DIAG, "bq"], [ORTH, "rq"]] as const)
    for (const [dr, dc] of dirs) {
      let rr = r + dr;
      let cc = c + dc;
      while (on(rr, cc)) {
        const p = b[rr * 8 + cc];
        if (p) {
          if (sideOf(p) === by && kinds.includes(p.toLowerCase())) return true;
          break;
        }
        rr += dr;
        cc += dc;
      }
    }
  return false;
}

export const kingSq = (b: string[], s: Side) => b.indexOf(s === "w" ? "K" : "k");
export const inCheck = (st: CState, s: Side = st.turn) => attacked(st.b, kingSq(st.b, s), s === "w" ? "b" : "w");

function pseudo(st: CState): CMove[] {
  const { b, turn } = st;
  const out: CMove[] = [];
  const foe: Side = turn === "w" ? "b" : "w";
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || sideOf(p) !== turn) continue;
    const [r, c] = rc(i);
    const t = p.toLowerCase();
    const add = (to: number) => {
      const [tr] = rc(to);
      if (t === "p" && (tr === 0 || tr === 7)) for (const pr of ["q", "r", "b", "n"]) out.push({ from: i, to, promo: turn === "w" ? pr.toUpperCase() : pr });
      else out.push({ from: i, to });
    };
    if (t === "p") {
      const d = turn === "w" ? -1 : 1;
      const start = turn === "w" ? 6 : 1;
      if (on(r + d, c) && !b[(r + d) * 8 + c]) {
        add((r + d) * 8 + c);
        if (r === start && !b[(r + 2 * d) * 8 + c]) out.push({ from: i, to: (r + 2 * d) * 8 + c });
      }
      for (const dc of [-1, 1]) {
        if (!on(r + d, c + dc)) continue;
        const to = (r + d) * 8 + c + dc;
        if (b[to] && sideOf(b[to]) === foe) add(to);
        else if (to === st.ep) out.push({ from: i, to, ep: true });
      }
    } else if (t === "n" || t === "k") {
      for (const [dr, dc] of t === "n" ? KN : KG) {
        if (!on(r + dr, c + dc)) continue;
        const to = (r + dr) * 8 + c + dc;
        if (!b[to] || sideOf(b[to]) === foe) out.push({ from: i, to });
      }
      if (t === "k") {
        const home = turn === "w" ? 60 : 4;
        const [K, Q] = turn === "w" ? ["K", "Q"] : ["k", "q"];
        if (i === home && !attacked(b, home, foe)) {
          if (st.castle.includes(K) && !b[home + 1] && !b[home + 2] && !attacked(b, home + 1, foe) && !attacked(b, home + 2, foe)) out.push({ from: i, to: home + 2, castle: "K" });
          if (st.castle.includes(Q) && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(b, home - 1, foe) && !attacked(b, home - 2, foe)) out.push({ from: i, to: home - 2, castle: "Q" });
        }
      }
    } else {
      const dirs = t === "b" ? DIAG : t === "r" ? ORTH : [...DIAG, ...ORTH];
      for (const [dr, dc] of dirs) {
        let rr = r + dr;
        let cc = c + dc;
        while (on(rr, cc)) {
          const to = rr * 8 + cc;
          if (b[to]) {
            if (sideOf(b[to]) === foe) out.push({ from: i, to });
            break;
          }
          out.push({ from: i, to });
          rr += dr;
          cc += dc;
        }
      }
    }
  }
  return out;
}

export function apply(st: CState, m: CMove): CState {
  const b = st.b.slice();
  const p = b[m.from];
  const captured = b[m.to];
  b[m.to] = m.promo ?? p;
  b[m.from] = "";
  if (m.ep) b[m.to + (st.turn === "w" ? 8 : -8)] = "";
  if (m.castle) {
    const home = st.turn === "w" ? 60 : 4;
    if (m.castle === "K") {
      b[home + 1] = b[home + 3];
      b[home + 3] = "";
    } else {
      b[home - 1] = b[home - 4];
      b[home - 4] = "";
    }
  }
  let castle = st.castle;
  const strip = (sq: number, chars: string) => {
    if (m.from === sq || m.to === sq) for (const ch of chars) castle = castle.replace(ch, "");
  };
  strip(60, "KQ");
  strip(4, "kq");
  strip(63, "K");
  strip(56, "Q");
  strip(7, "k");
  strip(0, "q");
  const t = p.toLowerCase();
  const ep = t === "p" && Math.abs(m.to - m.from) === 16 ? (m.to + m.from) / 2 : -1;
  return { b, turn: st.turn === "w" ? "b" : "w", castle, ep, half: t === "p" || captured ? 0 : st.half + 1 };
}

export function legalMoves(st: CState): CMove[] {
  return pseudo(st).filter((m) => !inCheck(apply(st, m), st.turn));
}

/** 끝났는지: "mate" 체크메이트(차례인 쪽이 짐), "stale" 스테일메이트, "draw50" 50수, "material" 기물 부족 */
export function status(st: CState): "mate" | "stale" | "draw50" | "material" | null {
  if (!legalMoves(st).length) return inCheck(st) ? "mate" : "stale";
  if (st.half >= 100) return "draw50";
  const rest = st.b.filter((p) => p && p.toLowerCase() !== "k");
  if (!rest.length || (rest.length === 1 && "nb".includes(rest[0].toLowerCase()))) return "material";
  return null;
}

// ---------- AI ----------
const VAL: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// 기물 위치 점수 (백 기준, 0 = a8). 흑은 뒤집어서 써요
const PST: Record<string, number[]> = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
};
/** 흑(컴퓨터) 입장 점수: 클수록 흑이 유리 */
export function evaluate(b: string[]): number {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p) continue;
    const t = p.toLowerCase();
    if (isW(p)) s -= VAL[t] + PST[t][i];
    else s += VAL[t] + PST[t][(7 - Math.floor(i / 8)) * 8 + (i % 8)];
  }
  return s;
}
const order = (st: CState, ms: CMove[]) =>
  ms
    .map((m) => ({ m, k: (st.b[m.to] ? 10 * VAL[st.b[m.to].toLowerCase()] - VAL[st.b[m.from].toLowerCase()] : 0) + (m.promo ? 800 : 0) }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.m);

export function bestMove(st: CState, depth: number, noise = 0): CMove | null {
  let nodes = 0;
  const quiet = (s: CState, alpha: number, beta: number, qd: number): number => {
    const stand = (s.turn === "b" ? 1 : -1) * evaluate(s.b); // 차례인 쪽 입장 점수
    if (stand >= beta) return stand;
    if (alpha < stand) alpha = stand;
    if (qd <= 0) return stand;
    for (const m of order(s, legalMoves(s).filter((x) => s.b[x.to] || x.promo))) {
      const v = -quiet(apply(s, m), -beta, -alpha, qd - 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  };
  const nega = (s: CState, d: number, alpha: number, beta: number, ply: number): number => {
    nodes++;
    const ms = legalMoves(s);
    if (!ms.length) return inCheck(s) ? -100000 + ply : 0;
    if (s.half >= 100) return 0;
    if (d === 0) return quiet(s, alpha, beta, 3);
    for (const m of order(s, ms)) {
      const v = -nega(apply(s, m), d - 1, -beta, -alpha, ply + 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
      if (nodes > 120000) break; // 너무 오래 걸리지 않게
    }
    return alpha;
  };
  const ms = order(st, legalMoves(st));
  if (!ms.length) return null;
  let best = ms[0];
  let bestV = -Infinity;
  for (const m of ms) {
    const v = -nega(apply(st, m), depth - 1, -Infinity, Infinity, 1) + (Math.random() - 0.5) * noise;
    if (v > bestV) {
      bestV = v;
      best = m;
    }
  }
  return best;
}

/** perft: 규칙 검증용 경우의 수 세기 */
export function perft(st: CState, d: number): number {
  if (d === 0) return 1;
  let n = 0;
  for (const m of legalMoves(st)) n += perft(apply(st, m), d - 1);
  return n;
}
