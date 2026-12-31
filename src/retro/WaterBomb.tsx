"use client";
import { tr } from "../../lib/tr";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { sfx } from "../play/sound";
import { emoji, roundRect, text } from "../arcade/util";
import { Banner, D4, hitAction, padWith, type Dir4 } from "./util";

export const BW = 13;
export const BH = 11;
const C = 36;
const DIRS: Dir4[] = ["up", "down", "left", "right"];
type Bomb = { x: number; y: number; t: number; r: number; own: Unit };
type Unit = { x: number; y: number; tx: number; ty: number; face: string; bombs: number; range: number; speed: number; trapped: number; dead: boolean; me: boolean; plan: number[]; wait: number };
const idx = (x: number, y: number) => y * BW + x;

/** 물풍선 대작전: 물풍선으로 상자를 부수고 상대를 물방울에 가둬요 */
export class WaterBombGame implements ArcadeGame {
  width = BW * C;
  height = BH * C;
  score = 0;
  over = false;
  stage = 0;
  lives = 3;
  map: number[] = []; // 0 길 1 기둥 2 상자
  items = new Map<number, "🎈" | "💧" | "👟">();
  bombs: Bomb[] = [];
  water = new Map<number, number>();
  units: Unit[] = [];
  banner = new Banner("");
  end = 0;
  safe = 0;
  constructor() {
    this.next();
  }
  hud() {
    const m = this.units[0];
    return tr("{0}판 · {1} · 🎈{2} 💧{3}", this.stage, "❤️".repeat(Math.max(0, this.lives)), m.bombs, m.range);
  }
  unit(x: number, y: number, face: string, me: boolean): Unit {
    return { x, y, tx: x, ty: y, face, bombs: 1, range: 1, speed: me ? 4.6 : 2.4 + Math.min(1.6, this.stage * 0.2), trapped: 0, dead: false, me, plan: [], wait: 1 };
  }
  next() {
    this.stage++;
    this.map = Array(BW * BH).fill(0);
    const corner = (x: number, y: number) => (x < 2 || x > BW - 3) && (y < 2 || y > BH - 3);
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) this.map[idx(x, y)] = x % 2 && y % 2 ? 1 : !corner(x, y) && Math.random() < 0.62 ? 2 : 0;
    const old = this.units[0];
    const me = this.unit(0, 0, "🐣", true);
    if (old) Object.assign(me, { bombs: old.bombs, range: old.range, speed: old.speed });
    const foes = Math.min(3, 1 + Math.floor(this.stage / 2));
    const spots: [number, number][] = [[BW - 1, BH - 1], [BW - 1, 0], [0, BH - 1]];
    this.units = [me, ...spots.slice(0, foes).map(([x, y], i) => ({ ...this.unit(x, y, ["🦊", "🐸", "🐷"][i], false), range: 1 + Math.min(2, Math.floor(this.stage / 3)) }))];
    this.items.clear();
    this.bombs = [];
    this.water.clear();
    this.banner.show(tr("{0}판 시작!", this.stage), 1.5);
    this.end = 0;
    this.safe = 0;
  }
  free(x: number, y: number) {
    return x >= 0 && y >= 0 && x < BW && y < BH && !this.map[idx(x, y)] && !this.bombs.some((b) => b.x === x && b.y === y);
  }
  /** 물풍선이 터질 때 젖는 칸 */
  splash(b: { x: number; y: number; r: number }): number[] {
    const out = [idx(b.x, b.y)];
    for (const d of DIRS)
      for (let k = 1; k <= b.r; k++) {
        const x = b.x + D4[d][0] * k;
        const y = b.y + D4[d][1] * k;
        if (x < 0 || y < 0 || x >= BW || y >= BH || this.map[idx(x, y)] === 1) break;
        out.push(idx(x, y));
        if (this.map[idx(x, y)] === 2) break;
      }
    return out;
  }
  danger(extra?: Bomb): Set<number> {
    const s = new Set(this.water.keys());
    for (const b of extra ? [...this.bombs, extra] : this.bombs) for (const c of this.splash(b)) s.add(c);
    return s;
  }
  drop(u: Unit) {
    const x = Math.round(u.x);
    const y = Math.round(u.y);
    if (u.trapped || u.dead || this.bombs.filter((b) => b.own === u).length >= u.bombs || this.bombs.some((b) => b.x === x && b.y === y)) return false;
    this.bombs.push({ x, y, t: 2.4, r: u.range, own: u });
    if (u.me) sfx("place");
    return true;
  }
  /** 목표 조건을 만족하는 가장 가까운 칸까지의 길 */
  route(from: number, goal: (c: number) => boolean, avoid: Set<number>, blocked?: number): number[] | null {
    const prev = new Map<number, number>([[from, -1]]);
    const q = [from];
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      if (goal(c)) {
        const p: number[] = [];
        for (let k = c; k !== from; k = prev.get(k)!) p.unshift(k);
        return p;
      }
      for (const d of DIRS) {
        const x = (c % BW) + D4[d][0];
        const y = Math.floor(c / BW) + D4[d][1];
        const n = idx(x, y);
        if (!this.free(x, y) || n === blocked || prev.has(n) || (avoid.has(n) && !avoid.has(from))) continue;
        prev.set(n, c);
        q.push(n);
      }
    }
    return null;
  }
  think(u: Unit) {
    const here = idx(u.tx, u.ty);
    const bad = this.danger();
    if (bad.has(here)) {
      u.plan = this.route(here, (c) => !bad.has(c), new Set()) ?? [];
      return;
    }
    if (u.plan.length && !u.plan.some((c) => bad.has(c))) return;
    u.plan = [];
    if (u.wait > 0) return;
    // 상자나 상대가 물줄기에 닿고, 놓은 뒤 피할 곳이 있으면 물풍선을 놓아요
    const me = this.units[0];
    const b: Bomb = { x: u.tx, y: u.ty, t: 0, r: u.range, own: u };
    const wet = this.splash(b);
    const hits = wet.some((c) => this.map[c] === 2) || (!me.dead && wet.includes(idx(Math.round(me.x), Math.round(me.y))));
    if (hits && this.bombs.filter((k) => k.own === u).length < u.bombs) {
      const d = this.danger(b);
      const esc = this.route(here, (c) => !d.has(c), new Set(), here);
      if (esc && esc.length && esc.length <= 5) {
        this.drop(u);
        u.plan = esc;
        u.wait = Math.max(0.6, 2.4 - this.stage * 0.2);
        return;
      }
    }
    const mc = idx(Math.round(me.x), Math.round(me.y));
    const chase = Math.random() < 0.25 + this.stage * 0.07 ? this.route(here, (c) => c === mc, bad) : null;
    const box = chase ?? this.route(here, (c) => c !== here && (this.items.has(c) || this.splash({ x: c % BW, y: Math.floor(c / BW), r: u.range }).some((k) => this.map[k] === 2)), bad);
    u.plan = (box ?? []).slice(0, 4);
    if (!u.plan.length) {
      const opts = DIRS.map((d) => [u.tx + D4[d][0], u.ty + D4[d][1]]).filter(([x, y]) => this.free(x, y) && !bad.has(idx(x, y)));
      const o = opts[Math.floor(Math.random() * opts.length)];
      if (o) u.plan = [idx(o[0], o[1])];
    }
    u.wait = Math.max(u.wait, 0.15);
  }
  walk(u: Unit, dt: number, dir: [number, number] | null) {
    const sp = u.speed * dt;
    const dx = u.tx - u.x;
    const dy = u.ty - u.y;
    const d = Math.abs(dx) + Math.abs(dy);
    if (d > 0) {
      const m = Math.min(sp, d);
      u.x += Math.sign(dx) * Math.min(m, Math.abs(dx));
      u.y += Math.sign(dy) * Math.min(m, Math.abs(dy));
    }
    if (Math.abs(u.tx - u.x) + Math.abs(u.ty - u.y) < 0.001) {
      u.x = u.tx;
      u.y = u.ty;
      if (dir && this.free(u.tx + dir[0], u.ty + dir[1])) {
        u.tx += dir[0];
        u.ty += dir[1];
      }
    } else if (u.me && dir && dir[0] === -Math.sign(dx) && dir[1] === -Math.sign(dy)) {
      // 가던 길을 바로 되돌아갈 수 있게 해요
      const bx = u.tx + dir[0];
      const by = u.ty + dir[1];
      if (this.free(bx, by)) {
        u.tx = bx;
        u.ty = by;
      }
    }
  }
  update(dt: number, inp: Input) {
    this.banner.tick();
    this.safe = Math.max(0, this.safe - dt);
    const me = this.units[0];
    if (this.end > 0) {
      this.end -= dt;
      if (this.end <= 0) {
        if (me.dead) {
          this.lives--;
          if (this.lives <= 0) {
            this.over = true;
            return;
          }
          // 같은 판을 이어서: 시작 자리에서 잠깐 무적으로 다시 나와요
          Object.assign(me, { x: 0, y: 0, tx: 0, ty: 0, dead: false, trapped: 0 });
          this.safe = 2.5;
        } else {
          this.score += 300 * this.stage;
          sfx("level");
          this.next();
          return;
        }
      }
    }
    // 내 움직임
    let dir: [number, number] | null = inp.left ? [-1, 0] : inp.right ? [1, 0] : inp.up ? [0, -1] : inp.down ? [0, 1] : null;
    if (inp.pointer?.down) {
      const ox = inp.pointer.x / C - 0.5 - me.x;
      const oy = inp.pointer.y / C - 0.5 - me.y;
      if (Math.hypot(ox, oy) > 0.7) dir = Math.abs(ox) > Math.abs(oy) ? [Math.sign(ox), 0] : [0, Math.sign(oy)];
      else if (inp.tapped) this.drop(me);
    }
    if (!me.dead && !me.trapped) {
      this.walk(me, dt, dir);
      if (hitAction(inp)) this.drop(me);
    }
    for (const u of this.units.slice(1)) {
      if (u.dead || u.trapped) continue;
      u.wait -= dt;
      if (u.x === u.tx && u.y === u.ty) this.think(u);
      let d: [number, number] | null = null;
      if (u.plan.length && u.x === u.tx && u.y === u.ty) {
        const n = u.plan[0];
        d = [(n % BW) - u.tx, Math.floor(n / BW) - u.ty];
        if (this.free(n % BW, Math.floor(n / BW)) && Math.abs(d[0]) + Math.abs(d[1]) === 1) u.plan.shift();
        else {
          u.plan = [];
          d = null;
        }
      }
      this.walk(u, dt, d);
    }
    // 물풍선
    for (const b of this.bombs) b.t -= dt;
    for (let again = true; again; ) {
      again = false;
      for (const b of this.bombs) {
        const c = idx(b.x, b.y);
        if (b.t > 0 && !this.water.has(c)) continue;
        this.bombs = this.bombs.filter((k) => k !== b);
        sfx("splash");
        for (const w of this.splash(b)) {
          this.water.set(w, 0.45);
          this.items.delete(w);
          if (this.map[w] === 2) {
            this.map[w] = 0;
            if (b.own.me) this.score += 10;
            if (Math.random() < 0.34) this.items.set(w, (["🎈", "💧", "👟"] as const)[Math.floor(Math.random() * 3)]);
          }
        }
        again = true;
        break;
      }
    }
    for (const u of this.units) {
      if (u.dead) continue;
      const c = idx(Math.round(u.x), Math.round(u.y));
      const it = this.items.get(c);
      if (it && !u.trapped) {
        this.items.delete(c);
        if (it === "🎈") u.bombs = Math.min(6, u.bombs + 1);
        if (it === "💧") u.range = Math.min(7, u.range + 1);
        if (it === "👟") u.speed = Math.min(8, u.speed + 0.5);
        if (u.me) {
          this.score += 20;
          sfx("power");
        }
      }
      if (this.water.has(c) && !u.trapped && !(u.me && this.safe > 0)) {
        u.trapped = 2.2;
        sfx("pop");
      }
      if (u.trapped) {
        u.trapped -= dt;
        // 물방울에 갇힌 상대는 몸으로 부딪혀 바로 터뜨릴 수 있어요
        const touch = this.units.some((o) => o !== u && !o.dead && !o.trapped && o.me !== u.me && Math.hypot(o.x - u.x, o.y - u.y) < 0.7);
        if (u.trapped <= 0 || touch) {
          u.dead = true;
          sfx(u.me ? "hurt" : "coin");
          if (!u.me) this.score += 100;
        }
      }
    }
    for (const [k, v] of this.water) v - dt <= 0 ? this.water.delete(k) : this.water.set(k, v - dt);
    if (this.end <= 0 && (me.dead || this.units.slice(1).every((u) => u.dead))) this.end = 0.9;
  }
  draw(ctx: CanvasRenderingContext2D) {
    for (let y = 0; y < BH; y++)
      for (let x = 0; x < BW; x++) {
        ctx.fillStyle = (x + y) % 2 ? "#b7e4a0" : "#c5ecb0";
        ctx.fillRect(x * C, y * C, C, C);
        const m = this.map[idx(x, y)];
        if (m === 1) {
          roundRect(ctx, x * C + 1, y * C + 1, C - 2, C - 2, 8, "#5c6bc0");
          roundRect(ctx, x * C + 5, y * C + 4, C - 10, C - 16, 6, "#7986cb");
        } else if (m === 2) {
          roundRect(ctx, x * C + 2, y * C + 2, C - 4, C - 4, 6, "#e0a458");
          ctx.strokeStyle = "#a8692a";
          ctx.lineWidth = 2;
          ctx.strokeRect(x * C + 8, y * C + 8, C - 16, C - 16);
        }
      }
    for (const [c, it] of this.items) {
      roundRect(ctx, (c % BW) * C + 4, Math.floor(c / BW) * C + 4, C - 8, C - 8, 8, "rgba(255,255,255,.75)");
      emoji(ctx, it, (c % BW) * C + C / 2, Math.floor(c / BW) * C + C / 2 + 1, 20);
    }
    for (const c of this.water.keys()) roundRect(ctx, (c % BW) * C + 1, Math.floor(c / BW) * C + 1, C - 2, C - 2, 10, "rgba(41,182,246,.75)");
    for (const b of this.bombs) {
      const s = 13 + Math.sin(b.t * 12) * 2;
      const x = b.x * C + C / 2;
      const y = b.y * C + C / 2;
      ctx.fillStyle = "#1e88e5";
      ctx.beginPath();
      ctx.arc(x, y, s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath();
      ctx.arc(x - 4, y - 5, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const u of this.units) {
      if (u.dead) continue;
      const x = u.x * C + C / 2;
      const y = u.y * C + C / 2;
      if (u.me && this.safe > 0 && Math.floor(this.safe * 8) % 2) continue;
      emoji(ctx, u.face, x, y, 28);
      if (u.trapped) {
        ctx.fillStyle = "rgba(129,212,250,.55)";
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    if (this.banner.text) text(ctx, this.banner.text, this.width / 2, this.height / 2, 34, "#d81b60", "center");
  }
}
export default function WaterBomb({ slug, name }: { slug: string; name: string }) {
  return <CanvasGame slug={slug} name={name} create={() => new WaterBombGame()} pad={padWith("🎈", tr("물풍선 놓기"))} help={tr("방향키로 움직이고 스페이스로 물풍선을 놓아요. 상자를 부숴 🎈개수 💧길이 👟속도 아이템을 모으고, 상대를 물방울에 가두세요. 내 물줄기도 조심!")} />;
}
