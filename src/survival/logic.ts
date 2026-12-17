/** 서바이벌(두뇌 대결) 게임 규칙·AI — 순수 함수 */

// ---------- 결! 합! ----------
// 그림 = [모양, 색, 배경] 각각 0~2. 세 그림의 속성이 모두 같거나 모두 달라야 '합'
export type Tile = [number, number, number];
export const ALL_TILES: Tile[] = Array.from({ length: 27 }, (_, i) => [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9)] as Tile);
export const isHap = (a: Tile, b: Tile, c: Tile) => [0, 1, 2].every((k) => (a[k] + b[k] + c[k]) % 3 === 0);
export function allHaps(board: Tile[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < board.length; i++)
    for (let j = i + 1; j < board.length; j++)
      for (let k = j + 1; k < board.length; k++) if (isHap(board[i], board[j], board[k])) out.push(`${i}${j}${k}`);
  return out;
}
export function makeHapBoard(minHaps = 1, maxHaps = 6): Tile[] {
  for (;;) {
    const pool = ALL_TILES.slice().sort(() => Math.random() - 0.5).slice(0, 9);
    const n = allHaps(pool).length;
    if (n >= minHaps && n <= maxHaps) return pool;
  }
}

// ---------- 흑과 백 ----------
// 0~8 타일. 짝수는 검정, 홀수는 흰색. 상대는 색만 보여요.
export const tileColor = (n: number) => (n % 2 === 0 ? "black" : "white");
/** 컴퓨터가 낼 타일: 상대 남은 타일 분포를 보고, 이길 수 있으면 가장 작은 이기는 수, 아니면 가장 작은 수를 버려요 */
export function bwAiPick(mine: number[], foeLeft: number[], foeShown: "black" | "white" | null, leadNeeded: number): number {
  const sorted = mine.slice().sort((a, b) => a - b);
  const pool = foeShown ? foeLeft.filter((x) => tileColor(x) === foeShown) : foeLeft;
  if (!pool.length) return sorted[0];
  const winRate = (t: number) => pool.filter((x) => t > x).length / pool.length;
  // 이길 확률이 높은 가장 싼 타일
  for (const t of sorted) if (winRate(t) >= (leadNeeded > 0 ? 0.6 : 0.75)) return t;
  // 가망이 없으면 가장 작은 타일로 버리기
  if (sorted.every((t) => winRate(t) < 0.35)) return sorted[0];
  return sorted[sorted.length - 1] === 8 && Math.random() < 0.5 ? sorted[Math.floor(sorted.length / 2)] : sorted[sorted.length - 1];
}

// ---------- 십이장기 ----------
// 3열 × 4행. 행 0이 컴퓨터 진영, 행 3이 내 진영. 양수 = 내 말, 음수 = 컴퓨터 말
// 1 자(子) 2 장(將) 3 상(相) 4 왕(王) 5 후(侯, 자가 뒤집힌 것)
export const PIECE_NAME: Record<number, string> = { 1: "子", 2: "將", 3: "相", 4: "王", 5: "侯" };
export const JANGGI_INIT = () => [-2, -4, -3, 0, -1, 0, 0, 1, 0, 3, 4, 2];
export type JState = { b: number[]; hand: [number[], number[]] }; // hand[0] 내 포로, hand[1] 컴퓨터 포로
function dirs(p: number): [number, number][] {
  const a = Math.abs(p);
  const fwd = p > 0 ? -1 : 1;
  if (a === 1) return [[0, fwd]];
  if (a === 2) return [[0, 1], [0, -1], [1, 0], [-1, 0]];
  if (a === 3) return [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  if (a === 4) return [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  return [[0, 1], [0, -1], [1, 0], [-1, 0], [1, fwd], [-1, fwd]];
}
export type JMove = { from: number; to: number; drop?: number };
export function jMoves(s: JState, side: 1 | -1): JMove[] {
  const out: JMove[] = [];
  s.b.forEach((p, i) => {
    if (!p || Math.sign(p) !== side) return;
    const x = i % 3;
    const y = Math.floor(i / 3);
    for (const [dx, dy] of dirs(p)) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || nx > 2 || ny < 0 || ny > 3) continue;
      const t = s.b[ny * 3 + nx];
      if (t && Math.sign(t) === side) continue;
      out.push({ from: i, to: ny * 3 + nx });
    }
  });
  const hand = s.hand[side === 1 ? 0 : 1];
  const kinds = [...new Set(hand)];
  for (const k of kinds)
    s.b.forEach((p, i) => {
      const y = Math.floor(i / 3);
      const enemyZone = side === 1 ? y === 0 : y === 3;
      if (!p && !enemyZone) out.push({ from: -1, to: i, drop: k });
    });
  return out;
}
export function jApply(s: JState, m: JMove, side: 1 | -1): JState {
  const b = s.b.slice();
  const hand: [number[], number[]] = [s.hand[0].slice(), s.hand[1].slice()];
  const h = hand[side === 1 ? 0 : 1];
  if (m.drop) {
    h.splice(h.indexOf(m.drop), 1);
    b[m.to] = m.drop * side;
  } else {
    const cap = b[m.to];
    if (cap) {
      const k = Math.abs(cap) === 5 ? 1 : Math.abs(cap);
      if (k !== 4) h.push(k);
    }
    let p = b[m.from];
    const y = Math.floor(m.to / 3);
    if (Math.abs(p) === 1 && ((side === 1 && y === 0) || (side === -1 && y === 3))) p = 5 * side;
    b[m.to] = p;
    b[m.from] = 0;
  }
  return { b, hand };
}
/** 승패: 1 내가 이김, -1 컴퓨터가 이김, 0 진행 중. pendingKing: 상대 진영에 들어가 한 턴 버틴 왕 */
export function jWinner(s: JState): number {
  if (!s.b.includes(4)) return -1;
  if (!s.b.includes(-4)) return 1;
  return 0;
}
/** 왕이 상대 진영(끝 줄)에 들어가서 자기 차례가 다시 올 때까지 살아 있으면 승리 */
export function jKingHome(s: JState, side: 1 | -1) {
  const i = s.b.indexOf(4 * side);
  const y = Math.floor(i / 3);
  return side === 1 ? y === 0 : y === 3;
}
const VAL: Record<number, number> = { 1: 1, 2: 5, 3: 3, 4: 100, 5: 6 };
function jEval(s: JState) {
  let v = 0;
  s.b.forEach((p) => p && (v += -Math.sign(p) * VAL[Math.abs(p)]));
  v += s.hand[1].reduce((a, k) => a + VAL[k] * 0.8, 0) - s.hand[0].reduce((a, k) => a + VAL[k] * 0.8, 0);
  return v;
}
export function jBest(s: JState, depth: number): JMove | null {
  const search = (st: JState, d: number, side: 1 | -1, alpha: number, beta: number): number => {
    const w = jWinner(st);
    if (w) return w === -1 ? 1000 + d : -1000 - d;
    // 상대 왕이 진영에 들어간 채로 그쪽 차례가 오면 그쪽 승리
    if (jKingHome(st, side)) return side === -1 ? 900 + d : -900 - d;
    if (d === 0) return jEval(st);
    const ms = jMoves(st, side);
    let v = side === -1 ? -Infinity : Infinity;
    for (const m of ms) {
      const s2 = search(jApply(st, m, side), d - 1, side === 1 ? -1 : 1, alpha, beta);
      if (side === -1) {
        v = Math.max(v, s2);
        alpha = Math.max(alpha, v);
      } else {
        v = Math.min(v, s2);
        beta = Math.min(beta, v);
      }
      if (alpha >= beta) break;
    }
    return v;
  };
  const ms = jMoves(s, -1);
  let best = -Infinity;
  let pick: JMove | null = null;
  for (const m of ms) {
    const v = search(jApply(s, m, -1), depth - 1, 1, -Infinity, Infinity) + Math.random() * 0.1;
    if (v > best) {
      best = v;
      pick = m;
    }
  }
  return pick;
}

// ---------- 마이너스 경매 (노 땡스 규칙) ----------
export function auctionScore(cards: number[], chips: number) {
  const s = cards.slice().sort((a, b) => a - b);
  let total = 0;
  s.forEach((c, i) => {
    if (i === 0 || s[i - 1] !== c - 1) total += c;
  });
  return total - chips;
}
/** 컴퓨터: 카드를 가져갈지(true) 칩을 낼지(false) */
export function auctionAiTake(card: number, pot: number, myCards: number[], chips: number, risk: number): boolean {
  if (chips <= 0) return true;
  const fits = myCards.includes(card - 1) || myCards.includes(card + 1);
  const delta = auctionScore([...myCards, card], 0) - auctionScore(myCards, 0); // 점수 증가량
  const cost = delta - pot; // 칩은 점수를 깎아 줘요
  if (fits && pot >= 1) return true;
  if (cost <= (chips < 3 ? 14 : 6 + risk * 4)) return true;
  return false;
}

// ---------- 31 게임 ----------
/** 31을 말하면 지는 규칙. 30 = 상대에게 31을 넘겨야 하므로 목표는 30, 26, 22, … (30 - 4k) */
export function g31Best(cur: number): number {
  for (let k = 1; k <= 3; k++) if ((cur + k) % 4 === 2 && cur + k <= 30) return k;
  return 1;
}

// ---------- 님 게임 ----------
export function nimBest(heaps: number[]): [number, number] {
  const x = heaps.reduce((a, b) => a ^ b, 0);
  if (x) for (let i = 0; i < heaps.length; i++) if ((heaps[i] ^ x) < heaps[i]) return [i, heaps[i] - (heaps[i] ^ x)];
  const i = heaps.findIndex((h) => h > 0);
  return [i, 1];
}

// ---------- 인디언 포커 ----------
/** 컴퓨터가 내 카드(공개)를 보고 걸 칩 수: 0~3 */
export function indianAiBet(yourCard: number, aiChips: number, bluff: number) {
  let bet = yourCard <= 3 ? 3 : yourCard <= 5 ? 2 : yourCard <= 7 ? 1 : 0;
  if (Math.random() < bluff) bet = Math.min(3, bet + 2);
  return Math.min(bet, aiChips);
}

// ---------- 10 만들기 ----------
const OPS = ["+", "-", "×", "÷"] as const;
export type Op = (typeof OPS)[number];
export function calc(a: number, op: Op, b: number): number | null {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "×") return a * b;
  if (b === 0) return null;
  return a / b;
}
/** 숫자들을 사칙연산으로 target 을 만들 수 있는지, 풀이 식 하나를 돌려줘요 */
export function solveTarget(nums: number[], target = 10): string | null {
  const rec = (items: { v: number; e: string }[]): string | null => {
    if (items.length === 1) return Math.abs(items[0].v - target) < 1e-9 ? items[0].e : null;
    for (let i = 0; i < items.length; i++)
      for (let j = 0; j < items.length; j++) {
        if (i === j) continue;
        const rest = items.filter((_, k) => k !== i && k !== j);
        for (const op of OPS) {
          if ((op === "+" || op === "×") && j < i) continue;
          const v = calc(items[i].v, op, items[j].v);
          if (v === null) continue;
          const r = rec([...rest, { v, e: `(${items[i].e} ${op} ${items[j].e})` }]);
          if (r) return r;
        }
      }
    return null;
  };
  const r = rec(nums.map((v) => ({ v, e: String(v) })));
  return r ? r.replace(/^\((.*)\)$/, "$1") : null;
}
export function makeTenPuzzle(): number[] {
  for (;;) {
    const n = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 9));
    if (solveTarget(n)) return n;
  }
}

// ---------- 홀짝 ----------
/** 컴퓨터가 걸 구슬 수 */
export function oddEvenAiBet(mine: number, foe: number) {
  const max = Math.min(mine, foe);
  if (max <= 1) return max;
  return Math.max(1, Math.round(max * (0.25 + Math.random() * 0.5)));
}
