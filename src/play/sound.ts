/**
 * 게임 소리 엔진: 음원 파일 없이 브라우저(Web Audio)에서 직접 만들어 내요.
 * - 효과음 sfx("coin"), 배경음악 bgm.start(slug)
 * - 배경음악은 게임마다 다른 씨앗(slug)으로 만든 자작 멜로디라 저작권 걱정이 없고, 내려받을 파일도 없어요.
 * - 브라우저 정책에 따라 사용자가 게임을 처음 누르거나 키를 눌렀을 때부터 소리가 나요.
 * - 서버·테스트(Node)에서는 아무 일도 하지 않아요.
 */
import { mulberry32 } from "../../lib/rng";

export type SfxName =
  | "tap" | "move" | "place" | "flip" | "pick" | "ok" | "bad" | "coin" | "jump" | "shoot" | "hit" | "boom" | "power"
  | "win" | "lose" | "end" | "clear" | "level" | "drop" | "tick" | "pop" | "splash" | "swing" | "knock" | "eat" | "type" | "start" | "hurt" | "engine";

const KEY = "minigames:sound";
type Prefs = { bgm: boolean; sfx: boolean };
let prefs: Prefs = { bgm: true, sfx: true };
let loaded = false;
const listeners = new Set<() => void>();

export function getSoundPrefs(): Prefs {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      const v = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
      if (v && typeof v === "object") prefs = { bgm: v.bgm !== false, sfx: v.sfx !== false };
    } catch {
      /* 무시 */
    }
  }
  return prefs;
}
export function setSoundPrefs(next: Partial<Prefs>) {
  prefs = { ...getSoundPrefs(), ...next };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    /* 무시 */
  }
  if (prefs.bgm) bgm.sync();
  else bgm.silence();
  listeners.forEach((f) => f());
}
export function onSoundPrefs(f: () => void) {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}

let ctx: AudioContext | null = null;
let sfxBus: GainNode;
let bgmBus: GainNode;
let noiseBuf: AudioBuffer;

/** 사용자가 누른 순간에 불러야 소리가 켜져요 */
export function unlockAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const out = ctx.createDynamicsCompressor();
      out.connect(ctx.destination);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.5;
      sfxBus.connect(out);
      bgmBus = ctx.createGain();
      bgmBus.gain.value = 0;
      bgmBus.connect(out);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== "running" && !document.hidden) void ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}
export function suspendAudio(off: boolean) {
  if (!ctx) return;
  void (off ? ctx.suspend() : ctx.resume()).catch(() => {});
}

function tone(bus: GainNode, wave: OscillatorType, f0: number, f1: number, at: number, dur: number, vol: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = wave;
  o.frequency.setValueAtTime(f0, at);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(bus);
  o.start(at);
  o.stop(at + dur + 0.02);
}
function noise(bus: GainNode, at: number, dur: number, vol: number, freq: number, type: BiquadFilterType = "lowpass") {
  if (!ctx) return;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  s.connect(f).connect(g).connect(bus);
  s.start(at, 0, Math.min(0.5, dur));
}

const seq = (wave: OscillatorType, fs: number[], step: number, vol: number, dur = step * 1.4) => (t: number) => fs.forEach((f, i) => tone(sfxBus, wave, f, f, t + i * step, dur, vol));
const SFX: Record<SfxName, (t: number) => void> = {
  tap: (t) => tone(sfxBus, "triangle", 660, 520, t, 0.05, 0.22),
  move: (t) => tone(sfxBus, "square", 220, 260, t, 0.04, 0.09),
  place: (t) => {
    tone(sfxBus, "triangle", 320, 140, t, 0.09, 0.5);
    noise(sfxBus, t, 0.04, 0.25, 2400);
  },
  flip: (t) => noise(sfxBus, t, 0.07, 0.35, 3200, "bandpass"),
  pick: (t) => tone(sfxBus, "triangle", 440, 620, t, 0.06, 0.25),
  ok: seq("triangle", [659, 988], 0.07, 0.35),
  bad: (t) => tone(sfxBus, "sawtooth", 190, 120, t, 0.2, 0.18),
  coin: seq("square", [988, 1319], 0.06, 0.13, 0.12),
  jump: (t) => tone(sfxBus, "square", 280, 640, t, 0.13, 0.13),
  shoot: (t) => tone(sfxBus, "square", 900, 220, t, 0.09, 0.07),
  hit: (t) => {
    noise(sfxBus, t, 0.1, 0.45, 1400);
    tone(sfxBus, "square", 200, 80, t, 0.09, 0.16);
  },
  boom: (t) => {
    noise(sfxBus, t, 0.42, 0.8, 700);
    tone(sfxBus, "sine", 130, 38, t, 0.38, 0.6);
  },
  power: seq("square", [523, 659, 784, 1047], 0.05, 0.12, 0.1),
  win: seq("square", [523, 659, 784, 1047, 784, 1047], 0.1, 0.15, 0.2),
  lose: seq("triangle", [440, 392, 330, 262], 0.15, 0.35, 0.24),
  end: seq("triangle", [523, 440, 523], 0.12, 0.3, 0.2),
  clear: seq("triangle", [523, 698, 880], 0.06, 0.35, 0.16),
  level: seq("square", [392, 523, 659, 784], 0.07, 0.14, 0.14),
  drop: (t) => tone(sfxBus, "triangle", 240, 70, t, 0.12, 0.5),
  tick: (t) => tone(sfxBus, "square", 1200, 1200, t, 0.025, 0.07),
  pop: (t) => tone(sfxBus, "sine", 420, 980, t, 0.08, 0.4),
  splash: (t) => {
    noise(sfxBus, t, 0.35, 0.6, 1800, "bandpass");
    tone(sfxBus, "sine", 500, 120, t, 0.25, 0.25);
  },
  swing: (t) => noise(sfxBus, t, 0.09, 0.25, 1800, "highpass"),
  knock: (t) => {
    tone(sfxBus, "sine", 900, 380, t, 0.06, 0.6);
    noise(sfxBus, t, 0.025, 0.4, 4000);
  },
  eat: (t) => tone(sfxBus, "square", 480, 300, t, 0.05, 0.1),
  type: (t) => noise(sfxBus, t, 0.025, 0.25, 3500, "highpass"),
  start: seq("square", [392, 523, 784], 0.08, 0.13, 0.14),
  hurt: (t) => tone(sfxBus, "sawtooth", 420, 90, t, 0.28, 0.2),
  engine: (t) => tone(sfxBus, "sawtooth", 90, 180, t, 0.2, 0.08),
};

const lastAt = new Map<string, number>();
let lastAny = 0;
export function sfx(name: SfxName) {
  if (typeof window === "undefined" || !ctx || !getSoundPrefs().sfx) return;
  const now = performance.now();
  lastAny = now;
  if (now - (lastAt.get(name) ?? -999) < 45) return; // 같은 소리가 한꺼번에 겹치면 시끄러워서 한 번만
  lastAt.set(name, now);
  try {
    SFX[name](ctx.currentTime + 0.001);
  } catch {
    /* 소리 때문에 게임이 멈추면 안 돼요 */
  }
}
/** 최근(ms) 안에 효과음이 났는지 — 버튼 기본음이 겹치지 않게 할 때 써요 */
export const sfxWithin = (ms: number) => performance.now() - lastAny < ms;
/** 음높이를 직접 정하는 짧은 음 (리듬 게임·색깔 순서 기억) */
export function note(freq: number, dur = 0.18, wave: OscillatorType = "triangle", vol = 0.35) {
  if (!ctx || !getSoundPrefs().sfx) return;
  lastAny = performance.now();
  tone(sfxBus, wave, freq, freq, ctx.currentTime + 0.001, dur, vol);
}
export function drum(kind: "kick" | "snare" | "hat") {
  if (!ctx || !getSoundPrefs().sfx) return;
  drumTo(sfxBus, kind, ctx.currentTime + 0.001, 1);
}
function drumTo(bus: GainNode, kind: "kick" | "snare" | "hat", t: number, v: number) {
  if (kind === "kick") tone(bus, "sine", 140, 42, t, 0.14, 0.7 * v);
  else if (kind === "snare") noise(bus, t, 0.1, 0.32 * v, 1800, "bandpass");
  else noise(bus, t, 0.03, 0.12 * v, 7000, "highpass");
}

// ---------- 배경음악 ----------
export type Mood = { bpm: number; root: number; scale: number[]; prog: number[][]; lead: OscillatorType; drums: 0 | 1 | 2; rest: number; vol: number; arp: boolean };
const MAJ = [0, 2, 4, 5, 7, 9, 11];
const MIN = [0, 2, 3, 5, 7, 8, 10];
const PENTA = [0, 2, 4, 7, 9]; // 5음계
export const MOODS = {
  arcade: { bpm: 138, root: 57, scale: MIN, prog: [[0, 5, 2, 6], [0, 3, 5, 4]], lead: "square", drums: 2, rest: 0.2, vol: 0.9, arp: true },
  battle: { bpm: 150, root: 52, scale: MIN, prog: [[0, 0, 5, 6], [0, 5, 3, 4]], lead: "sawtooth", drums: 2, rest: 0.15, vol: 0.8, arp: true },
  space: { bpm: 112, root: 50, scale: MIN, prog: [[0, 5, 3, 6], [0, 2, 5, 4]], lead: "square", drums: 1, rest: 0.35, vol: 0.85, arp: true },
  cute: { bpm: 124, root: 60, scale: MAJ, prog: [[0, 4, 5, 3], [0, 3, 0, 4]], lead: "square", drums: 1, rest: 0.25, vol: 0.8, arp: false },
  calm: { bpm: 76, root: 55, scale: MAJ, prog: [[0, 5, 3, 4], [0, 2, 3, 4]], lead: "triangle", drums: 0, rest: 0.5, vol: 1, arp: false },
  tense: { bpm: 92, root: 50, scale: MIN, prog: [[0, 0, 3, 4], [0, 5, 0, 4]], lead: "triangle", drums: 1, rest: 0.5, vol: 1, arp: false },
  quiz: { bpm: 108, root: 58, scale: MAJ, prog: [[0, 3, 4, 4], [0, 5, 3, 4]], lead: "triangle", drums: 1, rest: 0.4, vol: 0.9, arp: false },
  korean: { bpm: 84, root: 57, scale: PENTA, prog: [[0, 3, 1, 0], [0, 2, 3, 0]], lead: "triangle", drums: 0, rest: 0.4, vol: 1, arp: false },
  quest: { bpm: 104, root: 55, scale: MAJ, prog: [[0, 4, 5, 3], [0, 5, 1, 4]], lead: "square", drums: 1, rest: 0.3, vol: 0.75, arp: true },
  rush: { bpm: 156, root: 60, scale: MAJ, prog: [[0, 5, 3, 4], [0, 3, 4, 4]], lead: "square", drums: 2, rest: 0.2, vol: 0.75, arp: true },
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;

const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const deg = (m: Mood, d: number) => {
  const n = m.scale.length;
  const o = Math.floor(d / n);
  return m.root + m.scale[((d % n) + n) % n] + o * 12;
};

/** 8마디(마디당 8분음표 8개) 멜로디를 만들어요. 같은 게임은 늘 같은 곡이에요. */
export function compose(seed: number, m: Mood) {
  const r = mulberry32(seed);
  const progA = m.prog[0];
  const progB = m.prog[1];
  const chords = [...progA, ...progB];
  const motif = () => Array.from({ length: 8 }, (_, i) => (r() < m.rest && i % 4 !== 0 ? null : Math.floor(r() * 5) - 1 + (i % 4 === 0 ? 0 : Math.floor(r() * 3) - 1)));
  const A = motif();
  const B = motif();
  const C = motif();
  const bars = [A, B, A, C, A, B, C, [0, null, 2, null, 4, null, null, null]];
  const lead: (number | null)[] = [];
  bars.forEach((bar, b) =>
    bar.forEach((d, i) => {
      if (d === null) return lead.push(null);
      const chordTone = [0, 2, 4, 7][Math.min(3, Math.max(0, Math.round(d)))];
      return lead.push(deg(m, chords[b] + (i % 2 === 0 ? chordTone : d)) + 12);
    }),
  );
  return { lead, chords };
}

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

class Bgm {
  private song: ReturnType<typeof compose> | null = null;
  private mood: Mood = MOODS.calm;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private nextAt = 0;
  private held = false;
  private want = false;

  /** 곡을 정하고 (켜져 있으면) 재생해요 */
  start(slug: string, mood: MoodName) {
    this.mood = MOODS[mood];
    this.song = compose(hash(slug), this.mood);
    this.step = 0;
    this.want = true;
    this.held = false;
    this.sync();
  }
  /** 일시정지·결과 화면에서는 잠깐 멈춰요 */
  hold(on: boolean) {
    this.held = on;
    this.sync();
  }
  stop() {
    this.want = false;
    this.song = null;
    this.silence();
  }
  sync() {
    if (!ctx || !this.song || !this.want || this.held || !getSoundPrefs().bgm) return this.silence();
    if (this.timer) return;
    bgmBus.gain.cancelScheduledValues(ctx.currentTime);
    bgmBus.gain.setTargetAtTime(0.16 * this.mood.vol, ctx.currentTime, 0.25);
    this.nextAt = ctx.currentTime + 0.08;
    this.timer = setInterval(() => this.pump(), 90);
    this.pump();
  }
  silence() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (ctx && bgmBus) {
      bgmBus.gain.cancelScheduledValues(ctx.currentTime);
      bgmBus.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    }
  }
  private pump() {
    if (!ctx || !this.song || ctx.state !== "running") return;
    const len = 60 / this.mood.bpm / 2;
    if (this.nextAt < ctx.currentTime) this.nextAt = ctx.currentTime + 0.02; // 탭이 쉬었다 돌아오면 밀린 음을 한꺼번에 내지 않아요
    while (this.nextAt < ctx.currentTime + 0.35) {
      this.playStep(this.step, this.nextAt, len);
      this.step = (this.step + 1) % 64;
      this.nextAt += len;
    }
  }
  private playStep(s: number, t: number, len: number) {
    const m = this.mood;
    const { lead, chords } = this.song!;
    const bar = Math.floor(s / 8);
    const i = s % 8;
    const c = chords[bar];
    const n = lead[s];
    if (n !== null) tone(bgmBus, m.lead, freq(n), freq(n), t, len * (m.drums ? 0.9 : 2.2), m.lead === "triangle" ? 0.55 : 0.24);
    if (i === 0 || i === 4 || (m.drums === 2 && i % 2 === 0)) {
      const b = deg(m, c + (i === 4 ? 4 % m.scale.length : 0)) - 24;
      tone(bgmBus, "triangle", freq(b), freq(b), t, len * (m.drums ? 1.6 : 3.6), 0.75);
    }
    if (m.arp) {
      const a = deg(m, c + [0, 2, 4, 2][i % 4]);
      tone(bgmBus, "square", freq(a), freq(a), t, len * 0.5, 0.07);
    } else if (i === 0) {
      for (const k of [0, 2, 4]) tone(bgmBus, "sine", freq(deg(m, c + k)), freq(deg(m, c + k)), t, len * 7, 0.14);
    }
    if (m.drums) {
      if (i % 4 === 0) drumTo(bgmBus, "kick", t, 0.9);
      if (i % 4 === 2) drumTo(bgmBus, "snare", t, 0.8);
      if (m.drums === 2 || i % 2 === 1) drumTo(bgmBus, "hat", t, 0.8);
    }
  }
}
export const bgm = new Bgm();
