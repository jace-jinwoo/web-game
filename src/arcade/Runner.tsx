"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clear, rand, roundRect, text } from "./util";

type Ob = { x: number; w: number; h: number; fly: boolean };
export class Runner implements ArcadeGame {
  width = 640;
  height = 240;
  score = 0;
  over = false;
  y = 0;
  vy = 0;
  duck = false;
  obs: Ob[] = [];
  next = 1;
  speed = 300;
  ground = 200;
  t = 0;
  update(dt: number, inp: Input) {
    this.t += dt;
    this.speed = 300 + Math.min(400, this.t * 9);
    this.score += (this.speed * dt) / 10;
    const onGround = this.y >= 0;
    const jump = inp.pressed.has(" ") || inp.pressed.has("ArrowUp") || inp.pressed.has("w") || inp.pressed.has("W") || (inp.tapped && (inp.pointer?.y ?? 0) < this.height * 0.7) || inp.swipe === "up";
    if (jump && onGround) {
      this.vy = -620;
      sfx("jump");
    }
    this.duck = inp.down || inp.swipe === "down" || (inp.pointer?.down === true && (inp.pointer?.y ?? 0) >= this.height * 0.7);
    this.vy += (this.duck && !onGround ? 3200 : 1900) * dt;
    this.y = Math.min(0, this.y + this.vy * dt);
    if (this.y === 0) this.vy = Math.max(0, this.vy);
    this.next -= dt;
    if (this.next <= 0) {
      // 최고 속도에서도 한 번 뛰고(약 0.65초) 착지해 다시 뛸 수 있는 간격은 꼭 지켜요
      this.next = Math.max(0.85, rand(0.75, 1.5) * (380 / this.speed) * 1.4);
      const fly = this.t > 12 && Math.random() < 0.28;
      this.obs.push(fly ? { x: this.width + 20, w: 34, h: 22, fly } : { x: this.width + 20, w: rand(18, 40), h: rand(30, 52), fly });
    }
    const ph = this.duck && this.y === 0 ? 26 : 46;
    const px = 70;
    const py = this.ground + this.y - ph;
    for (const o of this.obs) {
      o.x -= this.speed * dt;
      const oy = o.fly ? this.ground - 62 : this.ground - o.h;
      if (px + 30 > o.x + 4 && px + 4 < o.x + o.w - 4 && py + ph > oy + 4 && py < oy + o.h - 2) this.over = true;
    }
    if (this.over) sfx("hurt");
    this.obs = this.obs.filter((o) => o.x > -60);
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#fff8e1", "#ffe0b2");
    ctx.fillStyle = "#8d6e63";
    ctx.fillRect(0, this.ground, this.width, 2);
    for (let i = 0; i < 12; i++) ctx.fillRect(((i * 97 - this.t * this.speed) % this.width + this.width) % this.width, this.ground + 10, 12, 2);
    const ph = this.duck && this.y === 0 ? 26 : 46;
    roundRect(ctx, 70, this.ground + this.y - ph, 34, ph, 6, "#546e7a");
    ctx.fillStyle = "#fff";
    ctx.fillRect(92, this.ground + this.y - ph + 6, 6, 6);
    for (const o of this.obs) {
      if (o.fly) text(ctx, "🦅", o.x + o.w / 2, this.ground - 51, 26, "#000", "center");
      else roundRect(ctx, o.x, this.ground - o.h, o.w, o.h, 6, "#2e7d32");
    }
  }
}
export default function RunnerGame({ slug, name }: { slug: string; name: string }) {
  return (
    <CanvasGame slug={slug} name={name} unit="m" create={() => new Runner()} help={tr("스페이스·↑ 또는 화면 위쪽을 눌러 점프, ↓ 또는 화면 아래쪽을 누르고 있으면 몸을 숙여요. 선인장과 독수리를 피해 멀리 달려요!")} />
  );
}
