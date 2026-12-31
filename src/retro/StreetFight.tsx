"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, text } from "../arcade/util";
import { padWith } from "./util";

const W = 520;
const H = 300;
const G = 252;
type Act = "punch" | "kick" | "wave";
/** [준비, 맞는 시간, 전체, 거리, 피해] */
const MOVES: Record<Act, [number, number, number, number, number]> = { punch: [0.07, 0.1, 0.28, 62, 6], kick: [0.15, 0.13, 0.46, 82, 10], wave: [0.28, 0.02, 0.62, 0, 0] };
type Fighter = { x: number; y: number; vy: number; dir: 1 | -1; hp: number; act: Act | null; t: number; hit: boolean; stun: number; guard: boolean; duck: boolean; walk: number; gauge: number; col: string; belt: string; name: string };
type Ctl = { move: number; jump: boolean; duck: boolean; act: Act | null };
const RIVALS = [
  { name: tr("동네 형"), col: "#8d6e63", belt: "#fff" },
  { name: tr("체육관 관장"), col: "#546e7a", belt: "#fdd835" },
  { name: tr("번개 주먹"), col: "#fb8c00", belt: "#212121" },
  { name: tr("그림자"), col: "#37474f", belt: "#e53935" },
  { name: tr("철벽 장군"), col: "#6d4c41", belt: "#1e88e5" },
  { name: tr("최강자 제로"), col: "#6a1b9a", belt: "#ffd600" },
];

/** 1:1 격투: 체력을 먼저 0으로 만들면 승리. 이기면 더 강한 상대가 나와요. */
export class Fight implements ArcadeGame {
  width = W;
  height = H;
  score = 0;
  over = false;
  stage = 0;
  me!: Fighter;
  foe!: Fighter;
  balls: { x: number; y: number; v: number; own: Fighter }[] = [];
  fx: { x: number; y: number; t: number; s: string }[] = [];
  time = 60;
  intro = 1.6;
  ko = 0;
  ai: Ctl = { move: 0, jump: false, duck: false, act: null };
  aiT = 0;
  won = false;
  constructor() {
    this.round();
  }
  make(x: number, dir: 1 | -1, name: string, col: string, belt: string): Fighter {
    return { x, y: 0, vy: 0, dir, hp: 100, act: null, t: 0, hit: false, stun: 0, guard: false, duck: false, walk: 0, gauge: 30, col, belt, name };
  }
  round() {
    this.stage++;
    const r = RIVALS[(this.stage - 1) % RIVALS.length];
    this.me = this.make(130, 1, tr("나"), "#eceff1", "#212121");
    this.foe = this.make(390, -1, r.name, r.col, r.belt);
    this.balls = [];
    this.time = 60;
    this.intro = 1.6;
    this.ko = 0;
  }
  hud() {
    return tr("{0}번째 상대 · {1}", this.stage, this.foe.name);
  }
  result() {
    return this.stage > RIVALS.length ? { title: tr("🏆 모든 상대를 이겼어요!"), win: true } : { title: tr("💥 KO! {0}명을 이겼어요", this.stage - 1), win: false };
  }
  hurt(a: Fighter, d: Fighter, dmg: number, x: number) {
    const block = d.guard && d.y === 0;
    d.hp = Math.max(0, d.hp - (block ? dmg * 0.2 : dmg));
    d.stun = block ? 0.12 : 0.26;
    if (!block) d.act = null;
    d.x = clamp(d.x + a.dir * (block ? 10 : 20), 24, W - 24);
    a.gauge = Math.min(100, a.gauge + (block ? 4 : 12));
    d.gauge = Math.min(100, d.gauge + 6);
    this.fx.push({ x, y: G - 60 - d.y, t: 0.25, s: block ? tr("막음") : tr("팍!") });
    if (a === this.me && !block) this.score += dmg * 5;
    sfx(block ? "knock" : "hit");
  }
  run(f: Fighter, o: Fighter, c: Ctl, dt: number, power: number) {
    if (f.act === null && f.y === 0) f.dir = o.x > f.x ? 1 : -1;
    f.stun = Math.max(0, f.stun - dt);
    const free = f.stun <= 0 && f.act === null;
    // 상대 반대쪽으로 움직이면 막기
    f.guard = f.act === null && c.move === -f.dir && f.y === 0;
    f.duck = free && c.duck && f.y === 0;
    if (free && !f.duck) {
      f.x += c.move * (f.guard ? 90 : 150) * dt;
      f.walk += Math.abs(c.move) * dt * 9;
      if (c.jump && f.y === 0) {
        f.vy = 470;
        sfx("jump");
      }
    } else if (f.y > 0) f.x += c.move * 90 * dt;
    if (f.vy || f.y > 0) {
      f.vy -= 1250 * dt;
      f.y = Math.max(0, f.y + f.vy * dt);
      if (f.y === 0) f.vy = 0;
    }
    if (free && c.act && (c.act !== "wave" || (f.gauge >= 40 && f.y === 0))) {
      f.act = c.act;
      f.t = 0;
      f.hit = false;
      if (c.act === "wave") f.gauge -= 40;
      else sfx("swing");
    }
    if (f.act) {
      const [ready, live, total, reach, dmg] = MOVES[f.act];
      f.t += dt;
      if (f.t >= ready && !f.hit) {
        if (f.act === "wave") {
          f.hit = true;
          this.balls.push({ x: f.x + f.dir * 34, y: 58, v: f.dir * 330, own: f });
          sfx("shoot");
        } else if (f.t < ready + live) {
          const gap = (o.x - f.x) * f.dir;
          const highMiss = f.act === "punch" && o.duck; // 주먹은 앉으면 피할 수 있어요
          if (gap > -10 && gap < reach && Math.abs(o.y - f.y) < 62 && !highMiss) {
            f.hit = true;
            this.hurt(f, o, dmg * power, f.x + f.dir * 40);
          }
        }
      }
      if (f.act && f.t >= total) f.act = null;
    }
    f.gauge = Math.min(100, f.gauge + dt * 4);
    f.x = clamp(f.x, 24, W - 24);
  }
  think(dt: number) {
    this.aiT -= dt;
    this.ai.jump = false;
    this.ai.act = null;
    if (this.aiT > 0) return;
    const lv = Math.min(1, this.stage / 6);
    this.aiT = 0.42 - lv * 0.26 + Math.random() * 0.2;
    const { me, foe } = this;
    const gap = Math.abs(me.x - foe.x);
    const to = me.x > foe.x ? 1 : -1;
    const ball = this.balls.find((b) => b.own === me && Math.abs(b.x - foe.x) < 150);
    const c: Ctl = { move: 0, jump: false, duck: false, act: null };
    const r = Math.random();
    if (ball && r < 0.3 + lv * 0.6) {
      if (Math.random() < 0.5) c.jump = true;
      else c.move = -to;
    } else if (me.act && me.act !== "wave" && gap < 95 && r < 0.12 + lv * 0.6) c.move = -to;
    else if (gap > 170 && foe.gauge >= 40 && r < 0.15 + lv * 0.35) c.act = "wave";
    else if (gap > 74) {
      c.move = r < 0.86 ? to : 0;
      c.jump = r > 0.94;
    } else if (r < 0.32 + lv * 0.45) c.act = gap < 58 && Math.random() < 0.6 ? "punch" : "kick";
    else if (r > 0.86) c.move = -to;
    this.ai = c;
  }
  update(dt: number, inp: Input) {
    for (const f of this.fx) f.t -= dt;
    this.fx = this.fx.filter((f) => f.t > 0);
    if (this.intro > 0) {
      this.intro -= dt;
      return;
    }
    if (this.ko > 0) {
      this.ko -= dt;
      const down = this.won ? this.foe : this.me;
      down.walk += dt;
      if (this.ko <= 0) {
        if (!this.won) this.over = true;
        else if (this.stage >= RIVALS.length) {
          this.stage++;
          this.score += 2000;
          this.over = true;
        } else this.round();
      }
      return;
    }
    this.time = Math.max(0, this.time - dt);
    const p = inp.pressed;
    const act: Act | null = p.has("x") || p.has("X") || p.has("j") ? "punch" : p.has("c") || p.has("C") || p.has("k") ? "kick" : p.has(" ") || p.has("l") ? "wave" : null;
    this.run(this.me, this.foe, { move: (inp.right ? 1 : 0) - (inp.left ? 1 : 0), jump: inp.up, duck: inp.down, act }, dt, 1);
    this.think(dt);
    this.run(this.foe, this.me, this.ai, dt, 0.85 + this.stage * 0.13);
    // 서로 겹치지 않게
    const d = this.foe.x - this.me.x;
    if (Math.abs(d) < 34 && Math.abs(this.foe.y - this.me.y) < 60) {
      const push = ((34 - Math.abs(d)) / 2) * (d >= 0 ? 1 : -1);
      this.me.x = clamp(this.me.x - push, 24, W - 24);
      this.foe.x = clamp(this.foe.x + push, 24, W - 24);
    }
    for (const b of this.balls) {
      b.x += b.v * dt;
      const o = b.own === this.me ? this.foe : this.me;
      if (Math.abs(b.x - o.x) < 24 && o.y < 46) {
        this.hurt(b.own, o, 13 * (b.own === this.me ? 1 : 0.85 + this.stage * 0.13), b.x);
        b.x = -999;
      }
    }
    for (const a of this.balls) for (const b of this.balls) if (a.own !== b.own && Math.abs(a.x - b.x) < 20 && a.x > 0) {
      this.fx.push({ x: a.x, y: G - 58, t: 0.25, s: tr("펑!") });
      a.x = b.x = -999;
      sfx("boom");
    }
    this.balls = this.balls.filter((b) => b.x > -40 && b.x < W + 40);
    if (this.me.hp <= 0 || this.foe.hp <= 0 || this.time <= 0) {
      this.won = this.me.hp > this.foe.hp;
      this.ko = 1.7;
      this.me.act = this.foe.act = null;
      if (this.won) {
        this.score += 300 + Math.round(this.me.hp * 5 + this.time * 5);
        sfx("win");
      } else sfx("boom");
    }
  }
  man(ctx: CanvasRenderingContext2D, f: Fighter, down: boolean) {
    ctx.save();
    ctx.translate(f.x, G - f.y);
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(0, f.y + 2, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(f.dir, 1);
    if (down) {
      ctx.translate(0, -10);
      ctx.rotate(-Math.PI / 2);
    }
    const hurt = f.stun > 0 && !f.guard;
    const crouch = f.duck ? 20 : 0;
    const hip = -40 + crouch * 0.6;
    const sh = -72 + crouch;
    const lean = hurt ? -9 : f.act ? 5 : 0;
    const sw = Math.sin(f.walk) * 11;
    const limb = (pts: [number, number][], col: string, w: number) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };
    const live = f.act && f.t >= MOVES[f.act][0] && f.t < MOVES[f.act][0] + MOVES[f.act][1] + 0.08;
    limb([[-3, hip], [-10 - sw * 0.4, hip / 2], [-14 - sw, 0]], f.col, 12);
    if (f.act === "kick" && live) limb([[3, hip], [34, hip - 12], [70, hip - 20]], f.col, 12);
    else limb([[3, hip], [12 + sw * 0.4, hip / 2], [11 + sw, 0]], f.col, 12);
    limb([[0, hip], [lean, sh + 6]], f.col, 22);
    limb([[-9, hip], [10, hip]], f.belt, 5);
    const skin = "#ffcc9c";
    if (f.act === "punch" && live) limb([[lean, sh + 6], [30, sh + 4], [54, sh + 4]], skin, 9);
    else if (f.act === "wave") limb([[lean, sh + 6], [live || f.t > 0.28 ? 26 : 2, sh + 14], [live || f.t > 0.28 ? 40 : -8, sh + 14]], skin, 9);
    else limb([[lean, sh + 6], [f.guard ? 14 : 16, sh + 16], [f.guard ? 16 : 26, f.guard ? sh - 8 : sh + 6]], skin, 9);
    limb([[lean, sh + 6], [6, sh + 20], [f.guard ? 20 : 16, f.guard ? sh + 2 : sh + 14]], skin, 9);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(lean * 1.4 + 2, sh - 12, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = f.belt;
    ctx.fillRect(lean * 1.4 - 11, sh - 20, 26, 5);
    ctx.fillStyle = "#222";
    ctx.fillRect(lean * 1.4 + 7, sh - 12, 3, hurt ? 1.5 : 4);
    ctx.restore();
  }
  draw(ctx: CanvasRenderingContext2D) {
    const g = ctx.createLinearGradient(0, 0, 0, G);
    const hue = (this.stage * 55 + 180) % 360;
    g.addColorStop(0, `hsl(${hue} 55% 22%)`);
    g.addColorStop(1, `hsl(${(hue + 40) % 360} 70% 62%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `hsl(${hue} 30% 26%)`;
    for (let i = 0; i < 9; i++) ctx.fillRect(i * 62 - 8, G - 60 - ((i * 47) % 70), 46, 140);
    ctx.fillStyle = "#6d4c41";
    ctx.fillRect(0, G - 4, W, H - G + 4);
    ctx.fillStyle = "#8d6e63";
    ctx.fillRect(0, G - 4, W, 5);
    this.man(ctx, this.foe, this.ko > 0 && this.won && this.ko < 1.4);
    this.man(ctx, this.me, this.ko > 0 && !this.won && this.ko < 1.4);
    for (const b of this.balls) {
      const r = ctx.createRadialGradient(b.x, G - b.y, 2, b.x, G - b.y, 17);
      r.addColorStop(0, "#fff");
      r.addColorStop(0.5, b.own === this.me ? "#40c4ff" : "#ff6e40");
      r.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = r;
      ctx.fillRect(b.x - 18, G - b.y - 18, 36, 36);
    }
    for (const f of this.fx) text(ctx, f.s, f.x, f.y - (0.25 - f.t) * 60, 20, "#fff176", "center");
    const bar = (x: number, f: Fighter, flip: boolean) => {
      ctx.fillStyle = "#b71c1c";
      ctx.fillRect(x, 14, 200, 15);
      ctx.fillStyle = "#ffeb3b";
      const w = f.hp * 2;
      ctx.fillRect(flip ? x : x + 200 - w, 14, w, 15);
      ctx.fillStyle = "rgba(0,0,0,.4)";
      ctx.fillRect(x, 32, 200, 6);
      ctx.fillStyle = f.gauge >= 40 ? "#40c4ff" : "#90a4ae";
      const gw = f.gauge * 2;
      ctx.fillRect(flip ? x : x + 200 - gw, 32, gw, 6);
      text(ctx, f.name, flip ? x + 200 : x, 50, 13, "#fff", flip ? "right" : "left");
    };
    bar(20, this.me, false);
    bar(W - 220, this.foe, true);
    text(ctx, String(Math.ceil(this.time)), W / 2, 24, 24, "#fff", "center");
    if (this.intro > 0) text(ctx, this.intro > 0.6 ? tr("{0}번째: {1}", this.stage, this.foe.name) : tr("시작!"), W / 2, 130, 32, "#fff", "center");
    if (this.ko > 0) text(ctx, this.time <= 0 ? tr("시간 끝!") : "K.O.!", W / 2, 130, 48, "#ff5252", "center");
  }
}
export default function StreetFight({ slug, name }: { slug: string; name: string }) {
  return (
    <CanvasGame
      slug={slug}
      name={name}
      create={() => new Fight()}
      pad={padWith("🌀", tr("장풍"), [{ key: "b", label: "👊", aria: tr("주먹") }, { key: "c", label: "🦵", aria: tr("발차기") }])}
      help={tr("←→ 이동(상대 반대쪽으로 움직이면 막기), ↑ 점프, ↓ 앉기, X 주먹, C 발차기, 스페이스 장풍(파란 게이지 40 필요). 여섯 명을 차례로 이겨 보세요!")}
    />
  );
}
