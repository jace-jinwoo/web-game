"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, dist, text } from "../arcade/util";
import { MAXV, R, S, aiFlick, moving, setup, step, type Flick, type Stone } from "./alkkagi";
import { Banner, hitAction } from "./util";

const M = 40;
/** 알까기: 돌을 뒤로 당겼다 놓아 상대 돌을 판 밖으로 떨어뜨려요. 이기면 더 센 상대가 나와요. */
export class AlkkagiGame implements ArcadeGame {
  width = S + M * 2;
  height = S + M * 2 + 30;
  score = 0;
  over = false;
  stage = 1;
  st: Stone[] = setup(5);
  turn: 0 | 1 = 0;
  think = 0;
  plan: Flick | null = null;
  drag: { i: number; x: number; y: number } | null = null;
  /** 키보드 조준 */
  sel = 0;
  ang = -Math.PI / 2;
  pow = 0.7;
  keys = false;
  live = false;
  banner = new Banner(tr("1번째 상대"));
  hud() {
    return tr("{0}번째 상대 · 내 돌 {1} : {2}", this.stage, this.left(0), this.left(1));
  }
  left(s: 0 | 1) {
    return this.st.filter((x) => x.side === s && !x.out).length;
  }
  result() {
    return { title: this.stage > 1 ? tr("{0}명을 이겼어요!", this.stage - 1) : tr("😢 패배"), win: this.stage > 3 };
  }
  shoot(f: Flick) {
    const s = this.st[f.i];
    s.vx = Math.cos(f.a) * MAXV * f.p;
    s.vy = Math.sin(f.a) * MAXV * f.p;
    this.live = true;
    sfx("swing");
  }
  /** 당긴 만큼 반대쪽으로 튕겨요 */
  aim(x: number, y: number) {
    const s = this.st[this.drag!.i];
    const d = Math.hypot(s.x - x, s.y - y);
    return { i: this.drag!.i, a: Math.atan2(s.y - y, s.x - x), p: clamp(d / 130, 0, 1) };
  }
  update(dt: number, inp: Input) {
    this.banner.tick(inp.tapped || inp.pressed.size > 0);
    if (this.live) {
      for (let k = 0; k < 2; k++) step(this.st, dt / 2, (v) => v > 40 && sfx("knock"), () => sfx("drop"));
      if (moving(this.st)) return;
      this.live = false;
      const [a, b] = [this.left(0), this.left(1)];
      if (!b && a) {
        this.score += 100 * this.stage + a * 20;
        this.stage++;
        this.st = setup(5);
        this.turn = 0;
        this.banner.show(tr("이겼어요! {0}번째 상대", this.stage), 1.8);
        this.sel = 0;
        sfx("win");
        return;
      }
      if (!a) {
        this.score += (5 - b) * 10;
        this.over = true;
        return;
      }
      this.turn = this.turn === 0 ? 1 : 0;
      this.think = 0.7;
      this.plan = null;
      return;
    }
    if (this.turn === 1) {
      this.think -= dt;
      if (!this.plan) this.plan = aiFlick(this.st, 1, Math.min(0.96, 0.35 + this.stage * 0.11));
      if (this.think <= 0) this.shoot(this.plan);
      return;
    }
    const p = inp.pointer ? { x: inp.pointer.x - M, y: inp.pointer.y - M } : null;
    if (inp.tapped && p) {
      let bi = -1;
      let bd = 40;
      this.st.forEach((s, i) => {
        const d = dist(s.x, s.y, p.x, p.y);
        if (!s.out && s.side === 0 && d < bd) {
          bd = d;
          bi = i;
        }
      });
      this.keys = false;
      this.drag = bi >= 0 ? { i: bi, ...p } : null;
      if (this.drag) sfx("pick");
      return;
    }
    if (this.drag) {
      if (inp.pointer?.down && p) {
        this.drag.x = p.x;
        this.drag.y = p.y;
      } else {
        const f = this.aim(this.drag.x, this.drag.y);
        this.drag = null;
        if (f.p > 0.08) this.shoot(f);
      }
      return;
    }
    if (inp.left || inp.right || inp.up || inp.down || inp.pressed.has("x")) this.keys = true;
    const mine = this.st.map((s, i) => (!s.out && s.side === 0 ? i : -1)).filter((i) => i >= 0);
    if (!mine.includes(this.sel)) this.sel = mine[0];
    if (inp.pressed.has("x")) this.sel = mine[(mine.indexOf(this.sel) + 1) % mine.length];
    if (inp.left) this.ang -= 1.6 * dt;
    if (inp.right) this.ang += 1.6 * dt;
    if (inp.up) this.pow = clamp(this.pow + dt * 0.8, 0.15, 1);
    if (inp.down) this.pow = clamp(this.pow - dt * 0.8, 0.15, 1);
    if (this.keys && hitAction(inp)) this.shoot({ i: this.sel, a: this.ang, p: this.pow });
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#3b2a1a";
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.save();
    ctx.translate(M, M);
    ctx.fillStyle = "#1c120a";
    ctx.fillRect(6, 10, S, S);
    ctx.fillStyle = "#e0b060";
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = "rgba(60,35,10,.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 13; i++) {
      const p = 20 + i * 30;
      ctx.moveTo(p, 20);
      ctx.lineTo(p, S - 20);
      ctx.moveTo(20, p);
      ctx.lineTo(S - 20, p);
    }
    ctx.stroke();
    const f = this.drag ? this.aim(this.drag.x, this.drag.y) : this.keys && this.turn === 0 && !this.live ? { i: this.sel, a: this.ang, p: this.pow } : null;
    if (f && !this.st[f.i].out) {
      const s = this.st[f.i];
      ctx.strokeStyle = `hsl(${120 - f.p * 120} 90% 45%)`;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + Math.cos(f.a) * f.p * 130, s.y + Math.sin(f.a) * f.p * 130);
      ctx.stroke();
    }
    this.st.forEach((s, i) => {
      if (s.out) return;
      const g = ctx.createRadialGradient(s.x - 5, s.y - 6, 2, s.x, s.y, R);
      g.addColorStop(0, s.side === 0 ? "#777" : "#fff");
      g.addColorStop(1, s.side === 0 ? "#111" : "#c9c9c9");
      ctx.fillStyle = "rgba(0,0,0,.3)";
      ctx.beginPath();
      ctx.arc(s.x + 2, s.y + 4, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, R, 0, Math.PI * 2);
      ctx.fill();
      if (f?.i === i) {
        ctx.strokeStyle = "#ff5722";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    });
    if (this.banner.text) text(ctx, this.banner.text, S / 2, S / 2, 28, "#b71c1c", "center");
    ctx.restore();
    text(ctx, this.live ? "" : this.turn === 0 ? tr("내 차례 — 검은 돌을 뒤로 당겼다 놓으세요") : tr("상대가 노리는 중…"), this.width / 2, this.height - 26, 16, "#ffe0b2", "center");
  }
}
export default function Alkkagi({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new AlkkagiGame()} help={tr("내 검은 돌을 손가락이나 마우스로 뒤로 당겼다 놓으면 튕겨 나가요. 상대 흰 돌을 모두 판 밖으로 떨어뜨리세요! (키보드: X 돌 고르기, ←→ 방향, ↑↓ 힘, 스페이스 발사)")} />;
}
