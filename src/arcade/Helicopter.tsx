"use client";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { rand, text } from "./util";

export class Heli implements ArcadeGame {
  width = 640;
  height = 320;
  score = 0;
  over = false;
  y = 160;
  vy = 0;
  cols: { top: number; bot: number }[] = [];
  blocks: { x: number; y: number; h: number }[] = [];
  off = 0;
  t = 0;
  colW = 10;
  constructor() {
    for (let i = 0; i <= this.width / this.colW + 2; i++) this.cols.push({ top: 50, bot: 270 });
  }
  update(dt: number, inp: Input) {
    this.t += dt;
    const speed = 200 + Math.min(220, this.t * 6);
    this.score += (speed * dt) / 10;
    const up = inp.action || inp.up || inp.pointer?.down;
    this.vy += (up ? -900 : 700) * dt;
    this.vy = Math.max(-260, Math.min(320, this.vy));
    this.y += this.vy * dt;
    this.off += speed * dt;
    while (this.off >= this.colW) {
      this.off -= this.colW;
      this.cols.shift();
      const last = this.cols[this.cols.length - 1];
      const gap = Math.max(120, 220 - this.t * 2.5);
      const mid = Math.max(gap / 2 + 10, Math.min(this.height - gap / 2 - 10, (last.top + last.bot) / 2 + rand(-7, 7)));
      this.cols.push({ top: mid - gap / 2, bot: mid + gap / 2 });
      if (Math.random() < 0.015 && this.t > 3) this.blocks.push({ x: this.width + 20, y: mid + rand(-gap / 3, gap / 3) - 25, h: 50 });
    }
    for (const b of this.blocks) b.x -= speed * dt;
    this.blocks = this.blocks.filter((b) => b.x > -30);
    const ci = Math.floor((100 + this.off) / this.colW);
    const c = this.cols[ci];
    if (c && (this.y - 10 < c.top || this.y + 10 > c.bot)) this.over = true;
    for (const b of this.blocks) if (100 + 18 > b.x && 100 - 18 < b.x + 20 && this.y + 10 > b.y && this.y - 10 < b.y + b.h) this.over = true;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#1a1f3d";
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.fillStyle = "#4caf50";
    this.cols.forEach((c, i) => {
      const x = i * this.colW - this.off;
      ctx.fillRect(x, 0, this.colW + 1, c.top);
      ctx.fillRect(x, c.bot, this.colW + 1, this.height - c.bot);
    });
    ctx.fillStyle = "#81c784";
    for (const b of this.blocks) ctx.fillRect(b.x, b.y, 20, b.h);
    text(ctx, "🚁", 100, this.y, 30, "#fff", "center");
  }
}
export default function HelicopterGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} unit="m" create={() => new Heli()} help="스페이스바·마우스·화면을 누르고 있으면 올라가고, 떼면 내려가요. 동굴 벽과 기둥에 닿지 않게 멀리 날아가세요!" />;
}
