"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { emoji, text } from "../arcade/util";
import { Banner, D4, PAD4, pressedDirs, type Dir4 } from "./util";

export const LW = 48;
export const LH = 60;
const P = 8;
const GOAL = 75;
type Foe = { x: number; y: number; vx: number; vy: number };

/** 땅따먹기: 선을 그어 땅을 가둬요. 적이 있는 쪽을 뺀 나머지가 내 땅이 돼요. */
export class Land implements ArcadeGame {
  width = LW * P;
  height = LH * P;
  score = 0;
  over = false;
  stage = 1;
  lives = 3;
  /** 0 빈 땅, 1 내 땅, 2 긋는 중인 선 */
  g = new Uint8Array(LW * LH);
  px = 0;
  py = 0;
  dir: Dir4 | null = null;
  t = 0;
  foes: Foe[] = [];
  pct = 0;
  hue = 200;
  hurt = 0;
  banner = new Banner(tr("1단계"), 1.2);
  constructor() {
    this.setup();
  }
  hud() {
    return tr("{0}단계 · 땅 {1}% / {2}% · {3}", this.stage, this.pct, GOAL, "❤️".repeat(Math.max(0, this.lives)));
  }
  setup() {
    this.g.fill(0);
    for (let x = 0; x < LW; x++) for (const y of [0, 1, LH - 2, LH - 1]) this.g[y * LW + x] = 1;
    for (let y = 0; y < LH; y++) for (const x of [0, 1, LW - 2, LW - 1]) this.g[y * LW + x] = 1;
    this.px = Math.floor(LW / 2);
    this.py = LH - 1;
    this.dir = null;
    this.foes = Array.from({ length: Math.min(4, this.stage) }, () => {
      const a = Math.random() * Math.PI * 2;
      const v = 13 + this.stage * 1.8;
      return { x: LW / 2, y: LH / 2 - 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v };
    });
    this.pct = 0;
    this.hue = (this.stage * 67 + 130) % 360;
    this.banner.show(tr("{0}단계", this.stage), 1.2);
  }
  /** 선이 완성되면: 적이 갈 수 있는 빈 땅만 남기고 모두 내 땅으로 */
  close() {
    const reach = new Uint8Array(LW * LH);
    const q: number[] = [];
    for (const f of this.foes) {
      const k = Math.floor(f.y) * LW + Math.floor(f.x);
      if (!this.g[k] && !reach[k]) {
        reach[k] = 1;
        q.push(k);
      }
    }
    for (let h = 0; h < q.length; h++) for (const d of [1, -1, LW, -LW]) {
      const n = q[h] + d;
      if (!this.g[n] && !reach[n]) {
        reach[n] = 1;
        q.push(n);
      }
    }
    let got = 0;
    for (let i = 0; i < this.g.length; i++) {
      if (this.g[i] === 2) {
        this.g[i] = 1;
        got++;
      } else if (!this.g[i] && !reach[i]) {
        this.g[i] = 1;
        got++;
      }
    }
    const inner = (LW - 4) * (LH - 4);
    let mine = 0;
    for (let y = 2; y < LH - 2; y++) for (let x = 2; x < LW - 2; x++) mine += this.g[y * LW + x] ? 1 : 0;
    this.pct = Math.floor((mine / inner) * 100);
    this.score += got + (got > inner * 0.2 ? got : 0);
    sfx(got > inner * 0.2 ? "power" : "coin");
    if (this.pct >= GOAL) {
      this.score += 500 * this.stage + (this.pct - GOAL) * 20;
      this.stage++;
      sfx("level");
      this.setup();
    }
  }
  die() {
    if (this.hurt > 0) return;
    this.lives--;
    this.hurt = 1.2;
    sfx("hurt");
    for (let i = 0; i < this.g.length; i++) if (this.g[i] === 2) this.g[i] = 0;
    this.px = Math.floor(LW / 2);
    this.py = LH - 1;
    this.dir = null;
    if (this.lives <= 0) this.over = true;
  }
  update(dt: number, inp: Input) {
    this.hurt = Math.max(0, this.hurt - dt);
    this.banner.tick();
    const ds = pressedDirs(inp);
    const want = ds[ds.length - 1] ?? inp.swipe;
    const back: Record<Dir4, Dir4> = { up: "down", down: "up", left: "right", right: "left" };
    const at = () => this.g[this.py * LW + this.px];
    if (want && !(at() === 2 && this.dir && back[this.dir] === want)) this.dir = want;
    this.t += dt * 26;
    while (this.t >= 1) {
      this.t -= 1;
      if (!this.dir) continue;
      const nx = this.px + D4[this.dir][0];
      const ny = this.py + D4[this.dir][1];
      if (nx < 0 || ny < 0 || nx >= LW || ny >= LH) {
        this.dir = null;
        continue;
      }
      const v = this.g[ny * LW + nx];
      const was = at();
      if (v === 2) {
        this.die(); // 내가 긋던 선을 밟으면 실패
        break;
      }
      this.px = nx;
      this.py = ny;
      if (v === 0) {
        this.g[ny * LW + nx] = 2;
        if (was !== 2) sfx("move");
      } else if (was === 2) {
        this.dir = null;
        const st = this.stage;
        this.close();
        if (this.stage !== st) return;
      }
    }
    for (const f of this.foes) {
      for (const ax of ["x", "y"] as const) {
        const v = ax === "x" ? f.vx : f.vy;
        const n = f[ax] + v * dt;
        const k = ax === "x" ? Math.floor(f.y) * LW + Math.floor(n) : Math.floor(n) * LW + Math.floor(f.x);
        if (this.g[k] === 1) {
          if (ax === "x") f.vx = -v;
          else f.vy = -v;
        } else {
          f[ax] = n;
          if (this.g[k] === 2) {
            this.die();
            if (this.over) return;
          }
        }
      }
      if (Math.random() < dt * 0.5) {
        const a = Math.atan2(f.vy, f.vx) + (Math.random() - 0.5) * 1.4;
        const s = Math.hypot(f.vx, f.vy);
        f.vx = Math.cos(a) * s;
        f.vy = Math.sin(a) * s;
      }
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#10132e";
    ctx.fillRect(0, 0, this.width, this.height);
    for (let y = 0; y < LH; y++)
      for (let x = 0; x < LW; x++) {
        const v = this.g[y * LW + x];
        if (!v) continue;
        // 차지한 땅에는 숨은 무늬가 드러나요
        const w = Math.sin(x / 5 + this.stage) + Math.cos(y / 6 - this.stage) + Math.sin((x + y) / 9);
        ctx.fillStyle = v === 2 ? "#fff176" : `hsl(${this.hue + w * 26} 65% ${46 + w * 7}%)`;
        ctx.fillRect(x * P, y * P, P, P);
      }
    for (const f of this.foes) emoji(ctx, "👾", f.x * P, f.y * P, 28);
    if (!this.hurt || Math.floor(this.hurt * 10) % 2) {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(this.px * P + P / 2, this.py * P + P / 2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff1744";
      ctx.beginPath();
      ctx.arc(this.px * P + P / 2, this.py * P + P / 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.banner.text) text(ctx, this.banner.text, this.width / 2, this.height / 2, 34, "#fff", "center");
  }
}
export default function LandGrab({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Land()} pad={PAD4} help={tr("방향키나 화면 밀기로 빈 땅에 선을 그어 내 땅까지 이으면, 적이 없는 쪽이 모두 내 땅! 긋는 중인 선에 적이 닿으면 목숨을 잃어요. 75%를 차지하면 다음 단계!")} />;
}
