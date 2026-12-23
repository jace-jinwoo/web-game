/**
 * 포격전 엔진 (턴제): 지형은 높이 배열, 포탄은 중력·바람을 받아 날아가고 땅을 파괴해요.
 * 컴퓨터는 여러 각도·힘을 시뮬레이션해서 가장 가까이 떨어지는 조합을 고르고, 난이도만큼 오차를 섞어요.
 */
export type Mode = { gravity: number; windMax: number; terrain: "hills" | "moon" | "islands"; sky: [string, string]; ground: string };

export const MODES: Record<"tank" | "moon" | "island", Mode> = {
  tank: { gravity: 260, windMax: 40, terrain: "hills", sky: ["#87ceeb", "#e0f7fa"], ground: "#6d8b3a" },
  moon: { gravity: 120, windMax: 70, terrain: "moon", sky: ["#0b0e22", "#2a2f5a"], ground: "#9e9e9e" },
  island: { gravity: 260, windMax: 55, terrain: "islands", sky: ["#ffcc80", "#fff3e0"], ground: "#c2a265" },
};

export const W = 720;
export const H = 400;
export const WATER = H - 30;

export type Tank = { x: number; y: number; hp: number; angle: number; power: number; human: boolean };

export function makeTerrain(kind: Mode["terrain"]): number[] {
  const h: number[] = [];
  const a = Math.random() * 6;
  const b = Math.random() * 6;
  for (let x = 0; x < W; x++) {
    let y: number;
    if (kind === "islands") {
      const left = Math.exp(-((x - 140) ** 2) / 9000);
      const right = Math.exp(-((x - 580) ** 2) / 9000);
      const mid = Math.exp(-((x - 360) ** 2) / 3000) * 0.55;
      y = WATER + 20 - (left + right + mid) * 190 - Math.sin(x / 40 + a) * 8;
    } else {
      const base = kind === "moon" ? 290 : 280;
      y = base - Math.sin(x / 90 + a) * 45 - Math.sin(x / 37 + b) * 18 - Math.exp(-((x - 360) ** 2) / 8000) * (kind === "moon" ? 60 : 90);
      if (kind === "moon") for (const cx of [200, 470]) if (Math.abs(x - cx) < 45) y += Math.sqrt(45 * 45 - (x - cx) ** 2) * 0.5;
    }
    h.push(Math.max(80, Math.min(H - 10, y)));
  }
  return h;
}

export function groundY(terrain: number[], x: number) {
  const i = Math.max(0, Math.min(W - 1, Math.round(x)));
  return terrain[i];
}

/** 포탄 궤적을 한 단계씩 계산 (시뮬레이션·실제 발사 공통) */
export function simulate(from: Tank, angleDeg: number, power: number, wind: number, gravity: number, terrain: number[], dir: number, targets: Tank[]) {
  const a = (angleDeg * Math.PI) / 180;
  let x = from.x + Math.cos(a) * 18 * dir;
  let y = from.y - 14 - Math.sin(a) * 18;
  let vx = Math.cos(a) * power * 5.2 * dir;
  let vy = -Math.sin(a) * power * 5.2;
  const dt = 1 / 120;
  const path: [number, number][] = [];
  for (let i = 0; i < 2400; i++) {
    vx += wind * dt;
    vy += gravity * dt;
    x += vx * dt;
    y += vy * dt;
    if (i % 2 === 0) path.push([x, y]);
    if (x < -40 || x > W + 40) return { x, y, path, hit: "out" as const };
    for (const t of targets) if (Math.hypot(t.x - x, t.y - 8 - y) < 14) return { x, y, path, hit: "tank" as const };
    if (y >= WATER && (x < 0 || x >= W || terrain[Math.round(x)] > WATER)) return { x, y: WATER, path, hit: "water" as const };
    if (x >= 0 && x < W && y >= terrain[Math.round(x)]) return { x, y, path, hit: "ground" as const };
  }
  return { x, y, path, hit: "out" as const };
}

export const BLAST = 34;

export function explode(terrain: number[], x: number, y: number, r = BLAST) {
  // 지형은 높이 지도라서, 폭발 원 아래쪽까지 땅을 깎아 내려요 (위에 있던 흙은 함께 무너져요)
  for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(W, Math.ceil(x + r)); i++) {
    const bottom = y + Math.sqrt(Math.max(0, r * r - (i - x) ** 2));
    terrain[i] = Math.max(terrain[i], Math.min(H - 6, bottom));
  }
}

export function damage(t: Tank, x: number, y: number, direct: boolean) {
  const d = Math.hypot(t.x - x, t.y - 8 - y);
  if (direct) return 45;
  if (d > BLAST + 12) return 0;
  return Math.round(35 * (1 - d / (BLAST + 12)));
}

/** 컴퓨터 조준: 여러 조합을 시험해 가장 가까운 탄착점을 고르고, 난이도만큼 흔들어요 */
export function aiAim(ai: Tank, foe: Tank, wind: number, mode: Mode, terrain: number[], skill: number) {
  const dir = foe.x < ai.x ? -1 : 1;
  let best = { angle: 45, power: 60, d: Infinity };
  for (let ang = 15; ang <= 80; ang += 3) {
    for (let pw = 25; pw <= 100; pw += 3) {
      const r = simulate(ai, ang, pw, wind, mode.gravity, terrain, dir, [foe]);
      const d = r.hit === "tank" ? 0 : Math.hypot(r.x - foe.x, r.y - foe.y);
      if (d < best.d) best = { angle: ang, power: pw, d };
    }
  }
  const err = (1 - skill) * 14;
  return { angle: Math.round(best.angle + (Math.random() - 0.5) * err), power: Math.max(10, Math.min(100, Math.round(best.power + (Math.random() - 0.5) * err))), dir };
}
