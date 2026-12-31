"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, clear, emoji, roundRect, text } from "../arcade/util";
import { hitAction, padWith } from "./util";

const C = 24;
export const COLS = 20;
export const FLOORS = 6;
const FH = 66;
const TOP = 74;
export type Level = { gap: boolean[][]; ladders: { x: number; f: number }[]; nuts: { x: number; f: number; got: boolean; e: string }[]; foes: { x: number; f: number; v: number; a: number; b: number }[] };
export const floorY = (f: number) => TOP + (FLOORS - 1 - f) * FH; // 0층이 맨 아래

/** 층마다 틈·사다리·먹이·뱀을 놓아요. 모든 층은 사다리로 이어져서 늘 깰 수 있어요. */
export function buildLevel(stage: number, r = Math.random): Level {
  const ri = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const gap = Array.from({ length: FLOORS }, () => Array(COLS).fill(false) as boolean[]);
  for (let f = 1; f < FLOORS; f++) {
    const n = Math.min(3, 1 + Math.floor((stage + f) / 4));
    for (let k = 0; k < n; k++) {
      const x = ri(3, COLS - 5);
      if ([-2, -1, 0, 1, 2, 3].some((d) => gap[f][x + d])) continue;
      gap[f][x] = gap[f][x + 1] = true;
    }
  }
  const ladders: Level["ladders"] = [];
  for (let f = 0; f < FLOORS - 1; f++) {
    const ok = Array.from({ length: COLS - 2 }, (_, i) => i + 1).filter((x) => !gap[f][x] && !gap[f + 1][x] && !ladders.some((l) => l.f === f - 1 && Math.abs(l.x - x) < 2));
    const a = ok[ri(0, ok.length - 1)];
    ladders.push({ x: a, f });
    const far = ok.filter((x) => Math.abs(x - a) >= 6);
    if (far.length) ladders.push({ x: far[ri(0, far.length - 1)], f });
  }
  const nuts: Level["nuts"] = [];
  const E = ["🌰", "🍄", "🍎", "🍓"];
  for (let f = 0; f < FLOORS; f++) {
    const n = f ? 2 : 1;
    const ok = Array.from({ length: COLS }, (_, i) => i).filter((x) => !gap[f][x] && (f > 0 || x > 5));
    for (let k = 0; k < n; k++) {
      const x = ok.splice(ri(0, ok.length - 1), 1)[0];
      nuts.push({ x, f, got: false, e: E[ri(0, E.length - 1)] });
    }
  }
  const foes: Level["foes"] = [];
  const cnt = Math.min(FLOORS - 1, 2 + Math.floor(stage / 2));
  const fl = Array.from({ length: FLOORS - 1 }, (_, i) => i + 1).sort(() => r() - 0.5).slice(0, cnt);
  for (const f of fl) {
    // 틈을 넘지 않는 가장 긴 구간을 왔다 갔다 해요
    let best = [0, 0];
    for (let a = 0; a < COLS; ) {
      if (gap[f][a]) {
        a++;
        continue;
      }
      let b = a;
      while (b + 1 < COLS && !gap[f][b + 1]) b++;
      if (b - a > best[1] - best[0]) best = [a, b];
      a = b + 1;
    }
    foes.push({ x: ri(best[0], best[1]) * C + C / 2, f, v: (r() < 0.5 ? -1 : 1) * (38 + Math.min(50, stage * 6)), a: best[0] * C + 10, b: (best[1] + 1) * C - 10 });
  }
  return { gap, ladders, nuts, foes };
}

/** 다람쥐 사다리: 사다리를 오르내리고 틈과 뱀을 뛰어넘어 먹이를 모두 모아요 */
export class Squirrel implements ArcadeGame {
  width = COLS * C;
  height = TOP + (FLOORS - 1) * FH + 34;
  score = 0;
  over = false;
  stage = 1;
  lives = 3;
  l = buildLevel(1);
  x = 30;
  y = floorY(0);
  vy = 0;
  air = false;
  climb = false;
  face = 1;
  time = 60;
  safe = 1.5;
  step = 0;
  hud() {
    return tr("{0}판 · {1} · 먹이 {2}개 · {3}초", this.stage, "❤️".repeat(Math.max(0, this.lives)), this.l.nuts.filter((n) => !n.got).length, Math.ceil(this.time));
  }
  home() {
    this.x = 30;
    this.y = floorY(0);
    this.vy = 0;
    this.air = this.climb = false;
    this.safe = 1.5;
    this.time = Math.max(this.time, 25);
  }
  die() {
    this.lives--;
    sfx("hurt");
    if (this.lives <= 0) this.over = true;
    else this.home();
  }
  /** 발밑에 있는 층 (없으면 -1) */
  under(x: number, y: number) {
    for (let f = 0; f < FLOORS; f++) if (Math.abs(floorY(f) - y) < 0.6 && !this.l.gap[f][clamp(Math.floor(x / C), 0, COLS - 1)]) return f;
    return -1;
  }
  ladder(y: number, up: boolean) {
    return this.l.ladders.find((d) => Math.abs(d.x * C + C / 2 - this.x) < 11 && (up ? y <= floorY(d.f) + 0.6 && y > floorY(d.f + 1) + 0.6 : y < floorY(d.f) - 0.6 && y >= floorY(d.f + 1) - 0.6));
  }
  update(dt: number, inp: Input) {
    this.time -= dt;
    this.safe = Math.max(0, this.safe - dt);
    if (this.time <= 0) {
      this.time = 40;
      return this.die();
    }
    const p = inp.pointer?.down ? inp.pointer : null;
    const mv = inp.left || (p && p.x < this.x - 14) ? -1 : inp.right || (p && p.x > this.x + 14) ? 1 : 0;
    const up = inp.up || !!(p && p.y < this.y - 40);
    const down = inp.down || !!(p && p.y > this.y + 24);
    const jump = hitAction(inp);
    if (this.climb) {
      const v = up ? -1 : down ? 1 : 0;
      this.y += v * 95 * dt;
      this.step += Math.abs(v) * dt * 8;
      const d = this.l.ladders.find((k) => Math.abs(k.x * C + C / 2 - this.x) < 2 && this.y <= floorY(k.f) + 1 && this.y >= floorY(k.f + 1) - 1);
      if (!d) this.climb = false;
      else if (this.y >= floorY(d.f)) {
        this.y = floorY(d.f);
        this.climb = false;
      } else if (this.y <= floorY(d.f + 1)) {
        this.y = floorY(d.f + 1);
        this.climb = false;
      }
    } else {
      if (mv) {
        this.face = mv;
        this.step += dt * 10;
      }
      this.x = clamp(this.x + mv * 132 * dt, 10, this.width - 10);
      if (!this.air) {
        const l = up ? this.ladder(this.y, true) : down ? this.ladder(this.y, false) : undefined;
        if (l) {
          this.climb = true;
          this.x = l.x * C + C / 2;
          this.y += up ? -1.5 : 1.5;
        } else if (jump) {
          this.vy = -262;
          this.air = true;
          sfx("jump");
        } else if (this.under(this.x, this.y) < 0) {
          this.air = true;
          this.vy = 0;
        }
      }
      if (this.air) {
        const before = this.y;
        this.vy += 900 * dt;
        this.y += this.vy * dt;
        if (this.vy > 0)
          for (let f = 0; f < FLOORS; f++) {
            const fy = floorY(f);
            if (before <= fy + 0.01 && this.y >= fy && !this.l.gap[f][clamp(Math.floor(this.x / C), 0, COLS - 1)]) {
              this.y = fy;
              this.vy = 0;
              this.air = false;
              break;
            }
          }
      }
    }
    for (const n of this.l.nuts)
      if (!n.got && Math.abs(n.x * C + C / 2 - this.x) < 16 && Math.abs(floorY(n.f) - this.y) < 26) {
        n.got = true;
        this.score += 50;
        sfx("coin");
      }
    for (const f of this.l.foes) {
      f.x += f.v * dt;
      if (f.x < f.a || f.x > f.b) {
        f.x = clamp(f.x, f.a, f.b);
        f.v *= -1;
      }
      if (this.safe <= 0 && Math.abs(f.x - this.x) < 17 && Math.abs(floorY(f.f) - this.y) < 16) return this.die();
    }
    if (this.l.nuts.every((n) => n.got)) {
      this.score += 200 + Math.ceil(this.time) * 5;
      this.stage++;
      this.l = buildLevel(this.stage);
      this.time = 60;
      this.home();
      sfx("level");
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#0d2b3e", "#14532d");
    for (let f = 0; f < FLOORS; f++)
      for (let x = 0; x < COLS; x++) {
        if (this.l.gap[f][x]) continue;
        ctx.fillStyle = "#8d6e63";
        ctx.fillRect(x * C, floorY(f), C, 9);
        ctx.fillStyle = "#66bb6a";
        ctx.fillRect(x * C, floorY(f), C, 3);
      }
    ctx.strokeStyle = "#ffe082";
    ctx.lineWidth = 3;
    for (const d of this.l.ladders) {
      const x = d.x * C + 4;
      ctx.beginPath();
      ctx.moveTo(x, floorY(d.f + 1));
      ctx.lineTo(x, floorY(d.f));
      ctx.moveTo(x + 16, floorY(d.f + 1));
      ctx.lineTo(x + 16, floorY(d.f));
      for (let y = floorY(d.f + 1) + 8; y < floorY(d.f); y += 11) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 16, y);
      }
      ctx.stroke();
    }
    for (const n of this.l.nuts) if (!n.got) emoji(ctx, n.e, n.x * C + C / 2, floorY(n.f) - 12, 20);
    for (const f of this.l.foes) {
      ctx.save();
      ctx.translate(f.x, floorY(f.f) - 10);
      ctx.scale(f.v > 0 ? -1 : 1, 1);
      emoji(ctx, "🐍", 0, 0, 24);
      ctx.restore();
    }
    if (!(this.safe > 0 && Math.floor(this.safe * 10) % 2)) {
      ctx.save();
      ctx.translate(this.x, this.y - 13 - (this.air || this.climb ? 0 : Math.abs(Math.sin(this.step)) * 2));
      ctx.scale(this.face > 0 ? -1 : 1, 1);
      if (this.climb) ctx.rotate(Math.sin(this.step) * 0.15);
      emoji(ctx, "🐿️", 0, 0, 27);
      ctx.restore();
    }
    roundRect(ctx, this.width / 2 - 44, 6, 88, 24, 12, "rgba(0,0,0,.4)");
    text(ctx, tr("{0}판", this.stage), this.width / 2, 19, 15, "#fff", "center");
  }
}
export default function LadderSquirrel({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Squirrel()} pad={padWith("⤴", tr("점프"))} help={tr("←→ 이동, ↑↓ 사다리, 스페이스 점프! 틈과 뱀을 뛰어넘어 먹이를 모두 모으면 다음 판으로 가요. 틈으로 떨어지면 아래층에서 다시 올라가면 돼요.")} />;
}
