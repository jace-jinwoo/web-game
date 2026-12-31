"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, drawStars, makeStars, rand, text } from "./util";

type Al = { x: number; y: number; alive: boolean; kind: number };
const KINDS = ["👾", "👽", "🛸"];
export class Invaders implements ArcadeGame {
  width = 400;
  height = 560;
  score = 0;
  over = false;
  x = 200;
  lives = 3;
  wave = 0;
  aliens: Al[] = [];
  dir = 1;
  shots: { x: number; y: number }[] = [];
  bombs: { x: number; y: number }[] = [];
  cool = 0;
  hurt = 0;
  stars = makeStars(50, 400, 560);
  constructor() {
    this.nextWave();
  }
  hud() {
    return tr("웨이브 {0} · {1}", this.wave, "❤️".repeat(Math.max(0, this.lives)));
  }
  nextWave() {
    this.wave++;
    this.aliens = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) this.aliens.push({ x: 50 + c * 40, y: 70 + r * 36 + Math.min(80, this.wave * 8), alive: true, kind: r < 1 ? 2 : r < 3 ? 1 : 0 });
    this.dir = 1;
  }
  update(dt: number, inp: Input) {
    if (inp.left) this.x -= 260 * dt;
    if (inp.right) this.x += 260 * dt;
    if (inp.pointer?.down) this.x += clamp(inp.pointer.x - this.x, -380 * dt, 380 * dt);
    this.x = clamp(this.x, 20, this.width - 20);
    this.cool -= dt;
    this.hurt -= dt;
    if ((inp.action || inp.pointer?.down) && this.cool <= 0) {
      this.shots.push({ x: this.x, y: this.height - 60 });
      this.cool = 0.35;
      sfx("shoot");
    }
    const alive = this.aliens.filter((a) => a.alive);
    const speed = (25 + (40 - alive.length) * 2.2) * (1 + this.wave * 0.12);
    let edge = false;
    for (const a of alive) {
      a.x += this.dir * speed * dt;
      // 벽 쪽으로 가고 있을 때만 방향을 바꿔요 (한 번에 두 줄씩 내려오는 것을 막아요)
      if ((this.dir < 0 && a.x < 18) || (this.dir > 0 && a.x > this.width - 18)) edge = true;
    }
    if (edge) {
      this.dir *= -1;
      for (const a of alive) {
        a.y += 16;
        a.x += this.dir * 4;
      }
    }
    if (alive.length && Math.random() < dt * (0.8 + this.wave * 0.25)) {
      const a = alive[Math.floor(Math.random() * alive.length)];
      this.bombs.push({ x: a.x, y: a.y + 10 });
    }
    for (const s of this.shots) {
      s.y -= 480 * dt;
      for (const a of alive)
        if (a.alive && Math.abs(a.x - s.x) < 16 && Math.abs(a.y - s.y) < 14) {
          a.alive = false;
          sfx("hit");
          s.y = -99;
          this.score += [10, 20, 40][a.kind];
          break;
        }
    }
    const py = this.height - 50;
    for (const b of this.bombs) {
      b.y += (180 + this.wave * 10) * dt;
      if (this.hurt <= 0 && Math.abs(b.x - this.x) < 16 && Math.abs(b.y - py) < 14) {
        b.y = 9999;
        this.lives--;
        sfx("boom");
        this.hurt = 1.2;
      }
    }
    this.shots = this.shots.filter((s) => s.y > -20);
    this.bombs = this.bombs.filter((b) => b.y < this.height);
    if (alive.some((a) => a.alive && a.y > py - 30) || this.lives <= 0) this.over = true;
    if (!this.aliens.some((a) => a.alive)) {
      this.score += 100 * this.wave;
      sfx("level");
      this.nextWave();
    }
    void rand;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#060816";
    ctx.fillRect(0, 0, this.width, this.height);
    drawStars(ctx, this.stars, 1 / 60, this.height);
    for (const a of this.aliens) if (a.alive) text(ctx, KINDS[a.kind], a.x, a.y, 26, "#fff", "center");
    ctx.fillStyle = "#7cf";
    for (const s of this.shots) ctx.fillRect(s.x - 2, s.y - 8, 4, 12);
    ctx.fillStyle = "#ff6b6b";
    for (const b of this.bombs) ctx.fillRect(b.x - 2, b.y - 6, 4, 10);
    if (this.hurt <= 0 || Math.floor(this.hurt * 10) % 2 === 0) text(ctx, "🚀", this.x, this.height - 50, 32, "#fff", "center");
  }
}
export default function InvadersGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Invaders()} help={tr("← → 로 움직이고 스페이스로 쏴요. 화면을 누르고 있으면 그쪽으로 움직이며 자동 발사! 외계인이 내려오기 전에 모두 물리치세요.")} />;
}
