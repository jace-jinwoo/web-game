"use client";
import { tr } from "../../lib/tr";
import { useState } from "react";
import { mulberry32 } from "../../lib/rng";
import CanvasGame, { type ArcadeGame, type Input } from "../play/CanvasGame";
import { MOODS, compose, drum, note, sfx, type MoodName } from "../play/sound";
import { LevelTabs, type LevelKey } from "../board/common";
import { text } from "../arcade/util";
import { pressedDirs, type Dir4 } from "./util";

export const LANES: Dir4[] = ["left", "down", "up", "right"];
const COL = ["#ff5252", "#42a5f5", "#ffca28", "#66bb6a"];
const ARROW = ["◀", "▼", "▲", "▶"];
const HITY = 74;
const SONGS: { name: string; mood: MoodName; seed: number }[] = [
  { name: tr("네온 거리"), mood: "rush", seed: 11 },
  { name: tr("별빛 질주"), mood: "arcade", seed: 29 },
  { name: tr("솜사탕 행진"), mood: "cute", seed: 47 },
];
const LOOPS = 3;
export type Note = { t: number; lane: number; hit?: boolean; miss?: boolean };

/** 자작 멜로디에 맞춰 화살표 악보를 만들어요. 쉬움은 정박, 어려움은 8분음표와 동시 누르기까지 */
export function makeChart(song: number, level: LevelKey) {
  const s = SONGS[song];
  const m = MOODS[s.mood];
  const { lead, chords } = compose(s.seed, m);
  const len = 60 / m.bpm / 2;
  const r = mulberry32(s.seed * 7 + 1);
  const notes: Note[] = [];
  let prev = -1;
  for (let i = 0; i < 64 * LOOPS; i++) {
    const n = lead[i % 64];
    const on = i % 2 === 0;
    const want = level === "easy" ? i % 4 === 0 || (i % 4 === 2 && i >= 64 && r() < 0.35) : level === "normal" ? on || (n !== null && r() < 0.18) : on || (n !== null && r() < 0.55);
    if (!want || i % 32 === 31) continue;
    let lane = n === null ? Math.floor(r() * 4) : n % 4;
    if (lane === prev && r() < 0.7) lane = (lane + 1 + Math.floor(r() * 3)) % 4;
    prev = lane;
    notes.push({ t: 2 + i * len, lane });
    if (level === "hard" && i % 8 === 0 && r() < 0.5) notes.push({ t: 2 + i * len, lane: (lane + 2) % 4 });
  }
  return { notes, lead, chords, len, m, end: 2 + 64 * LOOPS * len + 1 };
}

export class Dance implements ArcadeGame {
  width = 360;
  height = 540;
  score = 0;
  over = false;
  t = 0;
  step = 0;
  combo = 0;
  maxCombo = 0;
  life = 100;
  perfect = 0;
  judge = { s: "", c: "#fff", t: 0 };
  flash = [0, 0, 0, 0];
  c: ReturnType<typeof makeChart>;
  constructor(
    public song: number,
    public level: LevelKey,
  ) {
    this.c = makeChart(song, level);
  }
  hud() {
    return tr("♪ {0} · 콤보 {1}", SONGS[this.song].name, this.combo);
  }
  result() {
    if (this.life <= 0) return { title: tr("😵 스텝이 꼬였어요"), win: false };
    const p = this.perfect / this.c.notes.length;
    return { title: tr("🎉 완주! {0} 등급", p > 0.9 ? "S" : p > 0.7 ? "A" : p > 0.5 ? "B" : "C"), win: true };
  }
  say(s: string, c: string) {
    this.judge = { s, c, t: 0.5 };
  }
  miss() {
    this.combo = 0;
    this.life = Math.max(0, this.life - (this.level === "easy" ? 4 : 5));
    this.say(tr("놓침"), "#ff8a80");
  }
  press(lane: number) {
    this.flash[lane] = 0.15;
    let best: Note | null = null;
    for (const n of this.c.notes) {
      if (n.hit || n.miss || n.lane !== lane) continue;
      const d = Math.abs(n.t - this.t);
      if (d < 0.14 && (!best || d < Math.abs(best.t - this.t))) best = n;
      if (n.t > this.t + 0.2) break;
    }
    if (!best) return;
    best.hit = true;
    const d = Math.abs(best.t - this.t);
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.life = Math.min(100, this.life + 1.2);
    const mult = 1 + Math.min(1, this.combo / 50);
    if (d < 0.055) {
      this.perfect++;
      this.score += 300 * mult;
      this.say(tr("완벽!"), "#fff59d");
    } else {
      this.score += 120 * mult;
      this.say(tr("좋아요"), "#a5d6a7");
    }
    drum("snare");
  }
  /** 음악도 같은 시계(t)로 직접 연주해서 화면과 소리가 어긋나지 않아요 */
  play(i: number) {
    const { lead, chords, m, len } = this.c;
    const f = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
    const k = i % 64;
    const n = lead[k];
    if (n !== null) note(f(n), len * 0.95, m.lead, 0.16);
    const b = m.root + m.scale[chords[Math.floor(k / 8)] % m.scale.length] - 24;
    if (k % 2 === 0) note(f(b), len * 1.5, "triangle", 0.45);
    if (k % 4 === 0) drum("kick");
    drum("hat");
  }
  update(dt: number, inp: Input) {
    this.t += dt;
    while (this.step < 64 * LOOPS && this.t >= 2 + this.step * this.c.len) this.play(this.step++);
    if (this.t < 2) {
      const left = Math.ceil(2 - this.t);
      if (left !== Math.ceil(2 - this.t + dt)) sfx("tick");
    }
    for (const d of pressedDirs(inp)) this.press(LANES.indexOf(d));
    if (inp.tapped && inp.pointer) this.press(Math.max(0, Math.min(3, Math.floor(inp.pointer.x / (this.width / 4)))));
    for (const n of this.c.notes) {
      if (n.t > this.t) break;
      if (!n.hit && !n.miss && this.t - n.t > 0.14) {
        n.miss = true;
        this.miss();
      }
    }
    this.judge.t = Math.max(0, this.judge.t - dt);
    this.flash = this.flash.map((v) => Math.max(0, v - dt));
    if (this.life <= 0 || this.t > this.c.end) {
      if (this.life > 0) this.score += this.maxCombo * 50;
      this.over = true;
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    const W = this.width;
    const L = W / 4;
    const beat = 1 - ((this.t / (this.c.len * 2)) % 1);
    ctx.fillStyle = `hsl(${260 + this.song * 40} 45% ${9 + beat * 5}%)`;
    ctx.fillRect(0, 0, W, this.height);
    const sp = this.level === "easy" ? 210 : this.level === "normal" ? 270 : 340;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = this.flash[i] ? `${COL[i]}44` : "rgba(255,255,255,.03)";
      ctx.fillRect(i * L + 3, 0, L - 6, this.height);
      ctx.strokeStyle = COL[i];
      ctx.lineWidth = this.flash[i] ? 5 : 2;
      ctx.beginPath();
      ctx.roundRect(i * L + 12, HITY - L / 2 + 12, L - 24, L - 24, 12);
      ctx.stroke();
      text(ctx, ARROW[i], i * L + L / 2, HITY + 1, 26, `${COL[i]}aa`, "center");
    }
    for (const n of this.c.notes) {
      if (n.hit) continue;
      const y = HITY + (n.t - this.t) * sp;
      if (y > this.height + 40) break;
      if (y < -40) continue;
      ctx.globalAlpha = n.miss ? 0.3 : 1;
      ctx.fillStyle = COL[n.lane];
      ctx.beginPath();
      ctx.roundRect(n.lane * L + 14, y - L / 2 + 14, L - 28, L - 28, 12);
      ctx.fill();
      text(ctx, ARROW[n.lane], n.lane * L + L / 2, y + 1, 28, "#fff", "center");
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "rgba(255,255,255,.2)";
    ctx.fillRect(10, 8, W - 20, 8);
    ctx.fillStyle = this.life > 30 ? "#69f0ae" : "#ff5252";
    ctx.fillRect(10, 8, ((W - 20) * this.life) / 100, 8);
    if (this.judge.t > 0) text(ctx, this.judge.s, W / 2, 250 - (0.5 - this.judge.t) * 20, 30, this.judge.c, "center");
    if (this.combo > 3) text(ctx, tr("{0} 콤보", this.combo), W / 2, 286, 20, "#fff", "center");
    if (this.t < 2) text(ctx, String(Math.ceil(2 - this.t)), W / 2, 200, 60, "#fff", "center");
  }
}
export default function DanceStep({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("easy");
  const [song, setSong] = useState(0);
  return (
    <div className="stack">
      <LevelTabs value={level} onChange={setLevel} />
      <div className="tabs" role="group" aria-label={tr("노래 고르기")} style={{ marginBottom: 0 }}>
        {SONGS.map((s, i) => (
          <button key={s.name} type="button" className={`tab ${song === i ? "on" : ""}`} aria-pressed={song === i} onClick={() => setSong(i)}>
            ♪ {s.name}
          </button>
        ))}
      </div>
      <CanvasGame
        key={`${level}${song}`}
        slug={slug}
        recordKey={`${slug}:${level}`}
        name={name}
        create={() => new Dance(song, level)}
        pad={[{ key: "left", label: "◀", aria: tr("왼쪽") }, { key: "down", label: "▼", aria: tr("아래") }, { key: "up", label: "▲", aria: tr("위") }, { key: "right", label: "▶", aria: tr("오른쪽") }]}
        help={tr("올라오는 화살표가 맨 위 네모와 겹치는 순간 같은 방향키(← ↓ ↑ →)를 누르세요. 스마트폰은 화면의 네 줄을 직접 눌러도 돼요. 효과음을 켜야 음악이 들려요!")}
      />
    </div>
  );
}
