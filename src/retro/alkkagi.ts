/** 알까기 물리: 같은 무게의 돌이 부딪치고 미끄러지다 판 밖으로 나가면 떨어져요 */
export const S = 400;
export const R = 15;
export const MAXV = 900;
const FRICTION = 520;
export type Stone = { x: number; y: number; vx: number; vy: number; side: 0 | 1; out: boolean };

export function setup(n: number): Stone[] {
  const row = (side: 0 | 1) => Array.from({ length: n }, (_, i): Stone => ({ x: (S / (n + 1)) * (i + 1), y: side === 0 ? S - 60 - (i % 2) * 26 : 60 + (i % 2) * 26, vx: 0, vy: 0, side, out: false }));
  return [...row(0), ...row(1)];
}
export const moving = (st: Stone[]) => st.some((s) => !s.out && (s.vx || s.vy));

/** 한 단계 진행. onHit 은 돌끼리 부딪힌 세기 */
export function step(st: Stone[], dt: number, onHit?: (v: number) => void, onOut?: (s: Stone) => void) {
  for (const s of st) {
    if (s.out) continue;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const v = Math.hypot(s.vx, s.vy);
    const nv = Math.max(0, v - FRICTION * dt);
    if (v) {
      s.vx *= nv / v;
      s.vy *= nv / v;
    }
  }
  for (let i = 0; i < st.length; i++)
    for (let j = i + 1; j < st.length; j++) {
      const a = st[i];
      const b = st[j];
      if (a.out || b.out) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d >= R * 2) continue;
      const nx = dx / d;
      const ny = dy / d;
      const push = (R * 2 - d) / 2;
      a.x -= nx * push;
      a.y -= ny * push;
      b.x += nx * push;
      b.y += ny * push;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const k = rel * 0.97;
      a.vx -= k * nx;
      a.vy -= k * ny;
      b.vx += k * nx;
      b.vy += k * ny;
      onHit?.(rel);
    }
  for (const s of st)
    if (!s.out && (s.x < 0 || s.y < 0 || s.x > S || s.y > S)) {
      s.out = true;
      s.vx = s.vy = 0;
      onOut?.(s);
    }
}

export type Flick = { i: number; a: number; p: number };
/** 컴퓨터: 조준 후보를 직접 시뮬레이션해 가장 이득인 한 수를 고르고, 실력만큼 손이 흔들려요 */
export function aiFlick(st: Stone[], side: 0 | 1, skill: number): Flick {
  let best: Flick = { i: st.findIndex((s) => !s.out && s.side === side), a: Math.PI / 2, p: 0.5 };
  let bs = -Infinity;
  st.forEach((me, i) => {
    if (me.out || me.side !== side) return;
    for (const foe of st) {
      if (foe.out || foe.side === side) continue;
      const base = Math.atan2(foe.y - me.y, foe.x - me.x);
      for (const p of [0.55, 0.75, 0.95]) {
        const sim = st.map((s) => ({ ...s }));
        sim[i].vx = Math.cos(base) * MAXV * p;
        sim[i].vy = Math.sin(base) * MAXV * p;
        for (let k = 0; k < 260 && moving(sim); k++) step(sim, 1 / 90);
        const lost = (sd: 0 | 1) => sim.filter((s, q) => s.side === sd && s.out && !st[q].out).length;
        const score = lost((1 - side) as 0 | 1) * 10 - lost(side) * 12 + Math.random();
        if (score > bs) {
          bs = score;
          best = { i, a: base, p };
        }
      }
    }
  });
  const err = (1 - skill) * 0.32;
  return { i: best.i, a: best.a + (Math.random() - 0.5) * err, p: Math.max(0.25, Math.min(1, best.p + (Math.random() - 0.5) * err)) };
}
