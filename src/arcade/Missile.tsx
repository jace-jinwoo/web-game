"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, dist, rand, text } from "./util";

type M = { sx: number; sy: number; x: number; y: number; tx: number; ty: number; sp: number };
type B = { x: number; y: number; r: number; grow: boolean };
type I = { x: number; y: number; tx: number; ty: number };
export class MissileDefense implements ArcadeGame {
  width = 480;
  height = 520;
  score = 0;
  over = false;
  cities = [60, 130, 200, 280, 350, 420].map((x) => ({ x, alive: true }));
  enemies: M[] = [];
  blasts: B[] = [];
  mine: I[] = [];
  cx = 240;
  cy = 250;
  wave = 1;
  toSpawn = 8;
  next = 1;
  ammo = 20;
  hud() {
    return tr("웨이브 {0} · 요격탄 {1} · 도시 {2}", this.wave, this.ammo, this.cities.filter((c) => c.alive).length);
  }
  fire(tx: number, ty: number) {
    if (this.ammo <= 0 || ty > this.height - 60) return;
    this.ammo--;
    sfx("shoot");
    this.mine.push({ x: 240, y: this.height - 40, tx, ty });
  }
  update(dt: number, inp: Input) {
    if (inp.left) this.cx -= 300 * dt;
    if (inp.right) this.cx += 300 * dt;
    if (inp.up) this.cy -= 300 * dt;
    if (inp.down) this.cy += 300 * dt;
    this.cx = clamp(this.cx, 10, this.width - 10);
    this.cy = clamp(this.cy, 10, this.height - 70);
    if (inp.pressed.has(" ") || inp.pressed.has("Enter")) this.fire(this.cx, this.cy);
    if (inp.tapped && inp.pointer) {
      this.cx = inp.pointer.x;
      this.cy = Math.min(inp.pointer.y, this.height - 70);
      this.fire(this.cx, this.cy);
    }
    this.next -= dt;
    if (this.toSpawn > 0 && this.next <= 0) {
      this.toSpawn--;
      this.next = Math.max(0.35, 1.3 - this.wave * 0.1);
      const targets = this.cities.filter((c) => c.alive);
      const t = targets[Math.floor(Math.random() * targets.length)] ?? { x: 240 };
      const sx = rand(20, this.width - 20);
      this.enemies.push({ sx, sy: 0, x: sx, y: 0, tx: t.x, ty: this.height - 40, sp: 40 + this.wave * 8 });
    }
    for (const m of this.mine) {
      const d = dist(m.x, m.y, m.tx, m.ty);
      const step = 420 * dt;
      if (d <= step) {
        this.blasts.push({ x: m.tx, y: m.ty, r: 2, grow: true });
        m.y = -999;
      } else {
        m.x += ((m.tx - m.x) / d) * step;
        m.y += ((m.ty - m.y) / d) * step;
      }
    }
    this.mine = this.mine.filter((m) => m.y > -900);
    for (const b of this.blasts) {
      b.r += (b.grow ? 60 : -45) * dt;
      if (b.r > 42) b.grow = false;
    }
    this.blasts = this.blasts.filter((b) => b.r > 0);
    for (const e of this.enemies) {
      const d = Math.max(0.01, dist(e.x, e.y, e.tx, e.ty));
      e.x += ((e.tx - e.x) / d) * e.sp * dt;
      e.y += ((e.ty - e.y) / d) * e.sp * dt;
      if (this.blasts.some((b) => dist(b.x, b.y, e.x, e.y) < b.r)) {
        // 맞은 자리에서 연쇄 폭발이 일어나요
        this.blasts.push({ x: e.x, y: e.y, r: 2, grow: true });
        e.y = -999;
        this.score += 25;
        sfx("hit");
      } else if (e.y >= e.ty - 2) {
        const c = this.cities.find((ci) => ci.alive && Math.abs(ci.x - e.tx) < 2);
        if (c) c.alive = false;
        sfx("boom");
        this.blasts.push({ x: e.tx, y: e.ty, r: 2, grow: true });
        e.y = -999;
      }
    }
    this.enemies = this.enemies.filter((e) => e.y > -900);
    if (!this.cities.some((c) => c.alive)) this.over = true;
    if (this.toSpawn === 0 && this.enemies.length === 0 && this.blasts.length === 0) {
      this.score += this.ammo * 5 + this.cities.filter((c) => c.alive).length * 50;
      this.wave++;
      sfx("level");
      this.toSpawn = 8 + this.wave * 2;
      this.ammo = 18 + this.wave * 2;
      this.next = 1.5;
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#0a0d24";
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.fillStyle = "#3e2723";
    ctx.fillRect(0, this.height - 30, this.width, 30);
    for (const c of this.cities) text(ctx, c.alive ? "🏙️" : "🔥", c.x, this.height - 44, 26, "#fff", "center");
    text(ctx, "🛡️", 240, this.height - 40, 26, "#fff", "center");
    ctx.lineWidth = 2;
    for (const e of this.enemies) {
      ctx.strokeStyle = "rgba(255,82,82,0.8)";
      ctx.beginPath();
      ctx.moveTo(e.sx, e.sy);
      ctx.lineTo(e.x, e.y);
      ctx.stroke();
    }
    for (const m of this.mine) {
      ctx.strokeStyle = "rgba(128,216,255,0.9)";
      ctx.beginPath();
      ctx.moveTo(240, this.height - 40);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();
    }
    for (const b of this.blasts) {
      ctx.fillStyle = `rgba(255,${150 + Math.floor(b.r * 2)},80,0.75)`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(this.cx - 8, this.cy);
    ctx.lineTo(this.cx + 8, this.cy);
    ctx.moveTo(this.cx, this.cy - 8);
    ctx.lineTo(this.cx, this.cy + 8);
    ctx.stroke();
  }
}
export default function MissileGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new MissileDefense()} help={tr("떨어지는 미사일 앞쪽을 누르면 요격탄이 날아가 폭발해요. 키보드는 방향키로 조준, 스페이스로 발사! 도시 6곳을 지켜 내세요.")} />;
}
