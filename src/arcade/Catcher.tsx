"use client";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { clamp, clear, rand, text } from "./util";

const FRUITS = ["🍎", "🍊", "🍇", "🍓", "🍌", "🍑"];
type F = { x: number; y: number; v: number; e: string; bomb: boolean };
export class Catcher implements ArcadeGame {
  width = 360;
  height = 560;
  score = 0;
  over = false;
  x = 180;
  items: F[] = [];
  next = 0.5;
  lives = 3;
  t = 0;
  combo = 0;
  hud() {
    return `${"❤️".repeat(Math.max(0, this.lives))}${this.combo >= 5 ? ` · 콤보 ${this.combo}` : ""}`;
  }
  update(dt: number, inp: Input) {
    this.t += dt;
    if (inp.left) this.x -= 360 * dt;
    if (inp.right) this.x += 360 * dt;
    if (inp.pointer?.down) this.x += clamp(inp.pointer.x - this.x, -600 * dt, 600 * dt);
    this.x = clamp(this.x, 36, this.width - 36);
    this.next -= dt;
    const lv = 1 + this.t / 20;
    if (this.next <= 0) {
      this.next = Math.max(0.3, 0.9 / lv);
      const bomb = Math.random() < Math.min(0.3, 0.1 + this.t / 300);
      this.items.push({ x: rand(20, this.width - 20), y: -20, v: rand(140, 220) * Math.min(2, lv), e: bomb ? "💣" : FRUITS[Math.floor(Math.random() * FRUITS.length)], bomb });
    }
    const by = this.height - 50;
    for (const f of this.items) {
      f.y += f.v * dt;
      if (f.y > by - 16 && f.y < by + 14 && Math.abs(f.x - this.x) < 40) {
        f.y = 9999;
        if (f.bomb) {
          this.lives--;
          this.combo = 0;
        } else {
          this.combo++;
          this.score += 10 + Math.min(20, this.combo);
        }
      } else if (f.y > this.height + 10 && f.y < 9000) {
        if (!f.bomb) {
          this.lives--;
          this.combo = 0;
        }
        f.y = 9999;
      }
    }
    this.items = this.items.filter((f) => f.y < 9000);
    if (this.lives <= 0) this.over = true;
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#e3f2fd", "#c8e6c9");
    for (const f of this.items) text(ctx, f.e, f.x, f.y, 30, "#000", "center");
    text(ctx, "🧺", this.x, this.height - 44, 54, "#000", "center");
  }
}
export default function CatcherGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Catcher()} help="← → 키나 화면을 누른 채 움직여 과일을 바구니에 받으세요. 💣은 피하고, 과일을 3번 놓치거나 폭탄을 받으면 목숨이 줄어요." />;
}
