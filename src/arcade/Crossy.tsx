"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { rand, roundRect, text } from "./util";

const COLS = 9;
const S = 44;
type Lane = { kind: "grass" | "road" | "river"; speed: number; items: { x: number; w: number }[] };
export class Crossy implements ArcadeGame {
  width = COLS * S;
  height = 13 * S;
  score = 0;
  over = false;
  lanes = new Map<number, Lane>();
  px = 4;
  py = 0;
  fx = 4; // 통나무 위 실제 위치 (칸 단위, 소수)
  cam = 0;
  idle = 0;
  constructor() {
    for (let r = -2; r < 16; r++) this.lane(r);
  }
  lane(r: number): Lane {
    let l = this.lanes.get(r);
    if (l) return l;
    if (r <= 1) l = { kind: "grass", speed: 0, items: [] };
    else {
      const lv = Math.min(1, r / 120);
      const roll = Math.random();
      const kind = roll < 0.22 ? "grass" : roll < 0.65 ? "road" : "river";
      const dir = Math.random() < 0.5 ? -1 : 1;
      if (kind === "grass") l = { kind, speed: 0, items: [] };
      else if (kind === "road") {
        const speed = dir * rand(1.4, 2.6 + lv * 2.5);
        const items = [];
        for (let x = rand(0, 3); x < COLS + 4; x += rand(3.2, 5.5 - lv * 1.5)) items.push({ x, w: Math.random() < 0.25 ? 2 : 1 });
        l = { kind, speed, items };
      } else {
        const speed = dir * rand(1, 2 + lv * 1.5);
        const items = [];
        for (let x = rand(0, 2); x < COLS + 4; x += rand(3.4, 4.8)) items.push({ x, w: Math.random() < 0.5 ? 3 : 2 });
        l = { kind, speed, items };
      }
    }
    this.lanes.set(r, l);
    return l;
  }
  hud() {
    return tr("{0}칸 전진", this.score);
  }
  update(dt: number, inp: Input) {
    let mv: [number, number] | null = null;
    for (const k of inp.pressed) {
      if (k === "ArrowUp" || k === "w" || k === "W" || k === " ") mv = [0, 1];
      if (k === "ArrowDown" || k === "s" || k === "S") mv = [0, -1];
      if (k === "ArrowLeft" || k === "a" || k === "A") mv = [-1, 0];
      if (k === "ArrowRight" || k === "d" || k === "D") mv = [1, 0];
    }
    if (inp.swipe) mv = ({ up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] } as const)[inp.swipe] as [number, number];
    else if (inp.tapped && !mv) mv = [0, 1];
    if (mv) {
      this.idle = 0;
      const nx = Math.round(this.fx) + mv[0];
      const ny = this.py + mv[1];
      if (nx >= 0 && nx < COLS && ny >= this.cam - 1) {
        this.fx = nx;
        this.py = ny;
        sfx("move");
      }
    }
    this.idle += dt;
    for (let r = this.cam - 2; r < this.cam + 16; r++) {
      const l = this.lane(r);
      for (const it of l.items) {
        it.x += l.speed * dt;
        const span = COLS + 6;
        if (l.speed > 0 && it.x > COLS + 2) it.x -= span;
        if (l.speed < 0 && it.x + it.w < -2) it.x += span;
      }
    }
    const cur = this.lane(this.py);
    if (cur.kind === "road") {
      if (cur.items.some((c) => this.fx + 0.75 > c.x && this.fx + 0.25 < c.x + c.w)) this.over = true;
    } else if (cur.kind === "river") {
      const log = cur.items.find((c) => this.fx + 0.5 > c.x && this.fx + 0.5 < c.x + c.w);
      if (!log) this.over = true;
      else this.fx += cur.speed * dt;
      if (this.fx < -0.4 || this.fx > COLS - 0.6) this.over = true;
    } else this.fx = Math.round(this.fx);
    if (this.over) sfx(cur.kind === "river" ? "splash" : "hit");
    this.score = Math.max(this.score, this.py);
    if (this.py > this.cam + 4) this.cam = this.py - 4;
    // 너무 오래 머무르면 독수리가 잡아가요
    if (this.idle > 8) this.over = true;
    for (const k of [...this.lanes.keys()]) if (k < this.cam - 4) this.lanes.delete(k);
  }
  draw(ctx: CanvasRenderingContext2D) {
    for (let i = 0; i < 13; i++) {
      const r = this.cam - 2 + i;
      const l = this.lane(r);
      const y = this.height - (i + 1) * S;
      ctx.fillStyle = l.kind === "grass" ? (r % 2 ? "#7cb342" : "#8bc34a") : l.kind === "road" ? "#455a64" : "#29b6f6";
      ctx.fillRect(0, y, this.width, S);
      for (const it of l.items) {
        if (l.kind === "road") roundRect(ctx, it.x * S + 3, y + 7, it.w * S - 6, S - 14, 8, it.w > 1 ? "#ffca28" : l.speed > 0 ? "#ef5350" : "#ab47bc");
        else roundRect(ctx, it.x * S + 2, y + 8, it.w * S - 4, S - 16, 10, "#8d6e63");
      }
    }
    const pyScreen = this.height - (this.py - (this.cam - 2) + 1) * S;
    text(ctx, "🐔", this.fx * S + S / 2, pyScreen + S / 2, 30, "#000", "center");
    if (this.idle > 5) text(ctx, tr("🦅 서둘러요!"), this.width / 2, 24, 16, "#fff", "center");
  }
}
export default function CrossyGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} unit={tr("칸")} create={() => new Crossy()} help={tr("↑ 키나 화면을 눌러 한 칸씩 앞으로! ← → ↓·스와이프로도 움직여요. 차를 피하고, 강에서는 통나무를 타세요. 너무 오래 멈추면 독수리가 와요!")} />;
}
