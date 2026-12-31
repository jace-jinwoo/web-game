"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clear, rand, roundRect } from "./util";

export class Flappy implements ArcadeGame {
  width = 360;
  height = 560;
  score = 0;
  over = false;
  y = 260;
  vy = 0;
  pipes: { x: number; gap: number; passed: boolean }[] = [];
  next = 0.6;
  t = 0;
  update(dt: number, inp: Input) {
    this.t += dt;
    if (inp.tapped || inp.pressed.has(" ") || inp.pressed.has("ArrowUp") || inp.pressed.has("w") || inp.pressed.has("Enter")) {
      this.vy = -330;
      sfx("swing");
    }
    this.vy += 980 * dt;
    this.y += this.vy * dt;
    const speed = 150 + Math.min(80, this.score * 2);
    this.next -= dt;
    if (this.next <= 0) {
      this.next = 1.45;
      this.pipes.push({ x: this.width + 30, gap: rand(150, this.height - 190), passed: false });
    }
    const gapH = Math.max(130, 170 - this.score * 1.2);
    for (const p of this.pipes) {
      p.x -= speed * dt;
      if (!p.passed && p.x + 30 < 90) {
        p.passed = true;
        this.score += 1;
        sfx("coin");
      }
      const inX = 90 + 14 > p.x - 30 && 90 - 14 < p.x + 30;
      if (inX && (this.y - 12 < p.gap - gapH / 2 || this.y + 12 > p.gap + gapH / 2)) this.over = true;
    }
    this.pipes = this.pipes.filter((p) => p.x > -60);
    if (this.y > this.height - 40 || this.y < -40) this.over = true;
    if (this.over) sfx("hurt");
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#4fc3f7", "#b3e5fc");
    const gapH = Math.max(130, 170 - this.score * 1.2);
    for (const p of this.pipes) {
      roundRect(ctx, p.x - 30, -10, 60, p.gap - gapH / 2 + 10, 8, "#43a047");
      roundRect(ctx, p.x - 30, p.gap + gapH / 2, 60, this.height, 8, "#43a047");
    }
    ctx.fillStyle = "#8d6e63";
    ctx.fillRect(0, this.height - 30, this.width, 30);
    ctx.save();
    ctx.translate(90, this.y);
    ctx.rotate(Math.max(-0.5, Math.min(1, this.vy / 500)));
    ctx.fillStyle = "#ffd54f";
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(6, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.fillRect(7, -5, 2, 2);
    ctx.fillStyle = "#ff7043";
    ctx.fillRect(12, 0, 8, 4);
    ctx.restore();
  }
}
export default function FlappyGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} unit={tr("점")} create={() => new Flappy()} help={tr("스페이스바나 화면을 눌러 날갯짓! 기둥 사이 틈으로 빠져나가면 1점이에요.")} />;
}
