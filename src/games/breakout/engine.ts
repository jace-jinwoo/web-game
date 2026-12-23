import { sfx } from "../../play/sound";

export const W = 480;
export const H = 640;

const PAD_W = 84;
const PAD_H = 14;
const PAD_Y = H - 46;
const BALL_R = 8;
const COLS = 10;
const BRICK_W = W / COLS;
const BRICK_H = 24;
const TOP = 70;
const COLORS = ["#ff6b81", "#ff9f43", "#ffd166", "#3ddc97", "#4dabf7", "#b583ff"];

export type Status = "ready" | "play" | "over" | "clear";
export type Brick = { c: number; r: number; hp: number; color: string };
export type Hud = { score: number; lives: number; level: number; status: Status; bricks: number };

/** 시간 계산과 충돌만 담당하는 벽돌깨기 엔진 (화면 없이도 돌릴 수 있어요) */
export class BreakoutEngine {
  paddleX = W / 2;
  ballX = W / 2;
  ballY = PAD_Y - BALL_R - 1;
  vx = 0;
  vy = 0;
  bricks: Brick[] = [];
  score = 0;
  lives = 3;
  level = 1;
  status: Status = "ready";
  keyDir = 0;
  /** 게임 오버가 된 시각(ms). 끝나자마자 연타로 바로 재시작되는 것을 막아요. */
  endedAt = 0;
  onChange: ((h: Hud) => void) | null = null;
  rand: () => number;

  constructor(rand: () => number = Math.random) {
    this.rand = rand;
    this.buildLevel(1);
  }

  hud(): Hud {
    return { score: this.score, lives: this.lives, level: this.level, status: this.status, bricks: this.bricks.length };
  }
  private emit() {
    this.onChange?.(this.hud());
  }

  buildLevel(level: number) {
    this.level = level;
    const rows = Math.min(4 + level, 8);
    const bricks: Brick[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < COLS; c++) {
        // 레벨이 오를수록 구멍 패턴이 달라지고, 윗줄은 두 번 때려야 해요
        if (level % 3 === 2 && (c + r) % 4 === 3) continue;
        if (level % 3 === 0 && r % 2 === 1 && c % 3 === 1) continue;
        const hp = level >= 2 && r < Math.floor(level / 2) ? 2 : 1;
        bricks.push({ c, r, hp, color: COLORS[r % COLORS.length] });
      }
    }
    this.bricks = bricks;
    this.resetBall();
  }

  resetBall() {
    this.status = "ready";
    this.vx = 0;
    this.vy = 0;
    this.ballX = this.paddleX;
    this.ballY = PAD_Y - BALL_R - 1;
    this.emit();
  }

  canRestart(): boolean {
    return this.status !== "over" || Date.now() - this.endedAt > 700;
  }

  newGame() {
    this.score = 0;
    this.lives = 3;
    this.paddleX = W / 2;
    this.buildLevel(1);
  }

  nextLevel() {
    this.buildLevel(this.level + 1);
  }

  setPaddle(x: number) {
    this.paddleX = Math.max(PAD_W / 2, Math.min(W - PAD_W / 2, x));
    if (this.status === "ready") this.ballX = this.paddleX;
  }

  launch() {
    if (this.status !== "ready") return;
    const speed = this.speed();
    const ang = (-Math.PI / 2) + (this.rand() - 0.5) * 0.6;
    this.vx = Math.cos(ang) * speed;
    this.vy = Math.sin(ang) * speed;
    this.status = "play";
    sfx("shoot");
    this.emit();
  }

  private speed() {
    return 330 + (this.level - 1) * 28;
  }

  tick(dtMs: number) {
    const dt = Math.min(dtMs, 50) / 1000;
    if (this.keyDir) this.setPaddle(this.paddleX + this.keyDir * 520 * dt);
    if (this.status !== "play") return;

    // 한 번에 너무 멀리 가지 않도록 잘게 쪼개서 이동
    const steps = Math.max(1, Math.ceil((Math.hypot(this.vx, this.vy) * dt) / 4));
    for (let s = 0; s < steps && this.status === "play"; s++) this.step(dt / steps);
  }

  private step(dt: number) {
    this.ballX += this.vx * dt;
    this.ballY += this.vy * dt;

    if (this.ballX < BALL_R) {
      this.ballX = BALL_R;
      this.vx = Math.abs(this.vx);
    } else if (this.ballX > W - BALL_R) {
      this.ballX = W - BALL_R;
      this.vx = -Math.abs(this.vx);
    }
    if (this.ballY < BALL_R) {
      this.ballY = BALL_R;
      this.vy = Math.abs(this.vy);
    }

    // 패들
    if (
      this.vy > 0 &&
      this.ballY + BALL_R >= PAD_Y &&
      this.ballY + BALL_R <= PAD_Y + PAD_H + 10 &&
      Math.abs(this.ballX - this.paddleX) <= PAD_W / 2 + BALL_R
    ) {
      const hit = (this.ballX - this.paddleX) / (PAD_W / 2); // -1 ~ 1
      // 패들 가운데로 받아도 같은 자리만 오가지 않도록 아주 조금 흔들어요
      const ang = (-Math.PI / 2) + Math.max(-1, Math.min(1, hit)) * (Math.PI / 3) + (this.rand() - 0.5) * 0.12;
      const speed = Math.min(Math.hypot(this.vx, this.vy) * 1.005, this.speed() * 1.6);
      this.vx = Math.cos(ang) * speed;
      this.vy = Math.sin(ang) * speed;
      this.ballY = PAD_Y - BALL_R;
      sfx("knock");
    }

    // 벽돌
    for (let i = 0; i < this.bricks.length; i++) {
      const b = this.bricks[i];
      const bx = b.c * BRICK_W;
      const by = TOP + b.r * BRICK_H;
      const nx = Math.max(bx, Math.min(this.ballX, bx + BRICK_W));
      const ny = Math.max(by, Math.min(this.ballY, by + BRICK_H));
      const dx = this.ballX - nx;
      const dy = this.ballY - ny;
      if (dx * dx + dy * dy > BALL_R * BALL_R) continue;

      // 더 얕게 파고든 축으로 튕긴다
      const overlapX = BALL_R - Math.abs(dx);
      const overlapY = BALL_R - Math.abs(dy);
      if (dx === 0 && dy === 0) {
        this.vy = -this.vy;
      } else if (overlapX < overlapY && dx !== 0) {
        this.vx = dx > 0 ? Math.abs(this.vx) : -Math.abs(this.vx);
        this.ballX += dx > 0 ? overlapX : -overlapX;
      } else {
        this.vy = dy > 0 ? Math.abs(this.vy) : -Math.abs(this.vy);
        this.ballY += dy > 0 ? overlapY : -overlapY;
      }
      b.hp -= 1;
      sfx(b.hp <= 0 ? "hit" : "place");
      if (b.hp <= 0) {
        this.bricks.splice(i, 1);
        this.score += 10 * (this.level + (6 - Math.min(b.r, 5)));
      } else {
        this.score += 5;
      }
      this.emit();
      if (!this.bricks.length) {
        this.status = "clear";
        sfx("level");
        this.emit();
      }
      return;
    }

    // 바닥
    if (this.ballY - BALL_R > H) {
      this.lives -= 1;
      sfx(this.lives <= 0 ? "end" : "hurt");
      if (this.lives <= 0) {
        this.status = "over";
        this.endedAt = Date.now();
        this.emit();
      } else this.resetBall();
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0b0e26";
    ctx.fillRect(0, 0, W, H);

    for (const b of this.bricks) {
      const x = b.c * BRICK_W;
      const y = TOP + b.r * BRICK_H;
      ctx.fillStyle = b.color;
      ctx.fillRect(x + 2, y + 2, BRICK_W - 4, BRICK_H - 4);
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.fillRect(x + 2, y + 2, BRICK_W - 4, 5);
      if (b.hp > 1) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 3, y + 3, BRICK_W - 6, BRICK_H - 6);
      }
    }

    ctx.fillStyle = "#7c9cff";
    ctx.beginPath();
    ctx.roundRect(this.paddleX - PAD_W / 2, PAD_Y, PAD_W, PAD_H, 7);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(this.ballX, this.ballY, BALL_R, 0, Math.PI * 2);
    ctx.fill();
  }
}
