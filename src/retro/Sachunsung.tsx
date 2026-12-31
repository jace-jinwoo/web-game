"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { sfx } from "../play/sound";
import { LevelTabs, Stats, type LevelKey } from "../board/common";
import { findPair, makeSachun, path, shuffleSachun, type SGrid } from "./sachun";

const CFG: Record<LevelKey, [number, number, number, number]> = { easy: [6, 6, 9, 120], normal: [8, 8, 16, 200], hard: [8, 10, 24, 240] };
const PIC = ["", "🍎", "🍇", "🍉", "🍌", "🍒", "🥝", "🌽", "🍄", "🌻", "🌵", "🐶", "🐱", "🐼", "🦊", "🐸", "🐧", "🐙", "🦋", "🚗", "⛵", "🎈", "🎲", "🎸", "⏰"];

export default function Sachunsung({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("easy");
  const [g, setG] = useState<SGrid | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [line, setLine] = useState<number[] | null>(null);
  const [hint, setHint] = useState<number[]>([]);
  const [left, setLeft] = useState(0);
  const [state, setState] = useState<"play" | "win" | "lose">("play");
  const [msg, setMsg] = useState("");
  const [score, setScore] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { best, submit } = useBest(`minigames:${slug}:${level}:best`, "max");

  const reset = (lv: LevelKey = level) => {
    if (timer.current) clearTimeout(timer.current);
    const [c, r, k, t] = CFG[lv];
    setG(makeSachun(c, r, k));
    setSel(null);
    setLine(null);
    setHint([]);
    setLeft(t);
    setState("play");
    setMsg("");
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    reset();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (state !== "play" || !g) return;
    const id = setInterval(() => !document.hidden && setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [state, g]);
  useEffect(() => {
    if (g && state === "play" && left <= 0) setState("lose");
  }, [left, g, state]);
  if (!g) return <div className="game-loading">{tr("그림 놓는 중…")}</div>;

  const remain = g.t.filter(Boolean).length;
  const tap = (i: number) => {
    if (state !== "play" || !g.t[i]) return;
    if (sel === null || sel === i) {
      sfx("pick");
      return setSel(sel === i ? null : i);
    }
    const p = path(g, sel, i);
    if (!p) {
      sfx("bad");
      return setSel(i);
    }
    sfx("ok");
    let n: SGrid = { ...g, t: g.t.slice() };
    n.t[sel] = n.t[i] = 0;
    setSel(null);
    setHint([]);
    setLine(p);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLine(null), 260);
    if (!n.t.some(Boolean)) {
      const s = 1000 + left * 10;
      setScore(s);
      submit(s);
      setState("win");
    } else if (!findPair(n)) {
      n = shuffleSachun(n);
      setMsg(tr("이을 수 있는 짝이 없어 자동으로 섞었어요"));
    } else setMsg("");
    setG(n);
  };
  const giveHint = () => {
    const p = findPair(g);
    if (!p || state !== "play") return;
    setHint(p);
    setLeft((l) => Math.max(1, l - 10));
  };
  const cx = (i: number) => (i % g.w) + 0.5;
  const cy = (i: number) => Math.floor(i / g.w) + 0.5;

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(k); }} />
      <Stats items={[["⏱️", tr("{0}초", left)], [tr("남은 그림"), remain], [tr("최고"), best ?? "-"]]} />
      <p className="muted small" role="status" style={{ margin: 0 }}>{msg || tr("같은 그림 두 장을 눌러요. 두 번까지 꺾인 선으로 이을 수 있어야 사라져요.")}</p>
      <div style={{ position: "relative", maxWidth: 460, width: "100%", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${g.w}, 1fr)` }}>
          {g.t.map((v, i) =>
            v ? (
              <button key={i} type="button" onClick={() => tap(i)} aria-label={tr("{0} 그림", PIC[v])} aria-pressed={sel === i} style={{ aspectRatio: "1", padding: 0, border: "1px solid #b99b6b", borderBottomWidth: 4, borderRadius: 6, background: sel === i ? "#ffd54f" : hint.includes(i) ? "#a5d6a7" : "#fff8e7", fontSize: "clamp(16px,5.6vw,30px)", lineHeight: 1, cursor: "pointer" }}>
                {PIC[v]}
              </button>
            ) : (
              <span key={i} style={{ aspectRatio: "1" }} />
            ),
          )}
        </div>
        {line && (
          <svg viewBox={`0 0 ${g.w} ${g.h}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} aria-hidden>
            <polyline points={line.map((i) => `${cx(i)},${cy(i)}`).join(" ")} fill="none" stroke="#ff5252" strokeWidth={0.12} strokeLinejoin="round" />
          </svg>
        )}
      </div>
      {state === "play" ? (
        <div className="row" style={{ justifyContent: "center" }}>
          <button type="button" className="btn small" onClick={giveHint}>{tr("💡 힌트 (-10초)")}</button>
          <button type="button" className="btn small" onClick={() => { setG(shuffleSachun(g)); setSel(null); setHint([]); setLeft((l) => Math.max(1, l - 10)); sfx("flip"); }}>{tr("🔀 섞기 (-10초)")}</button>
          <button type="button" className="btn small" onClick={() => reset()}>{tr("새 판")}</button>
        </div>
      ) : (
        <Result title={state === "win" ? tr("🎉 모두 없앴어요!") : tr("😢 시간이 다 됐어요")} onRetry={() => reset()} share={state === "win" ? { text: tr("{0} {1}점!", name, score.toLocaleString()), path: `/${slug}` } : undefined}>
          <p style={{ margin: 0 }}>{state === "win" ? tr("{0}점 (남은 시간 {1}초)", score.toLocaleString(), left) : tr("{0}장 남았어요", remain)}</p>
        </Result>
      )}
    </div>
  );
}
