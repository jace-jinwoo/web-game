"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clear, dist, emoji, rand, text } from "../arcade/util";

/** 공 띄우기: 떨어지는 공을 눌러 튕겨 올려요. 바닥에 닿으면 끝. */
export class KeepUp implements ArcadeGame {
  width = 360;
  height = 560;
  score = 0;
  over = false;
  balls = [{ x: 180, y: 200, vx: 0, vy: -100 }];
  pops: { x: number; y: number; t: number }[] = [];
  update(dt: number, inp: Input) {
    const g = 520 + Math.min(500, this.score * 12);
    if (this.score >= 15 && this.balls.length === 1) this.balls.push({ x: 60, y: 80, vx: 60, vy: 0 });
    if (this.score >= 40 && this.balls.length === 2) this.balls.push({ x: 300, y: 80, vx: -60, vy: 0 });
    // 키보드: 스페이스는 가장 낮은 공을 쳐요
    let tap = inp.tapped && inp.pointer ? { x: inp.pointer.x, y: inp.pointer.y } : null;
    if (!tap && (inp.pressed.has(" ") || inp.pressed.has("ArrowUp"))) {
      const low = this.balls.reduce((a, b) => (b.y > a.y ? b : a));
      if (low.y > this.height * 0.45) tap = { x: low.x, y: low.y };
    }
    for (const b of this.balls) {
      b.vy += g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < 24 || b.x > this.width - 24) {
        b.vx *= -1;
        b.x = Math.max(24, Math.min(this.width - 24, b.x));
      }
      if (b.y < 24 && b.vy < 0) b.vy *= -0.5;
      if (tap && dist(tap.x, tap.y, b.x, b.y) < 52 && b.vy > -200) {
        b.vy = -rand(480, 560) - Math.min(200, this.score * 4);
        b.vx = (b.x - tap.x) * 6 + rand(-50, 50);
        this.score++;
        sfx("pop");
        this.pops.push({ x: b.x, y: b.y, t: 0.4 });
        tap = null;
      }
      if (b.y > this.height - 30) this.over = true;
    }
    for (const p of this.pops) p.t -= dt;
    this.pops = this.pops.filter((p) => p.t > 0);
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#81d4fa", "#e1f5fe");
    ctx.fillStyle = "#66bb6a";
    ctx.fillRect(0, this.height - 30, this.width, 30);
    for (const p of this.pops) text(ctx, "+1", p.x, p.y - (0.4 - p.t) * 80, 18, `rgba(255,87,34,${p.t / 0.4})`, "center");
    for (const b of this.balls) emoji(ctx, "⚽", b.x, b.y, 44);
    text(ctx, String(this.score), this.width / 2, 50, 36, "#0d47a1", "center");
  }
}
export default function KeepUpGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} unit={tr("번")} create={() => new KeepUp()} help={tr("떨어지는 공을 눌러 위로 튕기세요. 공의 옆을 치면 반대쪽으로 날아가요. 바닥에 닿으면 끝! (PC: 스페이스)")} />;
}
