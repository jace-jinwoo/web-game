import { mulberry32, shuffleWith } from "../../../lib/rng";

export const W = 480;
export const H = 320;

/** [원래 그림, 비슷하게 생긴 다른 그림] */
const PAIRS: [string, string][] = [
  ["🍎", "🍏"], ["🌳", "🌲"], ["🐶", "🐱"], ["🌼", "🌸"], ["🚗", "🚕"], ["⭐", "🌟"],
  ["🏠", "🏡"], ["🐟", "🐠"], ["🍓", "🍒"], ["🐰", "🐭"], ["🌙", "🌛"], ["🎈", "🎀"],
  ["🦋", "🐝"], ["🍊", "🍋"], ["🐥", "🐤"], ["⚽", "🏀"], ["🎁", "📦"], ["🌷", "🌹"],
];

export type Kind = "remove" | "swap" | "scale" | "rotate" | "shift";

export type Item = {
  id: number;
  x: number;
  y: number;
  glyph: string; // 왼쪽 그림
  size: number;
};

export type Diff = {
  id: number;
  kind: Kind;
  /** 오른쪽 그림에서의 모습 */
  right: { glyph: string; x: number; y: number; size: number; rot: number } | null;
};

export type Scene = { items: Item[]; diffs: Diff[]; bg: string };

const COLS = 6;
const ROWS = 4;
const BGS = ["#1f2a5c", "#2a2150", "#1c3a4d", "#2b3a2d", "#40283f"];

export const DIFF_COUNT = 5;
export const HIT_RADIUS = 30;

export function makeScene(seed: number, diffCount = DIFF_COUNT): Scene {
  const rand = mulberry32(seed);
  const cw = W / COLS;
  const ch = H / ROWS;
  const cells = shuffleWith(
    Array.from({ length: COLS * ROWS }, (_, i) => i),
    rand,
  ).slice(0, 18);

  const items: Item[] = cells.map((cell, id) => {
    const col = cell % COLS;
    const row = Math.floor(cell / COLS);
    const pair = PAIRS[Math.floor(rand() * PAIRS.length)];
    return {
      id,
      x: col * cw + cw / 2 + (rand() - 0.5) * 14,
      y: row * ch + ch / 2 + (rand() - 0.5) * 12,
      glyph: pair[rand() < 0.5 ? 0 : 1],
      size: 40 + Math.floor(rand() * 8),
    };
  });

  const kinds: Kind[] = shuffleWith(["remove", "swap", "scale", "rotate", "shift"] as Kind[], rand);
  const picks = shuffleWith(items, rand).slice(0, diffCount);
  const diffs: Diff[] = picks.map((it, n) => {
    const kind = kinds[n % kinds.length];
    const same = { glyph: it.glyph, x: it.x, y: it.y, size: it.size, rot: 0 };
    switch (kind) {
      case "remove":
        return { id: it.id, kind, right: null };
      case "swap": {
        const pair = PAIRS.find((p) => p.includes(it.glyph)) as [string, string];
        return { id: it.id, kind, right: { ...same, glyph: pair[0] === it.glyph ? pair[1] : pair[0] } };
      }
      case "scale":
        return { id: it.id, kind, right: { ...same, size: Math.round(it.size * 1.45) } };
      case "rotate":
        return { id: it.id, kind, right: { ...same, rot: rand() < 0.5 ? 50 : -50 } };
      default:
        return { id: it.id, kind, right: { ...same, x: it.x + (it.x < W / 2 ? 18 : -18), y: it.y + (it.y < H / 2 ? 14 : -14) } };
    }
  });

  return { items, diffs, bg: BGS[Math.floor(rand() * BGS.length)] };
}

/** 오른쪽 그림에서 id 번 그림의 모습 */
export function rightView(scene: Scene, id: number) {
  const it = scene.items.find((x) => x.id === id) as Item;
  const d = scene.diffs.find((x) => x.id === id);
  if (!d) return { glyph: it.glyph, x: it.x, y: it.y, size: it.size, rot: 0 };
  return d.right;
}

/** 클릭 좌표(그림 좌표계)에 가장 가까운, 아직 못 찾은 틀린 곳의 id */
export function hitDiff(scene: Scene, found: ReadonlySet<number>, x: number, y: number): number | null {
  let best: number | null = null;
  let bestD = HIT_RADIUS;
  for (const d of scene.diffs) {
    if (found.has(d.id)) continue;
    const it = scene.items.find((i) => i.id === d.id) as Item;
    const dist = Math.hypot(it.x - x, it.y - y);
    if (dist <= bestD) {
      bestD = dist;
      best = d.id;
    }
  }
  return best;
}
