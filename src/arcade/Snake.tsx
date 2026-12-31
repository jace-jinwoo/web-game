"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clear, randInt, roundRect } from "./util";

const N = 20;
const C = 20;
type P = { x: number; y: number };
const DIRS: Record<string, P> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

export class Snake implements ArcadeGame {
  width = N * C;
  height = N * C;
  score = 0;
  over = false;
  body: P[] = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
  dir: P = { x: 1, y: 0 };
  queue: P[] = [];
  food: P = { x: 14, y: 10 };
  t = 0;
  step = 0.13;
  eaten = 0;
  hud() {
    return tr("길이 {0}", this.body.length);
  }
  turn(d: P) {
    const last = this.queue[this.queue.length - 1] ?? this.dir;
    if (d.x === -last.x && d.y === -last.y) return;
    if (d.x === last.x && d.y === last.y) return;
    if (this.queue.length < 3) this.queue.push(d);
  }
  placeFood() {
    const used = new Set(this.body.map((b) => b.y * N + b.x));
    const free = Array.from({ length: N * N }, (_, i) => i).filter((i) => !used.has(i));
    if (!free.length) {
      // 판을 가득 채우면 완주!
      this.score += 1000;
      this.over = true;
      return;
    }
    const f = free[randInt(0, free.length - 1)];
    this.food = { x: f % N, y: Math.floor(f / N) };
  }
  update(dt: number, inp: Input) {
    for (const k of inp.pressed) {
      if (k === "ArrowUp" || k === "w" || k === "W") this.turn(DIRS.up);
      if (k === "ArrowDown" || k === "s" || k === "S") this.turn(DIRS.down);
      if (k === "ArrowLeft" || k === "a" || k === "A") this.turn(DIRS.left);
      if (k === "ArrowRight" || k === "d" || k === "D") this.turn(DIRS.right);
    }
    if (inp.swipe) this.turn(DIRS[inp.swipe]);
    else if (inp.tapped && inp.pointer) {
      // 터치: 머리 기준으로 누른 쪽으로 방향 전환
      const h = this.body[0];
      const dx = inp.pointer.x - (h.x + 0.5) * C;
      const dy = inp.pointer.y - (h.y + 0.5) * C;
      if (this.dir.x !== 0) this.turn(dy < 0 ? DIRS.up : DIRS.down);
      else this.turn(dx < 0 ? DIRS.left : DIRS.right);
    }
    this.t += dt;
    while (this.t >= this.step && !this.over) {
      this.t -= this.step;
      if (this.queue.length) this.dir = this.queue.shift()!;
      const h = this.body[0];
      const nh = { x: h.x + this.dir.x, y: h.y + this.dir.y };
      const willEat = nh.x === this.food.x && nh.y === this.food.y;
      const bodyToCheck = willEat ? this.body : this.body.slice(0, -1);
      if (nh.x < 0 || nh.y < 0 || nh.x >= N || nh.y >= N || bodyToCheck.some((b) => b.x === nh.x && b.y === nh.y)) {
        sfx("hurt");
        this.over = true;
        return;
      }
      this.body.unshift(nh);
      if (willEat) {
        sfx("eat");
        this.eaten++;
        this.score += 10 + Math.floor(this.eaten / 5) * 5;
        this.step = Math.max(0.06, 0.13 - this.eaten * 0.002);
        this.placeFood();
      } else this.body.pop();
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#0f2a1d", "#123524");
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let i = 0; i < N; i++) for (let j = (i % 2); j < N; j += 2) ctx.fillRect(i * C, j * C, C, C);
    roundRect(ctx, this.food.x * C + 3, this.food.y * C + 3, C - 6, C - 6, 6, "#ff6b6b");
    this.body.forEach((b, i) => roundRect(ctx, b.x * C + 1, b.y * C + 1, C - 2, C - 2, 5, i === 0 ? "#b8f2a0" : `hsl(${120 + (i % 8) * 3},60%,${55 - Math.min(20, i)}%)`));
  }
}

export default function SnakeGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Snake()} help={tr("방향키·WASD 또는 화면을 밀어(스와이프) 뱀을 움직여요. 먹이를 먹으면 길어지고, 벽이나 몸에 부딪히면 끝!")} />;
}
