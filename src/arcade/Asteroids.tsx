"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { dist, drawStars, makeStars, rand } from "./util";

type Rock = { x: number; y: number; vx: number; vy: number; r: number };
export class Hunt implements ArcadeGame {
  width = 480;
  height = 480;
  score = 0;
  over = false;
  a = -Math.PI / 2;
  rocks: Rock[] = [];
  shots: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
  cool = 0;
  t = 0;
  next = 0;
  hp = 3;
  hurt = 0;
  stars = makeStars(70, 480, 480);
  hud() {
    return tr("보호막 {0}", "🟦".repeat(Math.max(0, this.hp)));
  }
  spawn() {
    const side = Math.random() * Math.PI * 2;
    const x = 240 + Math.cos(side) * 300;
    const y = 240 + Math.sin(side) * 300;
    const to = Math.atan2(240 - y, 240 - x) + rand(-0.4, 0.4);
    const sp = rand(40, 70) + Math.min(80, this.t * 1.5);
    this.rocks.push({ x, y, vx: Math.cos(to) * sp, vy: Math.sin(to) * sp, r: rand(22, 34) });
  }
  update(dt: number, inp: Input) {
    this.t += dt;
    this.hurt -= dt;
    if (inp.left) this.a -= 3.6 * dt;
    if (inp.right) this.a += 3.6 * dt;
    if (inp.pointer) {
      const want = Math.atan2(inp.pointer.y - 240, inp.pointer.x - 240);
      let d = want - this.a;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.a += Math.max(-7 * dt, Math.min(7 * dt, d));
    }
    this.cool -= dt;
    if ((inp.action || inp.pointer?.down || inp.up) && this.cool <= 0) {
      this.cool = 0.18;
      sfx("shoot");
      this.shots.push({ x: 240 + Math.cos(this.a) * 18, y: 240 + Math.sin(this.a) * 18, vx: Math.cos(this.a) * 520, vy: Math.sin(this.a) * 520, life: 0.9 });
    }
    this.next -= dt;
    if (this.next <= 0) {
      this.next = Math.max(0.45, 1.6 - this.t / 40);
      this.spawn();
    }
    for (const s of this.shots) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
    }
    const born: Rock[] = [];
    for (const r of this.rocks) {
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      for (const s of this.shots)
        if (s.life > 0 && dist(s.x, s.y, r.x, r.y) < r.r) {
          s.life = 0;
          r.r = -r.r;
          sfx("hit");
          this.score += r.r < -24 ? 20 : 40;
          if (-r.r > 18) for (let i = 0; i < 2; i++) born.push({ x: r.x, y: r.y, vx: r.vx + rand(-60, 60), vy: r.vy + rand(-60, 60), r: -r.r * 0.55 });
          break;
        }
      if (r.r > 0 && dist(r.x, r.y, 240, 240) < r.r + 14) {
        r.r = -1;
        if (this.hurt <= 0) {
          this.hp--;
          sfx("boom");
          this.hurt = 1;
        }
      }
    }
    this.rocks = this.rocks.filter((r) => r.r > 0 && dist(r.x, r.y, 240, 240) < 420).concat(born);
    this.shots = this.shots.filter((s) => s.life > 0);
    if (this.hp <= 0) this.over = true;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#050714";
    ctx.fillRect(0, 0, this.width, this.height);
    drawStars(ctx, this.stars, 1 / 120, this.height);
    ctx.strokeStyle = "#cfd8dc";
    ctx.lineWidth = 2;
    for (const r of this.rocks) {
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const rr = r.r * (0.82 + ((i * 53) % 7) / 30);
        ctx.lineTo(r.x + Math.cos(a) * rr, r.y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.fillStyle = "#ffeb3b";
    for (const s of this.shots) ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
    ctx.save();
    ctx.translate(240, 240);
    ctx.rotate(this.a);
    ctx.fillStyle = this.hurt > 0 && Math.floor(this.hurt * 10) % 2 ? "#ff8a80" : "#80deea";
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
export default function AsteroidsGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Hunt()} help={tr("← → 키로 회전하고 스페이스로 쏴요. 마우스·손가락을 대면 그쪽을 향해 자동으로 쏴요. 큰 운석은 쏘면 두 조각으로 갈라져요!")} />;
}
