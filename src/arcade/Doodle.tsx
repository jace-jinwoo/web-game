"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, clear, rand, roundRect, text } from "./util";

type Pl = { x: number; y: number; w: number; move: number; broken: boolean; spring: boolean };
export class Doodle implements ArcadeGame {
  width = 360;
  height = 560;
  score = 0;
  over = false;
  x = 180;
  y = 450;
  vx = 0;
  vy = -600;
  cam = 0;
  plats: Pl[] = [];
  constructor() {
    this.plats.push({ x: 140, y: 500, w: 80, move: 0, broken: false, spring: false });
    for (let y = 430; y > -400; y -= rand(55, 85)) this.add(y);
  }
  add(y: number) {
    const h = -y;
    const move = h > 1500 && Math.random() < 0.3 ? rand(40, 90) * (Math.random() < 0.5 ? -1 : 1) : 0;
    this.plats.push({ x: rand(10, this.width - 80), y, w: 70, move, broken: false, spring: Math.random() < 0.06 });
    // 부서지는 갈색 발판은 '덤'으로만 넣어서, 밟을 수 있는 발판이 끊기는 일이 없게 해요
    if (h > 800 && Math.random() < 0.25) this.plats.push({ x: rand(10, this.width - 80), y: y - 28, w: 70, move: 0, broken: true, spring: false });
  }
  update(dt: number, inp: Input) {
    let target = 0;
    if (inp.left) target = -280;
    if (inp.right) target = 280;
    if (inp.pointer?.down) target = clamp((inp.pointer.x - this.x) * 4, -320, 320);
    this.vx += (target - this.vx) * Math.min(1, dt * 10);
    this.x += this.vx * dt;
    if (this.x < -15) this.x = this.width + 15;
    if (this.x > this.width + 15) this.x = -15;
    this.vy += 1300 * dt;
    const prevY = this.y;
    this.y += this.vy * dt;
    for (const p of this.plats) {
      if (p.move) {
        p.x += p.move * dt;
        if (p.x < 0 || p.x + p.w > this.width) p.move *= -1;
      }
      if (this.vy > 0 && prevY + 16 <= p.y && this.y + 16 >= p.y && this.x > p.x - 10 && this.x < p.x + p.w + 10) {
        if (p.broken) {
          p.y = 99999;
          sfx("hit");
          continue;
        }
        this.vy = p.spring ? -1050 : -640;
        sfx(p.spring ? "power" : "jump");
      }
    }
    if (this.y < this.cam + 220) this.cam = this.y - 220;
    this.score = Math.max(this.score, Math.floor((450 - this.y) / 10));
    const top = Math.min(...this.plats.map((p) => p.y));
    for (let y = top - rand(55, 90); y > this.cam - 200; y -= rand(55, 90)) this.add(y);
    this.plats = this.plats.filter((p) => p.y < this.cam + this.height + 40);
    if (this.y > this.cam + this.height + 40) this.over = true;
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#fdf6e3", "#f1e7c9");
    ctx.save();
    ctx.translate(0, -this.cam);
    for (const p of this.plats) {
      roundRect(ctx, p.x, p.y, p.w, 12, 6, p.broken ? "#a1887f" : p.move ? "#4fc3f7" : "#66bb6a");
      if (p.spring) roundRect(ctx, p.x + p.w / 2 - 8, p.y - 8, 16, 8, 3, "#9e9e9e");
    }
    text(ctx, "🐸", this.x, this.y, 32, "#000", "center");
    ctx.restore();
  }
}
export default function DoodleGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} unit="m" create={() => new Doodle()} help={tr("← → 키나 화면을 누른 채 좌우로 움직여 발판을 밟고 위로 올라가세요. 갈색 발판은 부서지고, 회색 스프링은 높이 튀어 올라요!")} />;
}
