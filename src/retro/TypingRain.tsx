"use client";

import { tr, wordPack } from "../../lib/tr";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useBest } from "../../lib/useBest";
import { WORDS } from "../../lib/wordBank";
import { shuffle } from "../../lib/utils";
import Result from "../play/Result";
import { bgm, sfx } from "../play/sound";
import { LevelTabs, Stats, type LevelKey } from "../board/common";

/** [시작 속도(초당 %), 처음 나오는 간격(초)] */
const CFG: Record<LevelKey, [number, number]> = { easy: [6, 2.6], normal: [9, 2.0], hard: [13, 1.5] };
const BANK = wordPack()?.typing ?? WORDS.map((w) => w.answer);
const SAME = wordPack()?.lang === "en" ? (v: string) => v.toLowerCase() : (v: string) => v.normalize("NFC");
type Drop = { id: number; w: string; x: number; y: number; v: number; gold: boolean };

/** 산성비 타자: 떨어지는 낱말을 땅에 닿기 전에 입력해요 */
export default function TypingRain({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("easy");
  const [phase, setPhase] = useState<"ready" | "play" | "pause" | "over">("ready");
  const [, draw] = useState(0);
  const g = useRef({ drops: [] as Drop[], score: 0, hp: 10, done: 0, combo: 0, next: 0, t: 0, id: 0, typed: 0, bag: [] as string[] });
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const { best, submit } = useBest(`minigames:${slug}:${level}:best`, "max");

  const start = () => {
    g.current = { drops: [], score: 0, hp: 10, done: 0, combo: 0, next: 0, t: 0, id: 0, typed: 0, bag: [] };
    setInput("");
    setPhase("play");
    sfx("start");
    setTimeout(() => field.current?.focus({ preventScroll: true }), 0);
  };
  useEffect(() => {
    bgm.hold(phase === "pause" || phase === "over");
    if (phase !== "play") return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = g.current;
      const lv = 1 + Math.floor(s.done / 12);
      s.t += dt;
      s.next -= dt;
      if (s.next <= 0) {
        if (!s.bag.length) s.bag = shuffle(BANK);
        const w = s.bag.pop()!;
        // 화면에 같은 낱말이 둘 나오지 않게 해요
        if (!s.drops.some((d) => d.w === w)) {
          const half = w.length * (wordPack()?.lang === "en" ? 2 : 3.4);
          s.drops.push({ id: s.id++, w, x: half + 2 + Math.random() * (96 - half * 2), y: -4, v: CFG[level][0] * (0.8 + Math.random() * 0.4) * (1 + (lv - 1) * 0.12), gold: Math.random() < 0.08 });
          s.next = Math.max(0.7, CFG[level][1] * Math.pow(0.93, lv - 1));
        }
      }
      for (const d of s.drops) d.y += d.v * dt;
      const fell = s.drops.filter((d) => d.y >= 92);
      if (fell.length) {
        s.hp -= fell.length;
        s.combo = 0;
        s.drops = s.drops.filter((d) => d.y < 92);
        sfx("splash");
      }
      if (s.hp <= 0) {
        s.hp = 0;
        submit(s.score);
        setPhase("over");
        return;
      }
      draw((n) => n + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const away = () => setPhase((p) => (p === "play" ? "pause" : p));
    const vis = () => document.hidden && away();
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("blur", away);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("blur", away);
    };
  }, [phase, level, submit]);

  const enter = (e: FormEvent) => {
    e.preventDefault();
    const s = g.current;
    const v = SAME(input.trim());
    setInput("");
    if (!v || phase !== "play") return;
    // 같은 낱말이면 가장 아래 것을 지워요
    const hit = s.drops.filter((d) => d.w === v).sort((a, b) => b.y - a.y)[0];
    if (!hit) {
      s.combo = 0;
      sfx("bad");
      setShake(true);
      setTimeout(() => setShake(false), 250);
      return;
    }
    s.drops = s.drops.filter((d) => d !== hit);
    s.combo++;
    s.done++;
    s.typed += v.length;
    s.score += v.length * 10 + Math.min(50, s.combo * 2) + (hit.gold ? 50 : 0);
    if (hit.gold) s.hp = Math.min(10, s.hp + 1);
    sfx(hit.gold ? "power" : "pop");
  };
  const s = g.current;
  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); setPhase("ready"); g.current.drops = []; }} />
      <Stats items={[[tr("점수"), s.score.toLocaleString()], [tr("체력"), "💚".repeat(Math.ceil(s.hp / 2)) || "-"], [tr("단계"), 1 + Math.floor(s.done / 12)], [tr("연속"), s.combo], [tr("최고"), best?.toLocaleString() ?? "-"]]} />
      <div style={{ position: "relative", height: "min(52vh, 420px)", minHeight: 260, borderRadius: 16, overflow: "hidden", border: "1px solid var(--line)", background: "linear-gradient(#37474f, #1b2a33 80%)" }} aria-label={tr("낱말이 떨어지는 화면")}>
        {s.drops.map((d) => (
          <span key={d.id} style={{ position: "absolute", left: `${d.x}%`, top: `${d.y}%`, transform: "translateX(-50%)", fontWeight: 800, fontSize: "clamp(15px,4.4vw,20px)", whiteSpace: "nowrap", color: d.gold ? "#ffd54f" : d.y > 68 ? "#ff8a80" : "#e0f7fa", textShadow: "0 1px 3px #000" }}>
            {d.w}
          </span>
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "8%", background: "linear-gradient(#7cb342, #33691e)" }} />
        {phase !== "play" && (
          <div className="cg-overlay" style={{ position: "absolute" }}>
            {phase === "ready" && (
              <>
                <p>{tr("떨어지는 낱말을 땅에 닿기 전에 입력하고 Enter! 노란 낱말은 보너스 점수와 체력을 줘요.")}</p>
                <button type="button" className="btn primary" onClick={start}>{tr("▶ 시작하기")}</button>
              </>
            )}
            {phase === "pause" && (
              <>
                <p>{tr("일시정지")}</p>
                <button type="button" className="btn primary" onClick={() => { setPhase("play"); field.current?.focus({ preventScroll: true }); }}>{tr("▶ 계속하기")}</button>
              </>
            )}
            {phase === "over" && (
              <Result title={best === s.score && s.score > 0 ? tr("🏆 최고 기록!") : tr("게임 끝")} onRetry={start} share={{ text: tr("{0} {1}점! 낱말 {2}개를 막아 냈어요", name, s.score.toLocaleString(), s.done), path: `/${slug}` }}>
                <p style={{ margin: 0 }}>{tr("{0}점 · 낱말 {1}개 · 분당 {2}글자", s.score.toLocaleString(), s.done, Math.round((s.typed / Math.max(1, s.t)) * 60))}</p>
              </Result>
            )}
          </div>
        )}
      </div>
      <form className={`row ${shake ? "shake" : ""}`} onSubmit={enter}>
        <input ref={field} className="field" value={input} onChange={(e) => { setInput(e.target.value); sfx("type"); }} placeholder={tr("낱말을 입력하고 Enter")} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label={tr("낱말 입력")} disabled={phase !== "play"} />
        <button className="btn primary" type="submit" disabled={phase !== "play"}>{tr("입력")}</button>
      </form>
    </div>
  );
}
