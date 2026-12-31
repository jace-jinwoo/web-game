"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, emoji, text } from "../arcade/util";

const SEG = 200;
const VIEW = 70;
const RW = 1000;
const MAX = 9000;
/** 체크포인트 간격: 최고 속도로 약 18초 거리 */
const GATE = 160000;
type Car = { z: number; x: number; v: number; e: string; hit?: boolean };
const EM = ["🚗", "🚕", "🚙", "🚌", "🚚"];

/** 로드 레이서: 원근감 있는 도로를 달리며 차를 피하고, 시간이 끝나기 전에 체크포인트를 통과해요 */
export class Racer implements ArcadeGame {
  width = 480;
  height = 360;
  score = 0;
  over = false;
  pos = 0;
  speed = 0;
  x = 0; // -1 ~ 1 이 도로
  time = 40;
  cp = 1;
  cars: Car[] = [];
  far = 0;
  hurt = 0;
  gain = 0;
  eng = 0;
  curveAt(i: number) {
    // 구간마다 다른 굽이 (항상 같은 식이라 저장할 필요가 없어요)
    if (i < 40) return 0;
    const a = Math.floor(i / 90);
    const amp = [0, 3, -2.4, 0, 4.2, -4, 2, -3.2][(a * 5 + 3) % 8];
    return amp * Math.sin(((i % 90) / 90) * Math.PI);
  }
  hillAt(i: number) {
    return Math.sin(i / 34) * 900 + Math.sin(i / 81) * 1300;
  }
  hud() {
    return tr("⏱️ {0}초 · {1}km/h · 구간 {2}", Math.ceil(this.time), Math.round((this.speed / MAX) * 240), this.cp);
  }
  update(dt: number, inp: Input) {
    this.time -= dt;
    this.hurt = Math.max(0, this.hurt - dt);
    this.gain = Math.max(0, this.gain - dt);
    const p = inp.pointer?.down ? inp.pointer : null;
    const l = inp.left || (p && p.x < this.width * 0.4);
    const r = inp.right || (p && p.x > this.width * 0.6);
    const brake = inp.down || (inp.action && !inp.pointer?.down);
    const k = this.speed / MAX;
    // 가속은 자동, ↓ 로 감속
    this.speed += (brake ? -7000 : 2600 * (1 - k * 0.7)) * dt;
    if (l) this.x -= 1.7 * dt * Math.min(1, k * 2);
    if (r) this.x += 1.7 * dt * Math.min(1, k * 2);
    const i = Math.floor(this.pos / SEG);
    this.x -= this.curveAt(i) * k * k * 0.2 * dt * 1.6;
    if (Math.abs(this.x) > 1) this.speed -= (this.speed - 2500 > 0 ? 9000 : 0) * dt;
    this.x = clamp(this.x, -1.8, 1.8);
    this.speed = clamp(this.speed, 0, MAX);
    const prev = this.pos;
    this.pos += this.speed * dt;
    this.score = this.pos / 100;
    this.eng -= dt * (0.6 + k);
    if (this.eng <= 0) {
      this.eng = 0.32;
      if (this.speed > 500) sfx("engine");
    }
    const gate = this.cp * GATE;
    if (prev < gate && this.pos >= gate) {
      this.cp++;
      this.time += Math.max(15, 31 - this.cp);
      this.gain = 2;
      sfx("power");
    }
    // 앞차
    const want = Math.min(16, 5 + this.cp * 1.5);
    while (this.cars.length < want) {
      this.far = Math.max(this.far, this.pos + 6000) + 1300 + Math.random() * 3200;
      this.cars.push({ z: this.far, x: [-0.66, 0, 0.66][Math.floor(Math.random() * 3)], v: 2200 + Math.random() * 2600, e: EM[Math.floor(Math.random() * EM.length)] });
    }
    for (const c of this.cars) {
      const before = c.z - prev;
      c.z += c.v * dt;
      const gap = c.z - this.pos;
      if (gap < 320 && before > 0 && gap > -200 && Math.abs(c.x - this.x) < 0.42 && this.hurt <= 0) {
        this.speed = Math.min(this.speed, c.v * 0.5);
        this.hurt = 1.1;
        this.time -= 2;
        c.z += 900;
        sfx("boom");
      } else if (before > 0 && gap <= 0) {
        sfx("swing");
      }
    }
    this.cars = this.cars.filter((c) => c.z > this.pos - 400);
    if (this.time <= 0) {
      this.time = 0;
      this.over = true;
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    const W = this.width;
    const H = this.height;
    const hue = (200 + this.cp * 40) % 360;
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.6);
    g.addColorStop(0, `hsl(${hue} 70% 45%)`);
    g.addColorStop(1, `hsl(${(hue + 40) % 360} 85% 82%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const base = Math.floor(this.pos / SEG);
    const frac = (this.pos % SEG) / SEG;
    const camY = 1100 + this.hillAt(base) + (this.hillAt(base + 1) - this.hillAt(base)) * frac;
    let dx = -this.curveAt(base) * frac;
    let cx = 0;
    const pts: { x: number; y: number; w: number; s: number; clip: number }[] = [];
    let maxY = H;
    for (let n = 0; n < VIEW; n++) {
      const z = (n + 1 - frac) * SEG;
      const s = 0.9 / z;
      cx += dx;
      dx += this.curveAt(base + n);
      const x = W / 2 + s * (cx * 12 - this.x * RW) * (W / 2);
      const y = H * 0.46 + s * (camY - this.hillAt(base + n + 1)) * (H / 2);
      const w = s * RW * (W / 2);
      const pv = pts[n - 1] ?? { x: W / 2 - this.x * RW * 0.9, y: H + 40, w: W * 2.2, s: 1, clip: H };
      pts.push({ x, y, w, s, clip: maxY });
      if (y >= maxY || n === 0) {
        if (n === 0) maxY = Math.min(maxY, Math.max(0, y));
        if (n > 0) continue;
      }
      const alt = Math.floor((base + n) / 4) % 2;
      const y0 = Math.min(pv.y, n ? maxY : H);
      const quad = (x1: number, w1: number, x2: number, w2: number, col: string) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x1 - w1, y0 + 1);
        ctx.lineTo(x1 + w1, y0 + 1);
        ctx.lineTo(x2 + w2, y);
        ctx.lineTo(x2 - w2, y);
        ctx.fill();
      };
      ctx.fillStyle = alt ? `hsl(${100 + this.cp * 18} 45% 42%)` : `hsl(${100 + this.cp * 18} 45% 47%)`;
      ctx.fillRect(0, y, W, y0 - y + 1);
      quad(pv.x, pv.w * 1.12, x, w * 1.12, alt ? "#fff" : "#e53935");
      quad(pv.x, pv.w, x, w, alt ? "#565b66" : "#5e6470");
      if (alt) for (const lane of [-0.33, 0.33]) quad(pv.x + pv.w * lane, pv.w * 0.015, x + w * lane, w * 0.015, "#fff");
      const isGate = Math.floor((base + n + 1) * SEG / GATE) !== Math.floor((base + n) * SEG / GATE);
      if (isGate) quad(pv.x, pv.w, x, w, "#ffd600");
      maxY = Math.min(maxY, y);
    }
    const sprites = this.cars
      .map((c) => ({ c, n: (c.z - this.pos) / SEG - 1 + frac }))
      .filter((o) => o.n > 0 && o.n < VIEW - 1)
      .sort((a, b) => b.n - a.n);
    for (const { c, n } of sprites) {
      const a = pts[Math.floor(n)];
      const b = pts[Math.floor(n) + 1];
      if (!a || !b) continue;
      const t = n % 1;
      const w = a.w + (b.w - a.w) * t;
      const y = a.y + (b.y - a.y) * t;
      if (y > a.clip + 4) continue;
      const size = w * 0.62;
      if (size > 3) emoji(ctx, c.e, a.x + (b.x - a.x) * t + w * c.x, y - size * 0.36, Math.min(size, 200));
    }
    // 내 차
    const shake = this.hurt > 0 ? Math.sin(this.hurt * 60) * 5 : Math.abs(this.x) > 1 ? Math.random() * 4 : 0;
    const mx = W / 2 + shake;
    const my = H - 44;
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(mx, my + 28, 48, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d50000";
    ctx.beginPath();
    ctx.roundRect(mx - 42, my - 6, 84, 28, 8);
    ctx.fill();
    ctx.fillStyle = "#ff5252";
    ctx.beginPath();
    ctx.roundRect(mx - 30, my - 26, 60, 26, 8);
    ctx.fill();
    ctx.fillStyle = "#263238";
    ctx.beginPath();
    ctx.roundRect(mx - 24, my - 21, 48, 14, 4);
    ctx.fill();
    ctx.fillStyle = "#ffeb3b";
    ctx.fillRect(mx - 38, my + 4, 12, 6);
    ctx.fillRect(mx + 26, my + 4, 12, 6);
    ctx.fillStyle = "#111";
    ctx.fillRect(mx - 40, my + 18, 16, 12);
    ctx.fillRect(mx + 24, my + 18, 16, 12);
    text(ctx, `${Math.ceil(this.time)}`, W / 2, 30, 34, this.time < 8 ? "#ff1744" : "#fff", "center");
    if (this.gain > 0) text(ctx, tr("체크포인트! 시간 추가"), W / 2, 70, 22, "#fff59d", "center");
  }
}
export default function RoadRacer({ slug, name }: { slug: string; name: string }) {
  return (
    <CanvasGame
      slug={slug}
      name={name}
      unit="m"
      create={() => new Racer()}
      pad={[{ key: "left", label: "◀", aria: tr("왼쪽") }, { key: "right", label: "▶", aria: tr("오른쪽") }, { key: "action", label: "🛑", aria: tr("브레이크") }]}
      help={tr("속도는 저절로 올라가요. ← → 로 앞차를 피하고 굽은 길에서 도로를 벗어나지 마세요. ↓ 는 브레이크! 시간이 끝나기 전에 노란 체크포인트를 지나면 시간이 늘어나요.")}
    />
  );
}
