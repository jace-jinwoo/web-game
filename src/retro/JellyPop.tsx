"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clear, roundRect, text } from "../arcade/util";
import { padWith } from "./util";

export const JW = 6;
export const JH = 13; // 맨 위 한 줄은 숨은 줄
const C = 40;
const COLORS = ["#ff5252", "#42a5f5", "#66bb6a", "#ffca28", "#ab47bc"];
const ROT = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** 젤리 팡팡: 두 개씩 떨어지는 젤리를 같은 색 4개 이상 붙이면 터지고, 이어 터지면 연쇄 점수 */
export class Jelly implements ArcadeGame {
  width = JW * C + 90;
  height = (JH - 1) * C;
  score = 0;
  over = false;
  g: number[][] = Array.from({ length: JH }, () => Array(JW).fill(-1));
  cur = { x: 2, y: 1, r: 0, a: 0, b: 0 };
  next = this.pair();
  fall = 0;
  chain = 0;
  popped = 0;
  phase: "drop" | "settle" | "pop" = "drop";
  wait = 0;
  marked: [number, number][] = [];
  rep = 0;
  label = { s: "", t: 0 };
  constructor() {
    this.spawn();
  }
  level() {
    return 1 + Math.floor(this.popped / 30);
  }
  hud() {
    return tr("{0}단계 · 터뜨린 젤리 {1}", this.level(), this.popped);
  }
  pair() {
    const n = this.popped > 60 ? 5 : 4;
    return [Math.floor(Math.random() * n), Math.floor(Math.random() * n)];
  }
  free(x: number, y: number) {
    return x >= 0 && x < JW && y < JH && (y < 0 || this.g[y][x] < 0);
  }
  can(x: number, y: number, r: number) {
    return this.free(x, y) && this.free(x + ROT[r][0], y + ROT[r][1]);
  }
  spawn() {
    this.cur = { x: 2, y: 1, r: 0, a: this.next[0], b: this.next[1] };
    this.next = this.pair();
    this.phase = "drop";
    this.chain = 0;
    this.fall = 0;
    if (!this.can(2, 1, 0)) this.over = true;
  }
  turn() {
    const c = this.cur;
    const r = (c.r + 1) % 4;
    // 벽이나 젤리에 막히면 옆으로 한 칸 밀거나, 위로 한 칸 올리거나, 반 바퀴 돌려요
    if (this.can(c.x, c.y, r)) c.r = r;
    else if (this.can(c.x - ROT[r][0], c.y, r)) [c.x, c.r] = [c.x - ROT[r][0], r];
    else if (ROT[r][1] > 0 && this.can(c.x, c.y - 1, r)) [c.y, c.r] = [c.y - 1, r];
    else if (this.can(c.x, c.y, (r + 1) % 4)) c.r = (r + 1) % 4;
    else return;
    sfx("swing");
  }
  lock() {
    const c = this.cur;
    const put = (x: number, y: number, v: number) => {
      if (y >= 0) this.g[y][x] = v;
    };
    put(c.x, c.y, c.a);
    put(c.x + ROT[c.r][0], c.y + ROT[c.r][1], c.b);
    sfx("place");
    this.phase = "settle";
    this.wait = 0.04;
  }
  /** 떠 있는 젤리를 한 칸씩 내려요. 움직인 것이 있으면 true */
  gravity() {
    let moved = false;
    for (let y = JH - 2; y >= 0; y--) for (let x = 0; x < JW; x++) if (this.g[y][x] >= 0 && this.g[y + 1][x] < 0) {
      this.g[y + 1][x] = this.g[y][x];
      this.g[y][x] = -1;
      moved = true;
    }
    return moved;
  }
  groups() {
    const seen = new Set<number>();
    const out: [number, number][][] = [];
    for (let y = 1; y < JH; y++) for (let x = 0; x < JW; x++) {
      if (this.g[y][x] < 0 || seen.has(y * JW + x)) continue;
      const q: [number, number][] = [[x, y]];
      seen.add(y * JW + x);
      for (let h = 0; h < q.length; h++) for (const [dx, dy] of ROT) {
        const a = q[h][0] + dx;
        const b = q[h][1] + dy;
        if (a < 0 || b < 1 || a >= JW || b >= JH || seen.has(b * JW + a) || this.g[b][a] !== this.g[y][x]) continue;
        seen.add(b * JW + a);
        q.push([a, b]);
      }
      if (q.length >= 4) out.push(q);
    }
    return out;
  }
  update(dt: number, inp: Input) {
    this.label.t = Math.max(0, this.label.t - dt);
    if (this.phase !== "drop") {
      this.wait -= dt;
      if (this.wait > 0) return;
      if (this.phase === "pop") {
        for (const [x, y] of this.marked) this.g[y][x] = -1;
        this.marked = [];
        this.phase = "settle";
      }
      if (this.gravity()) {
        this.wait = 0.035;
        return;
      }
      const gs = this.groups();
      if (!gs.length) return this.spawn();
      this.chain++;
      this.marked = gs.flat();
      const n = this.marked.length;
      this.popped += n;
      this.score += n * 10 * (this.chain === 1 ? 1 : 2 ** this.chain) * gs.length;
      if (this.chain > 1) this.label = { s: tr("{0}연쇄!", this.chain), t: 1 };
      sfx(this.chain > 1 ? "power" : "pop");
      this.phase = "pop";
      this.wait = 0.38;
      return;
    }
    const c = this.cur;
    if (inp.pressed.has("ArrowUp") || inp.pressed.has("w") || inp.pressed.has("x") || inp.swipe === "up" || (inp.tapped && !inp.swipe)) this.turn();
    const d = (inp.pressed.has("ArrowLeft") || inp.pressed.has("a") || inp.swipe === "left" ? -1 : 0) + (inp.pressed.has("ArrowRight") || inp.pressed.has("d") || inp.swipe === "right" ? 1 : 0);
    const hold = (inp.left ? -1 : 0) + (inp.right ? 1 : 0);
    this.rep = d ? 0.2 : this.rep - dt;
    const go = d || (hold && this.rep <= 0 ? hold : 0);
    if (!d && go) this.rep = 0.06;
    if (go && this.can(c.x + go, c.y, c.r)) {
      c.x += go;
      sfx("move");
    }
    if (inp.pressed.has(" ") || inp.swipe === "down") {
      while (this.can(c.x, c.y + 1, c.r)) c.y++;
      sfx("drop");
      return this.lock();
    }
    this.fall += dt * (inp.down ? 18 : 1.3 + this.level() * 0.45);
    while (this.fall >= 1) {
      this.fall -= 1;
      if (this.can(c.x, c.y + 1, c.r)) c.y++;
      else return this.lock();
    }
  }
  jelly(ctx: CanvasRenderingContext2D, x: number, y: number, v: number, s = 1) {
    const r = (C / 2 - 2) * s;
    ctx.fillStyle = COLORS[v];
    ctx.beginPath();
    ctx.ellipse(x, y + 1, r, r * 0.93, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    for (const k of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x + k * r * 0.36, y - r * 0.1, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#222";
    for (const k of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x + k * r * 0.33, y - r * 0.05, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#311b92", "#880e4f");
    roundRect(ctx, 0, 0, JW * C, this.height, 0, "rgba(0,0,0,.4)");
    text(ctx, "✕", 2 * C + C / 2, C / 2, 22, "rgba(255,82,82,.6)", "center");
    const mk = new Set(this.marked.map(([x, y]) => y * JW + x));
    for (let y = 1; y < JH; y++) for (let x = 0; x < JW; x++) {
      const v = this.g[y][x];
      if (v < 0) continue;
      const cx = x * C + C / 2;
      const cy = (y - 1) * C + C / 2;
      // 이웃한 같은 색끼리 말랑하게 이어져 보이게
      ctx.fillStyle = COLORS[v];
      if (x + 1 < JW && this.g[y][x + 1] === v) ctx.fillRect(cx, cy - 9, C, 18);
      if (y + 1 < JH && this.g[y + 1][x] === v) ctx.fillRect(cx - 9, cy, 18, C);
    }
    for (let y = 1; y < JH; y++) for (let x = 0; x < JW; x++) if (this.g[y][x] >= 0) this.jelly(ctx, x * C + C / 2, (y - 1) * C + C / 2, this.g[y][x], mk.has(y * JW + x) ? 0.6 + Math.sin(this.wait * 40) * 0.3 : 1);
    if (this.phase === "drop" && !this.over) {
      const c = this.cur;
      let gy = c.y;
      while (this.can(c.x, gy + 1, c.r)) gy++;
      ctx.globalAlpha = 0.25;
      this.jelly(ctx, c.x * C + C / 2, (gy - 1) * C + C / 2, c.a);
      this.jelly(ctx, (c.x + ROT[c.r][0]) * C + C / 2, (gy + ROT[c.r][1] - 1) * C + C / 2, c.b);
      ctx.globalAlpha = 1;
      this.jelly(ctx, c.x * C + C / 2, (c.y - 1) * C + C / 2, c.a);
      this.jelly(ctx, (c.x + ROT[c.r][0]) * C + C / 2, (c.y + ROT[c.r][1] - 1) * C + C / 2, c.b);
    }
    text(ctx, tr("다음"), JW * C + 45, 24, 15, "#fff", "center");
    this.jelly(ctx, JW * C + 45, 60, this.next[1]);
    this.jelly(ctx, JW * C + 45, 100, this.next[0]);
    if (this.label.t > 0) text(ctx, this.label.s, (JW * C) / 2, 200, 40, "#fff59d", "center");
  }
}
export default function JellyPop({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Jelly()} pad={padWith("⤓", tr("바닥까지 내리기"))} help={tr("←→ 이동, ↑ 회전, ↓ 빨리, 스페이스로 바닥까지! 같은 색 젤리 4개 이상이 붙으면 터지고, 떨어진 젤리가 또 터지면 연쇄로 점수가 확 올라요.")} />;
}
