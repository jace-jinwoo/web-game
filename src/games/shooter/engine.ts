import { sfx } from "../../play/sound";

export const W = 400;
export const H = 600;

export type Status = "ready" | "play" | "over";
export type Hud = { score: number; lives: number; wave: number; power: number; status: Status };

type Bullet = { x: number; y: number; vx: number; vy: number };
type EnemyKind = "grunt" | "zig" | "tank" | "boss";
type Enemy = {
  kind: EnemyKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  r: number;
  t: number;
  baseX: number;
  fire: number;
  hit: number;
};
type Pickup = { x: number; y: number; kind: "power" | "heart" };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };

const PLAYER_R = 14;
const INVULN_MS = 1600;

/** 비행기 슈팅 엔진: 이동·발사·충돌·웨이브 진행을 담당해요. (화면 없이도 돌릴 수 있어요) */
export class ShooterEngine {
  px = W / 2;
  py = H - 70;
  targetX = W / 2;
  targetY = H - 70;
  keyX = 0;
  keyY = 0;
  bullets: Bullet[] = [];
  enemyBullets: Bullet[] = [];
  enemies: Enemy[] = [];
  pickups: Pickup[] = [];
  sparks: Spark[] = [];
  stars: { x: number; y: number; s: number }[];
  score = 0;
  lives = 3;
  wave = 0;
  power = 1;
  status: Status = "ready";
  fireCd = 0;
  invuln = 0;
  waveDelay = 0;
  spawnQueue: { at: number; kind: EnemyKind; x: number }[] = [];
  clock = 0;
  /** 게임 오버가 된 시각(ms). 끝나자마자 연타로 바로 재시작되는 것을 막아요. */
  endedAt = 0;
  onChange: ((h: Hud) => void) | null = null;
  rand: () => number;

  constructor(rand: () => number = Math.random) {
    this.rand = rand;
    this.stars = Array.from({ length: 50 }, () => ({ x: rand() * W, y: rand() * H, s: 0.5 + rand() * 1.8 }));
  }

  hud(): Hud {
    return { score: this.score, lives: this.lives, wave: this.wave, power: this.power, status: this.status };
  }
  private emit() {
    this.onChange?.(this.hud());
  }

  canRestart(): boolean {
    return this.status !== "over" || Date.now() - this.endedAt > 700;
  }

  start() {
    this.bullets = [];
    this.enemyBullets = [];
    this.enemies = [];
    this.pickups = [];
    this.sparks = [];
    this.spawnQueue = [];
    this.score = 0;
    this.lives = 3;
    this.wave = 0;
    this.power = 1;
    this.px = this.targetX = W / 2;
    this.py = this.targetY = H - 70;
    this.invuln = INVULN_MS;
    this.fireCd = 0;
    this.clock = 0;
    this.waveDelay = 600;
    this.status = "play";
    sfx("start");
    this.emit();
  }

  setTarget(x: number, y: number) {
    this.targetX = Math.max(PLAYER_R, Math.min(W - PLAYER_R, x));
    this.targetY = Math.max(PLAYER_R, Math.min(H - PLAYER_R, y));
  }

  /** 웨이브 번호에 맞춰 적 출현 계획을 세운다 */
  private planWave() {
    this.wave += 1;
    const w = this.wave;
    const q: { at: number; kind: EnemyKind; x: number }[] = [];
    if (w % 5 === 0) {
      q.push({ at: 0, kind: "boss", x: W / 2 });
      for (let i = 0; i < 4; i++) q.push({ at: 2000 + i * 900, kind: "grunt", x: 60 + this.rand() * (W - 120) });
    } else {
      const n = Math.min(6 + w * 2, 24);
      for (let i = 0; i < n; i++) {
        const roll = this.rand();
        const kind: EnemyKind = w >= 3 && roll < 0.2 ? "tank" : w >= 2 && roll < 0.55 ? "zig" : "grunt";
        q.push({ at: i * Math.max(350, 800 - w * 40), kind, x: 40 + this.rand() * (W - 80) });
      }
    }
    this.spawnQueue = q;
    this.clock = 0;
    this.emit();
  }

  private spawn(kind: EnemyKind, x: number) {
    const w = this.wave;
    const base = { x, baseX: x, y: -30, t: 0, hit: 0, fire: 800 + this.rand() * 1500 };
    if (kind === "boss") {
      const hp = 40 + w * 6;
      this.enemies.push({ ...base, kind, hp, maxHp: hp, r: 44, y: -60 });
    } else if (kind === "tank") {
      const hp = 6 + Math.floor(w / 2);
      this.enemies.push({ ...base, kind, hp, maxHp: hp, r: 22 });
    } else if (kind === "zig") {
      this.enemies.push({ ...base, kind, hp: 2, maxHp: 2, r: 16 });
    } else {
      this.enemies.push({ ...base, kind, hp: 1 + (w >= 6 ? 1 : 0), maxHp: 1 + (w >= 6 ? 1 : 0), r: 15 });
    }
  }

  private burst(x: number, y: number, color: string, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = this.rand() * Math.PI * 2;
      const sp = 40 + this.rand() * 140;
      this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 400 + this.rand() * 300, color });
    }
  }

  private shoot() {
    const p = this.power;
    const sp = -620;
    const mk = (dx: number, vx: number) => this.bullets.push({ x: this.px + dx, y: this.py - 16, vx, vy: sp });
    if (p === 1) mk(0, 0);
    else if (p === 2) {
      mk(-8, 0);
      mk(8, 0);
    } else if (p === 3) {
      mk(0, 0);
      mk(-10, -90);
      mk(10, 90);
    } else {
      mk(-8, 0);
      mk(8, 0);
      mk(-14, -140);
      mk(14, 140);
    }
  }

  private hurtPlayer() {
    if (this.invuln > 0) return;
    this.lives -= 1;
    sfx("boom");
    this.power = Math.max(1, this.power - 1);
    this.burst(this.px, this.py, "#7c9cff", 18);
    this.enemyBullets = [];
    if (this.lives <= 0) {
      this.status = "over";
      sfx("end");
      this.endedAt = Date.now();
    } else {
      this.invuln = INVULN_MS;
    }
    this.emit();
  }

  tick(dtMs: number) {
    const dtm = Math.min(dtMs, 50);
    const dt = dtm / 1000;

    for (const s of this.stars) {
      s.y += (30 + s.s * 40) * dt;
      if (s.y > H) {
        s.y = 0;
        s.x = this.rand() * W;
      }
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dtm;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }
    if (this.status !== "play") return;

    // 이동: 포인터 목표를 따라가고, 키보드는 직접 이동
    if (this.keyX || this.keyY) {
      this.setTarget(this.px + this.keyX * 360 * dt, this.py + this.keyY * 360 * dt);
      this.px = this.targetX;
      this.py = this.targetY;
    } else {
      const k = 1 - Math.pow(0.0005, dt);
      this.px += (this.targetX - this.px) * k;
      this.py += (this.targetY - this.py) * k;
    }
    if (this.invuln > 0) this.invuln -= dtm;

    // 자동 발사
    this.fireCd -= dtm;
    if (this.fireCd <= 0) {
      this.shoot();
      this.fireCd = 180;
    }

    // 웨이브 진행
    this.clock += dtm;
    while (this.spawnQueue.length && this.spawnQueue[0].at <= this.clock) {
      const s = this.spawnQueue.shift() as { kind: EnemyKind; x: number };
      this.spawn(s.kind, s.x);
    }
    if (!this.spawnQueue.length && !this.enemies.length) {
      if (this.waveDelay > 0) this.waveDelay -= dtm;
      else {
        this.planWave();
        this.waveDelay = 1200;
      }
    }

    // 내 총알
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -20 || b.x < -20 || b.x > W + 20) this.bullets.splice(i, 1);
    }

    // 적
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.t += dtm;
      e.hit = Math.max(0, e.hit - dtm);
      if (e.kind === "boss") {
        if (e.y < 90) e.y += 50 * dt;
        e.x = e.baseX + Math.sin(e.t / 900) * (W / 2 - 70);
      } else if (e.kind === "zig") {
        e.y += 110 * dt;
        e.x = e.baseX + Math.sin(e.t / 350) * 60;
      } else if (e.kind === "tank") {
        e.y += 45 * dt;
      } else {
        e.y += (90 + this.wave * 4) * dt;
      }

      e.fire -= dtm;
      if (e.fire <= 0 && e.y > 0 && e.y < H - 160) {
        const interval = e.kind === "boss" ? 650 : e.kind === "tank" ? 1500 : 2400;
        e.fire = Math.max(500, interval - this.wave * 40) + this.rand() * 500;
        if (e.kind === "boss") {
          for (let k = -2; k <= 2; k++) this.enemyBullets.push({ x: e.x, y: e.y + e.r, vx: k * 55, vy: 190 });
        } else if (e.kind !== "grunt" || this.wave >= 2) {
          const dx = this.px - e.x;
          const dy = this.py - e.y;
          const d = Math.hypot(dx, dy) || 1;
          const sp = 170 + this.wave * 5;
          this.enemyBullets.push({ x: e.x, y: e.y + e.r, vx: (dx / d) * sp, vy: (dy / d) * sp });
        }
      }

      if (e.y > H + 40) {
        this.enemies.splice(i, 1);
        continue;
      }

      // 내 총알과 충돌
      let dead = false;
      for (let j = this.bullets.length - 1; j >= 0; j--) {
        const b = this.bullets[j];
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 4) {
          this.bullets.splice(j, 1);
          e.hp -= 1;
          e.hit = 80;
          if (e.hp <= 0) {
            dead = true;
            break;
          }
        }
      }
      if (dead) {
        this.enemies.splice(i, 1);
        sfx(e.kind === "boss" ? "boom" : "hit");
        this.score += e.kind === "boss" ? 500 : e.kind === "tank" ? 60 : e.kind === "zig" ? 30 : 15;
        this.burst(e.x, e.y, e.kind === "boss" ? "#ffd166" : "#ff9f43", e.kind === "boss" ? 40 : 12);
        const roll = this.rand();
        if (e.kind === "boss" || roll < 0.12) this.pickups.push({ x: e.x, y: e.y, kind: "power" });
        else if (roll < 0.17) this.pickups.push({ x: e.x, y: e.y, kind: "heart" });
        this.emit();
        continue;
      }

      // 몸통 박치기
      if (Math.hypot(this.px - e.x, this.py - e.y) < e.r + PLAYER_R - 4) {
        if (e.kind !== "boss") {
          this.enemies.splice(i, 1);
          this.burst(e.x, e.y, "#ff9f43", 10);
        }
        this.hurtPlayer();
        if (this.status !== "play") return;
      }
    }

    // 적 총알
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y > H + 20 || b.y < -20 || b.x < -20 || b.x > W + 20) {
        this.enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(b.x - this.px, b.y - this.py) < PLAYER_R - 2) {
        this.enemyBullets.splice(i, 1);
        const before = this.lives;
        this.hurtPlayer();
        if (this.status !== "play") return;
        if (this.lives !== before) break; // 맞으면 화면의 적 총알을 모두 지우므로 반복 중단
      }
    }

    // 아이템
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.y += 90 * dt;
      if (p.y > H + 20) {
        this.pickups.splice(i, 1);
        continue;
      }
      if (Math.hypot(p.x - this.px, p.y - this.py) < PLAYER_R + 12) {
        this.pickups.splice(i, 1);
        sfx("power");
        if (p.kind === "power") this.power = Math.min(4, this.power + 1);
        else this.lives = Math.min(5, this.lives + 1);
        this.score += 20;
        this.emit();
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#070a1f";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    for (const s of this.stars) {
      ctx.globalAlpha = 0.35 + s.s * 0.25;
      ctx.fillRect(s.x, s.y, s.s, s.s * 2);
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const p of this.pickups) {
      ctx.font = "24px sans-serif";
      ctx.fillText(p.kind === "power" ? "⭐" : "💖", p.x, p.y);
    }

    for (const e of this.enemies) {
      ctx.save();
      if (e.hit > 0) ctx.globalAlpha = 0.55;
      ctx.font = `${e.r * 2}px sans-serif`;
      ctx.fillText(e.kind === "boss" ? "👾" : e.kind === "tank" ? "🛸" : e.kind === "zig" ? "👽" : "🛰️", e.x, e.y);
      ctx.restore();
      if (e.maxHp > 2) {
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2, 4);
        ctx.fillStyle = e.kind === "boss" ? "#ffd166" : "#ff6b81";
        ctx.fillRect(e.x - e.r, e.y - e.r - 8, e.r * 2 * (e.hp / e.maxHp), 4);
      }
    }

    ctx.fillStyle = "#7cf0ff";
    for (const b of this.bullets) ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
    ctx.fillStyle = "#ff6b81";
    for (const b of this.enemyBullets) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / 700);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, 3, 3);
    }
    ctx.globalAlpha = 1;

    if (this.status === "play" || this.status === "ready") {
      const blink = this.invuln > 0 && Math.floor(this.invuln / 100) % 2 === 0;
      if (!blink) {
        ctx.fillStyle = "#7c9cff";
        ctx.beginPath();
        ctx.moveTo(this.px, this.py - 20);
        ctx.lineTo(this.px + 16, this.py + 16);
        ctx.lineTo(this.px, this.py + 8);
        ctx.lineTo(this.px - 16, this.py + 16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#e6ecff";
        ctx.beginPath();
        ctx.ellipse(this.px, this.py - 2, 4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(this.px - 3, this.py + 10, 6, 5 + Math.floor((this.clock / 60) % 3) * 2);
      }
    }
  }
}
