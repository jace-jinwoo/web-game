"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, clear, text } from "../arcade/util";
import { hitAction } from "./util";

const COLS = 9;
const R = 20;
const RH = R * Math.sqrt(3);
const ROWS = 13;
export const COLORS = ["#ff5252", "#ffca28", "#66bb6a", "#42a5f5", "#ab47bc", "#ff8a65"];
type Pop = { x: number; y: number; vy: number; c: number; t: number };

/** 버블 슈터: 같은 색 방울 3개 이상을 이어 터뜨려요. 매달린 방울은 함께 떨어져요. */
export class Bubble implements ArcadeGame {
  width = COLS * R * 2 + R;
  height = 560;
  score = 0;
  over = false;
  /** grid[r][c] = 색 번호, -1 빈칸 */
  grid: number[][] = [];
  shift = 0; // 천장이 내려올 때마다 홀짝 줄이 바뀌어요
  ang = -Math.PI / 2;
  cur = 0;
  nxt = 0;
  ball: { x: number; y: number; vx: number; vy: number; c: number } | null = null;
  shots = 0;
  level = 0;
  pops: Pop[] = [];
  chain = 0;
  constructor() {
    this.nextLevel();
  }
  hud() {
    return tr("{0}단계 · 천장까지 {1}발", this.level, this.every() - (this.shots % this.every()));
  }
  every() {
    return Math.max(5, 9 - Math.floor(this.level / 2));
  }
  nextLevel() {
    this.level++;
    const colors = Math.min(6, 3 + Math.floor((this.level + 1) / 2));
    const rows = Math.min(8, 4 + Math.floor(this.level / 2));
    this.shift = 0;
    this.shots = 0;
    this.grid = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => (r < rows ? (Math.random() < 0.45 && c ? -2 : Math.floor(Math.random() * colors)) : -1)));
    // -2 = 왼쪽과 같은 색 (덩어리가 생기게)
    for (const row of this.grid) row.forEach((v, c) => v === -2 && (row[c] = row[c - 1]));
    this.cur = this.pick();
    this.nxt = this.pick();
  }
  pick() {
    const left = [...new Set(this.grid.flat().filter((v) => v >= 0))];
    return left.length ? left[Math.floor(Math.random() * left.length)] : Math.floor(Math.random() * 3);
  }
  odd(r: number) {
    return (r + this.shift) % 2;
  }
  pos(r: number, c: number) {
    return { x: R + c * R * 2 + this.odd(r) * R, y: R + r * RH };
  }
  near(r: number, c: number): [number, number][] {
    const o = this.odd(r);
    return ([[r, c - 1], [r, c + 1], [r - 1, c - 1 + o], [r - 1, c + o], [r + 1, c - 1 + o], [r + 1, c + o]] as [number, number][]).filter(([a, b]) => a >= 0 && b >= 0 && a < ROWS && b < COLS);
  }
  group(r: number, c: number, same: (v: number) => boolean) {
    const seen = new Set([r * COLS + c]);
    const q: [number, number][] = [[r, c]];
    for (let h = 0; h < q.length; h++)
      for (const [a, b] of this.near(...q[h])) {
        const k = a * COLS + b;
        if (seen.has(k) || this.grid[a][b] < 0 || !same(this.grid[a][b])) continue;
        seen.add(k);
        q.push([a, b]);
      }
    return q;
  }
  remove(list: [number, number][], fall: boolean) {
    for (const [r, c] of list) {
      const p = this.pos(r, c);
      this.pops.push({ ...p, vy: fall ? 0 : -60, c: this.grid[r][c], t: fall ? 0.9 : 0.25 });
      this.grid[r][c] = -1;
    }
  }
  /** 천장과 이어지지 않은 방울 */
  floating() {
    const held = new Set<number>();
    for (let c = 0; c < COLS; c++) if (this.grid[0][c] >= 0 && !held.has(c)) for (const [a, b] of this.group(0, c, () => true)) held.add(a * COLS + b);
    const out: [number, number][] = [];
    this.grid.forEach((row, r) => row.forEach((v, c) => v >= 0 && !held.has(r * COLS + c) && out.push([r, c])));
    return out;
  }
  stick() {
    const b = this.ball!;
    this.ball = null;
    let best: [number, number] | null = null;
    let bd = Infinity;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        if (this.grid[r][c] >= 0) continue;
        if (r > 0 && !this.near(r, c).some(([a, k]) => this.grid[a][k] >= 0)) continue;
        const p = this.pos(r, c);
        const d = Math.hypot(p.x - b.x, p.y - b.y);
        if (d < bd) {
          bd = d;
          best = [r, c];
        }
      }
    if (!best) {
      this.over = true;
      return;
    }
    this.grid[best[0]][best[1]] = b.c;
    const g = this.group(best[0], best[1], (v) => v === b.c);
    if (g.length >= 3) {
      this.remove(g, false);
      const f = this.floating();
      this.remove(f, true);
      this.chain++;
      this.score += g.length * 10 + f.length * 20 + (this.chain > 1 ? this.chain * 10 : 0);
      sfx(f.length ? "power" : "pop");
    } else {
      this.chain = 0;
      sfx("place");
    }
    this.shots++;
    if (!this.grid.flat().some((v) => v >= 0)) {
      this.score += 500 + this.level * 100;
      sfx("level");
      this.nextLevel();
      return;
    }
    if (this.shots % this.every() === 0) {
      this.shift = 1 - this.shift;
      this.grid.pop();
      const colors = [...new Set(this.grid.flat().filter((v) => v >= 0))];
      this.grid.unshift(Array.from({ length: COLS }, () => colors[Math.floor(Math.random() * colors.length)]));
      sfx("drop");
    }
    if (this.grid[ROWS - 1].some((v) => v >= 0)) this.over = true;
  }
  fire() {
    if (this.ball) return;
    const x = this.width / 2;
    const y = this.height - 36;
    this.ball = { x, y, vx: Math.cos(this.ang) * 720, vy: Math.sin(this.ang) * 720, c: this.cur };
    this.cur = this.nxt;
    this.nxt = this.pick();
    sfx("shoot");
  }
  drag = false;
  update(dt: number, inp: Input) {
    const LIM = 0.16;
    if (inp.left) this.ang -= 1.5 * dt;
    if (inp.right) this.ang += 1.5 * dt;
    if (inp.pointer) {
      const a = Math.atan2(inp.pointer.y - (this.height - 36), inp.pointer.x - this.width / 2);
      this.ang = a > 0 ? (a > Math.PI / 2 ? -Math.PI + LIM : -LIM) : a;
    }
    this.ang = clamp(this.ang, -Math.PI + LIM, -LIM);
    // 누르고 겨눈 뒤 손을 떼면 발사
    if (inp.tapped) this.drag = true;
    else if (this.drag && !inp.pointer?.down) {
      this.drag = false;
      this.fire();
    }
    if (hitAction(inp)) this.fire();
    if (inp.pressed.has("ArrowDown") && !this.ball) [this.cur, this.nxt] = [this.nxt, this.cur];
    for (let k = 0; k < 3 && this.ball; k++) {
      const b = this.ball;
      b.x += (b.vx * dt) / 3;
      b.y += (b.vy * dt) / 3;
      if (b.x < R || b.x > this.width - R) {
        b.x = clamp(b.x, R, this.width - R);
        b.vx *= -1;
      }
      let hit = b.y <= R;
      this.grid.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v < 0 || hit) return;
          const p = this.pos(r, c);
          if (Math.hypot(p.x - b.x, p.y - b.y) < R * 1.72) hit = true;
        }),
      );
      if (hit) this.stick();
    }
    for (const p of this.pops) {
      p.vy += 900 * dt;
      p.y += p.vy * dt;
      p.t -= dt;
    }
    this.pops = this.pops.filter((p) => p.t > 0);
  }
  bub(ctx: CanvasRenderingContext2D, x: number, y: number, c: number, r = R - 1) {
    ctx.fillStyle = COLORS[c];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    // 색을 구분하기 어려운 분을 위한 무늬
    text(ctx, "●▲■◆★♥"[c], x + 1, y + 2, r * 0.8, "rgba(0,0,0,.28)", "center");
  }
  draw(ctx: CanvasRenderingContext2D) {
    clear(ctx, this.width, this.height, "#1a237e", "#4a148c");
    const lineY = R + (ROWS - 1) * RH - R;
    ctx.strokeStyle = "rgba(255,82,82,.7)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, lineY);
    ctx.lineTo(this.width, lineY);
    ctx.stroke();
    ctx.setLineDash([]);
    this.grid.forEach((row, r) => row.forEach((v, c) => {
      if (v < 0) return;
      const p = this.pos(r, c);
      this.bub(ctx, p.x, p.y, v);
    }));
    ctx.globalAlpha = 0.7;
    for (const p of this.pops) this.bub(ctx, p.x, p.y, p.c);
    ctx.globalAlpha = 1;
    const x = this.width / 2;
    const y = this.height - 36;
    ctx.fillStyle = "rgba(255,255,255,.6)";
    let gx = x;
    let gy = y;
    let vx = Math.cos(this.ang) * 18;
    const vy = Math.sin(this.ang) * 18;
    for (let i = 0; i < 22; i++) {
      gx += vx;
      gy += vy;
      if (gx < R || gx > this.width - R) vx *= -1;
      ctx.beginPath();
      ctx.arc(gx, gy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.ball) this.bub(ctx, this.ball.x, this.ball.y, this.ball.c);
    this.bub(ctx, x, y, this.cur);
    this.bub(ctx, 34, this.height - 26, this.nxt, 13);
    text(ctx, tr("다음"), 34, this.height - 50, 12, "#fff", "center");
  }
}
export default function BubbleShooter({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Bubble()} help={tr("마우스나 손가락으로 방향을 겨누고 떼면 방울이 날아가요. 같은 색 3개 이상이 모이면 펑! 매달린 방울은 함께 떨어져 점수가 두 배예요. (키보드: ←→ 겨누기, 스페이스 발사, ↓ 방울 바꾸기)")} />;
}
