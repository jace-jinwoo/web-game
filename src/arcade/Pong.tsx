"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { clamp, roundRect, text } from "./util";

const WIN = 7;
export class Pong implements ArcadeGame {
  width = 400;
  height = 600;
  score = 0;
  over = false;
  me = 0;
  ai = 0;
  px = 200;
  ax = 200;
  bx = 200;
  by = 300;
  vx = 0;
  vy = 0;
  wait = 1;
  rally = 0;
  constructor() {
    this.serve(1);
  }
  hud() {
    return tr("나 {0} : {1} 컴퓨터 ({2}점 선승)", this.me, this.ai, WIN);
  }
  result() {
    return this.me >= WIN ? { title: tr("🎉 승리!"), win: true } : { title: tr("😢 패배"), win: false };
  }
  serve(toward: number) {
    this.bx = 200;
    this.by = 300;
    const a = (Math.random() - 0.5) * 0.8;
    const sp = 300;
    this.vx = Math.sin(a) * sp;
    this.vy = Math.cos(a) * sp * toward;
    this.wait = 0.8;
    this.rally = 0;
  }
  update(dt: number, inp: Input) {
    if (inp.left) this.px -= 420 * dt;
    if (inp.right) this.px += 420 * dt;
    if (inp.pointer) this.px += clamp(inp.pointer.x - this.px, -700 * dt, 700 * dt);
    this.px = clamp(this.px, 40, this.width - 40);
    // 컴퓨터: 점점 빨라지지만 완벽하지 않게
    const aiSpeed = 230 + this.me * 18;
    const target = this.vy < 0 ? this.bx : 200;
    this.ax += clamp(target - this.ax, -aiSpeed * dt, aiSpeed * dt);
    this.ax = clamp(this.ax, 40, this.width - 40);
    if (this.wait > 0) {
      this.wait -= dt;
      return;
    }
    this.bx += this.vx * dt;
    this.by += this.vy * dt;
    if (this.bx < 8 || this.bx > this.width - 8) {
      this.vx *= -1;
      this.bx = clamp(this.bx, 8, this.width - 8);
    }
    const hit = (padX: number, padY: number, dirY: number) => {
      if (Math.abs(this.by - padY) < 12 && Math.abs(this.bx - padX) < 46 && Math.sign(this.vy) === -dirY) {
        const off = (this.bx - padX) / 46;
        const sp = Math.min(720, Math.hypot(this.vx, this.vy) * 1.05);
        const ang = off * 1.0;
        this.vx = Math.sin(ang) * sp;
        this.vy = Math.cos(ang) * sp * dirY;
        this.rally++;
        sfx("knock");
      }
    };
    hit(this.px, this.height - 40, -1);
    hit(this.ax, 40, 1);
    if (this.by < -10) {
      this.me++;
      sfx("coin");
      this.score += 100 + this.rally * 5;
      this.serve(1);
    } else if (this.by > this.height + 10) {
      this.ai++;
      sfx("bad");
      this.serve(-1);
    }
    if (this.me >= WIN) {
      this.score += 500;
      this.over = true;
    }
    if (this.ai >= WIN) this.over = true;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#0d3b2e";
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.lineTo(400, 300);
    ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, String(this.ai), 370, 260, 30, "rgba(255,255,255,0.35)", "center");
    text(ctx, String(this.me), 370, 340, 30, "rgba(255,255,255,0.35)", "center");
    roundRect(ctx, this.ax - 40, 34, 80, 12, 6, "#ff8a80");
    roundRect(ctx, this.px - 40, this.height - 46, 80, 12, 6, "#80d8ff");
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(this.bx, this.by, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}
export default function PongGame({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new Pong()} help={tr("← → 키나 마우스·손가락으로 아래쪽 라켓을 움직여 컴퓨터와 탁구 대결! 라켓 가장자리로 치면 공이 비스듬히 날아가요. 7점 먼저 내면 승리.")} />;
}
