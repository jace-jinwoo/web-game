"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, dist, drawStars, makeStars, rand, text } from "./util";

type Rock = { x: number; y: number; r: number; vy: number; vx: number; rot: number };
export class Dodge implements ArcadeGame {
  width = 360;
  height = 560;
  score = 0;
  over = false;
  x = 180;
  rocks: Rock[] = [];
  stars = makeStars(60, 360, 560);
  gems: { x: number; y: number }[] = [];
  t = 0;
  spawn = 0;
  shield = 0;
  hud() {
    return this.shield > 0 ? tr("🛡️ 보호막 {0}초", this.shield.toFixed(1)) : tr("{0}초 버팀", Math.floor(this.t));
  }
  update(dt: number, inp: Input) {
    this.t += dt;
    this.score += dt * 10;
    const speed = 300;
    if (inp.left) this.x -= speed * dt;
    if (inp.right) this.x += speed * dt;
    if (inp.pointer?.down) this.x += clamp(inp.pointer.x - this.x, -speed * dt * 1.6, speed * dt * 1.6);
    this.x = clamp(this.x, 18, this.width - 18);
    this.shield = Math.max(0, this.shield - dt);
    const level = 1 + this.t / 15;
    this.spawn -= dt;
    if (this.spawn <= 0) {
      this.spawn = Math.max(0.18, 0.7 / level);
      const r = rand(10, 24 + Math.min(16, level * 2));
      this.rocks.push({ x: rand(r, this.width - r), y: -r, r, vy: rand(120, 190) * Math.min(2.4, 0.8 + level * 0.25), vx: rand(-30, 30), rot: rand(0, 6) });
      if (Math.random() < 0.06) this.gems.push({ x: rand(20, this.width - 20), y: -20 });
    }
    const py = this.height - 60;
    for (const r of this.rocks) {
      r.y += r.vy * dt;
      r.x += r.vx * dt;
      r.rot += dt;
      if (this.shield <= 0 && dist(r.x, r.y, this.x, py) < r.r + 12 && !this.over) {
        this.over = true;
        sfx("boom");
      }
    }
    for (const g of this.gems) {
      g.y += 160 * dt;
      if (dist(g.x, g.y, this.x, py) < 26) {
        g.y = 9999;
        sfx("power");
        this.score += 50;
        this.shield = 3;
      }
    }
    this.rocks = this.rocks.filter((r) => r.y < this.height + 40);
    this.gems = this.gems.filter((g) => g.y < this.height + 30);
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#070918";
    ctx.fillRect(0, 0, this.width, this.height);
    drawStars(ctx, this.stars, 1 / 60, this.height);
    for (const r of this.rocks) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.rot);
      ctx.fillStyle = "#8d6e63";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rr = r.r * (0.8 + ((i * 37) % 5) / 20);
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (const g of this.gems) text(ctx, "💎", g.x, g.y, 22, "#fff", "center");
    const py = this.height - 60;
    if (this.shield > 0) {
      ctx.strokeStyle = "rgba(120,200,255,0.8)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, py, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#7c9cff";
    ctx.beginPath();
    ctx.moveTo(this.x, py - 18);
    ctx.lineTo(this.x - 14, py + 14);
    ctx.lineTo(this.x + 14, py + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffb35c";
    ctx.fillRect(this.x - 4, py + 14, 8, 6 + Math.random() * 6);
  }
}
export default function DodgeGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} unit={tr("점")} create={() => new Dodge()} help={tr("← → 키나 화면을 누른 채 좌우로 움직여 떨어지는 운석을 피하세요. 💎을 먹으면 3초 보호막!")} />;
}
