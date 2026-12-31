"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clear, roundRect, text } from "../arcade/util";

/** 탑 쌓기: 좌우로 움직이는 층을 눌러 내려놓아요. 어긋난 부분은 잘려 나가요. */
export class Stack implements ArcadeGame {
  width = 360;
  height = 560;
  score = 0;
  over = false;
  blocks: { x: number; w: number }[] = [{ x: 80, w: 200 }];
  cur = { x: 0, w: 200, dir: 1 };
  bh = 26;
  cam = 0;
  falling: { x: number; w: number; y: number; vy: number }[] = [];
  perfect = 0;
  update(dt: number, inp: Input) {
    const speed = 150 + Math.min(260, this.score * 9);
    this.cur.x += this.cur.dir * speed * dt;
    if (this.cur.x < -this.cur.w * 0.3) this.cur.dir = 1;
    if (this.cur.x + this.cur.w > this.width + this.cur.w * 0.3) this.cur.dir = -1;
    for (const f of this.falling) {
      f.vy += 900 * dt;
      f.y += f.vy * dt;
    }
    this.falling = this.falling.filter((f) => f.y < this.height + 400);
    const target = Math.max(0, this.blocks.length * this.bh - this.height * 0.55);
    this.cam += (target - this.cam) * Math.min(1, dt * 6);
    if (inp.tapped || inp.pressed.has(" ") || inp.pressed.has("Enter") || inp.pressed.has("ArrowDown")) this.drop();
  }
  yOf(i: number) {
    return this.height - 40 - (i + 1) * this.bh + this.cam;
  }
  drop() {
    const top = this.blocks[this.blocks.length - 1];
    const l = Math.max(top.x, this.cur.x);
    const r = Math.min(top.x + top.w, this.cur.x + this.cur.w);
    const y = this.yOf(this.blocks.length);
    if (r - l <= 0) {
      this.falling.push({ x: this.cur.x, w: this.cur.w, y, vy: 0 });
      this.over = true;
      sfx("drop");
      return;
    }
    let nx = l;
    let nw = r - l;
    if (Math.abs(this.cur.x - top.x) < 5) {
      // 거의 딱 맞으면 '퍼펙트' — 폭을 그대로 유지하고 조금 넓혀 줘요
      nx = top.x;
      nw = Math.min(220, top.w + (this.perfect >= 2 ? 8 : 0));
      this.perfect++;
      sfx("coin");
      this.score += 1;
    } else {
      this.perfect = 0;
      sfx("place");
      if (this.cur.x < l) this.falling.push({ x: this.cur.x, w: l - this.cur.x, y, vy: 0 });
      if (this.cur.x + this.cur.w > r) this.falling.push({ x: r, w: this.cur.x + this.cur.w - r, y, vy: 0 });
    }
    this.blocks.push({ x: nx, w: nw });
    this.score += 1;
    this.cur = { x: this.cur.dir > 0 ? -nw * 0.3 : this.width, w: nw, dir: this.cur.dir > 0 ? 1 : -1 };
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#283593", "#ff8a65");
    const hue = (i: number) => `hsl(${(i * 12) % 360} 70% 60%)`;
    this.blocks.forEach((b, i) => {
      const y = this.yOf(i);
      if (y < this.height + 30) roundRect(ctx, b.x, y, b.w, this.bh - 2, 4, hue(i));
    });
    if (!this.over) roundRect(ctx, this.cur.x, this.yOf(this.blocks.length), this.cur.w, this.bh - 2, 4, hue(this.blocks.length));
    for (const f of this.falling) roundRect(ctx, f.x, f.y, f.w, this.bh - 2, 4, "rgba(255,255,255,.5)");
    text(ctx, tr("{0}층", this.blocks.length - 1), this.width / 2, 40, 28, "#fff", "center");
    if (this.perfect >= 1) text(ctx, this.perfect >= 2 ? tr("퍼펙트 ×{0}!", this.perfect) : tr("퍼펙트!"), this.width / 2, 72, 16, "#ffeb3b", "center");
  }
}
export default function StackGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} unit={tr("점")} create={() => new Stack()} help={tr("움직이는 층이 아래층과 겹칠 때 화면을 누르거나 스페이스바! 딱 맞추면 퍼펙트 보너스예요.")} />;
}
