"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { text } from "./util";

// # 벽, . 먹이, o 파워 먹이, 빈칸 통로, G 유령 집
const MAP = [
  "###################",
  "#o.......#.......o#",
  "#.##.###.#.###.##.#",
  "#.................#",
  "#.##.#.#####.#.##.#",
  "#....#...#...#....#",
  "####.### # ###.####",
  "   #.#   G   #.#   ",
  "####.# ##-## #.####",
  "    .  #GGG#  .    ",
  "####.# ##### #.####",
  "   #.#       #.#   ",
  "####.# ##### #.####",
  "#........#........#",
  "#.##.###.#.###.##.#",
  "#o.#...........#.o#",
  "##.#.#.#####.#.#.##",
  "#....#...#...#....#",
  "#.######.#.######.#",
  "#.................#",
  "###################",
];
const W = MAP[0].length;
const H = MAP.length;
const S = 22;
type Dir = [number, number];
const DIRS: Dir[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const wall = (x: number, y: number) => {
  if (y < 0 || y >= H) return true;
  const c = MAP[y][((x % W) + W) % W];
  return c === "#" || c === "-";
};
type Ghost = { x: number; y: number; d: Dir; color: string; home: number; ox?: number; oy?: number };

export class Maze implements ArcadeGame {
  width = W * S;
  height = H * S;
  score = 0;
  over = false;
  dots = new Set<string>();
  power = new Set<string>();
  px = 9;
  py = 15;
  pd: Dir = [0, 0];
  want: Dir = [0, 0];
  prog = 0;
  /** 부드럽게 그리기 위한 직전 칸 */
  ox = 9;
  oy = 15;
  ghosts: Ghost[] = [];
  fright = 0;
  lives = 3;
  level = 1;
  mouth = 0;
  constructor() {
    this.reset(true);
  }
  hud() {
    return tr("{0} · 레벨 {1}{2}", "❤️".repeat(Math.max(0, this.lives)), this.level, this.fright > 0 ? " · ⚡" : "");
  }
  reset(full: boolean) {
    if (full) {
      this.dots.clear();
      this.power.clear();
      MAP.forEach((row, y) => [...row].forEach((c, x) => (c === "." ? this.dots.add(`${x},${y}`) : c === "o" ? this.power.add(`${x},${y}`) : 0)));
    }
    this.px = 9;
    this.py = 15;
    this.pd = [0, 0];
    this.want = [0, 0];
    this.prog = 0;
    this.ox = 9;
    this.oy = 15;
    this.ghosts = [
      { x: 9, y: 7, d: [1, 0], color: "#ff5252", home: 0 },
      { x: 8, y: 9, d: [0, -1], color: "#ff80ab", home: 12 },
      { x: 9, y: 9, d: [0, -1], color: "#40c4ff", home: 30 },
      { x: 10, y: 9, d: [0, -1], color: "#ffab40", home: 50 },
    ];
    this.fright = 0;
  }
  update(dt: number, inp: Input) {
    for (const k of inp.pressed) {
      if (k === "ArrowUp" || k === "w" || k === "W") this.want = [0, -1];
      if (k === "ArrowDown" || k === "s" || k === "S") this.want = [0, 1];
      if (k === "ArrowLeft" || k === "a" || k === "A") this.want = [-1, 0];
      if (k === "ArrowRight" || k === "d" || k === "D") this.want = [1, 0];
    }
    if (inp.swipe) this.want = ({ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const)[inp.swipe] as Dir;
    this.mouth += dt * 10;
    this.fright = Math.max(0, this.fright - dt);
    // 플레이어: 칸 단위로 이동
    const pSpeed = 6.5;
    this.prog += dt * pSpeed;
    while (this.prog >= 1) {
      this.prog -= 1;
      this.ox = this.px;
      this.oy = this.py;
      for (const g of this.ghosts) {
        g.ox = g.x;
        g.oy = g.y;
      }
      if (!wall(this.px + this.want[0], this.py + this.want[1])) this.pd = this.want;
      if (!wall(this.px + this.pd[0], this.py + this.pd[1])) {
        this.px = (((this.px + this.pd[0]) % W) + W) % W;
        this.py += this.pd[1];
      }
      const k = `${this.px},${this.py}`;
      if (this.dots.delete(k)) {
        this.score += 10;
        sfx("eat");
      }
      if (this.power.delete(k)) {
        this.score += 50;
        sfx("power");
        this.fright = Math.max(4, 8 - this.level);
        for (const g of this.ghosts) g.d = [-g.d[0], -g.d[1]] as Dir;
      }
      // 서로 자리를 맞바꾸며 스쳐 지나가지 않도록, 움직이기 전과 후 모두 확인해요
      if (this.collide()) return;
      this.moveGhosts();
      if (this.collide()) return;
    }
    if (this.dots.size === 0 && this.power.size === 0) {
      this.level++;
      this.score += 500;
      sfx("level");
      this.reset(true);
    }
  }
  ghostTick = 0;
  moveGhosts() {
    this.ghostTick++;
    const slow = this.fright > 0 ? 2 : 0;
    for (const g of this.ghosts) {
      if (g.home > 0) {
        g.home--;
        if (g.home === 0) {
          g.x = 9;
          g.y = 7;
        }
        continue;
      }
      if (slow && this.ghostTick % 2 === 0) continue;
      if (this.level < 3 && this.ghostTick % 7 === 0) continue;
      const opts = DIRS.filter((d) => !(d[0] === -g.d[0] && d[1] === -g.d[1]) && !wall(g.x + d[0], g.y + d[1]) && !(MAP[g.y + d[1]]?.[g.x + d[0]] === "G"));
      if (!opts.length) {
        g.d = [-g.d[0], -g.d[1]] as Dir;
        continue;
      }
      let best = opts[0];
      const chase = this.fright > 0 ? -1 : 1;
      const randomness = Math.random() < (this.fright > 0 ? 0.5 : 0.25);
      if (randomness) best = opts[Math.floor(Math.random() * opts.length)];
      else {
        let bd = Infinity;
        for (const d of opts) {
          const dd = chase * (Math.abs(g.x + d[0] - this.px) + Math.abs(g.y + d[1] - this.py));
          if (dd < bd) {
            bd = dd;
            best = d;
          }
        }
      }
      g.d = best;
      g.x = (((g.x + best[0]) % W) + W) % W;
      g.y += best[1];
    }
  }
  /** 유령에게 잡혔으면 true */
  collide(): boolean {
    for (const g of this.ghosts) {
      if (g.home === 0 && g.x === this.px && g.y === this.py) {
        if (this.fright > 0) {
          this.score += 200;
          sfx("coin");
          g.home = 8;
          g.x = 9;
          g.y = 9;
        } else {
          this.lives--;
          sfx("hurt");
          if (this.lives <= 0) this.over = true;
          else this.reset(false);
          return true;
        }
      }
    }
    return false;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#05061a";
    ctx.fillRect(0, 0, this.width, this.height);
    MAP.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c === "#") {
          ctx.fillStyle = "#283593";
          ctx.fillRect(x * S + 2, y * S + 2, S - 4, S - 4);
        } else if (c === "-") {
          ctx.fillStyle = "#f8bbd0";
          ctx.fillRect(x * S, y * S + S / 2 - 2, S, 4);
        }
      }),
    );
    ctx.fillStyle = "#ffe0b2";
    for (const k of this.dots) {
      const [x, y] = k.split(",").map(Number);
      ctx.fillRect(x * S + S / 2 - 2, y * S + S / 2 - 2, 4, 4);
    }
    for (const k of this.power) {
      const [x, y] = k.split(",").map(Number);
      ctx.beginPath();
      ctx.arc(x * S + S / 2, y * S + S / 2, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // 칸과 칸 사이를 이어서 그려요 (통로 끝에서 반대편으로 넘어갈 때는 바로 옮겨요)
    const mix = (a: number | undefined, b: number) => (a === undefined || Math.abs(a - b) > 1 ? b : a + (b - a) * Math.min(1, this.prog));
    const dx = mix(this.ox, this.px);
    const dy = mix(this.oy, this.py);
    const m = Math.abs(Math.sin(this.mouth)) * 0.6;
    const ang = Math.atan2(this.pd[1], this.pd[0] || (this.pd[1] ? 0 : 1));
    ctx.fillStyle = "#ffeb3b";
    ctx.beginPath();
    ctx.moveTo(dx * S + S / 2, dy * S + S / 2);
    ctx.arc(dx * S + S / 2, dy * S + S / 2, S / 2 - 1, ang + m, ang + Math.PI * 2 - m);
    ctx.fill();
    for (const g of this.ghosts) {
      const blink = this.fright > 0 && this.fright < 1.5 && Math.floor(this.fright * 6) % 2 === 0;
      ctx.fillStyle = this.fright > 0 && g.home === 0 ? (blink ? "#fff" : "#3949ab") : g.color;
      const gx = mix(g.ox, g.x) * S + S / 2;
      const gy = mix(g.oy, g.y) * S + S / 2;
      ctx.beginPath();
      ctx.arc(gx, gy - 2, S / 2 - 2, Math.PI, 0);
      ctx.lineTo(gx + S / 2 - 2, gy + S / 2 - 2);
      ctx.lineTo(gx - S / 2 + 2, gy + S / 2 - 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillRect(gx - 5, gy - 5, 4, 4);
      ctx.fillRect(gx + 1, gy - 5, 4, 4);
    }
    void text;
  }
}
export default function MazeEaterGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Maze()} help={tr("방향키·WASD나 스와이프로 미로를 돌며 먹이를 모두 먹으세요. 유령에 닿으면 목숨이 줄고, 큰 먹이를 먹으면 잠시 유령을 잡을 수 있어요!")} />;
}
