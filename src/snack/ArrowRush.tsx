"use client";

import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, useRecord, useTimed } from "./common";

const DIRS = ["↑", "→", "↓", "←"];
const KEYS: Record<string, number> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
const make = (score: number) => ({ d: Math.floor(Math.random() * 4), rev: score > 5 && Math.random() < 0.35 });

export default function ArrowRush({ slug, name }: { slug: string; name: string }) {
  const t = useTimed(30);
  const [q, setQ] = useState(() => make(0));
  const [score, setScore] = useState(0);
  const [bad, setBad] = useState(false);
  const sc = useRef(0);
  const { best, save, isNew } = useRecord(slug);
  useEffect(() => {
    if (t.phase === "over") save(sc.current);
  }, [t.phase, save]);
  const answer = (d: number) => {
    const want = q.rev ? (q.d + 2) % 4 : q.d;
    if (d === want) {
      sc.current++;
      setScore(sc.current);
    } else {
      t.addTime(-2);
      setBad(true);
      setTimeout(() => setBad(false), 150);
    }
    setQ(make(sc.current));
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (KEYS[e.key] === undefined || t.phase !== "play") return;
      e.preventDefault();
      answer(KEYS[e.key]);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  const start = () => {
    sc.current = 0;
    setScore(0);
    setQ(make(0));
    t.start();
  };
  if (t.phase === "ready") return <Ready title="화살표 반응" desc={<>화살표 방향을 누르세요. <b style={{ color: "#e53935" }}>빨간 화살표</b>는 <b>반대</b> 방향! 틀리면 2초 감점.</>} onStart={start} best={best} unit="개" />;
  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">⏱️ <b>{t.left.toFixed(1)}</b></span>
        <span className="stat">점수 <b>{score}</b></span>
      </div>
      <div className="panel" style={{ textAlign: "center", fontSize: "clamp(80px,24vw,140px)", lineHeight: 1.1, color: q.rev ? "#e53935" : "#1e88e5", background: bad ? "rgba(255,107,129,.2)" : undefined }} aria-live="polite">
        {DIRS[q.d]}
      </div>
      <div className="pad-grid" style={{ maxWidth: 240 }}>
        <span />
        <button type="button" className="btn" onPointerDown={() => answer(0)}>↑</button>
        <span />
        <button type="button" className="btn" onPointerDown={() => answer(3)}>←</button>
        <button type="button" className="btn" onPointerDown={() => answer(2)}>↓</button>
        <button type="button" className="btn" onPointerDown={() => answer(1)}>→</button>
      </div>
      {t.phase === "over" && <SnackResult name={name} slug={slug} score={score} unit="개" best={best} isNew={isNew} onRetry={start} />}
    </div>
  );
}
