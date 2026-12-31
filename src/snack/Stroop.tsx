"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, press, useRecord, useTimed } from "./common";
import { sfx } from "../play/sound";
import { gameKeyOk } from "../../lib/utils";

const C = [
  [tr("빨강"), "#e53935"],
  [tr("파랑"), "#1e88e5"],
  [tr("초록"), "#43a047"],
  [tr("노랑"), "#fdd835"],
] as const;
const make = () => {
  const w = Math.floor(Math.random() * 4);
  let c = Math.floor(Math.random() * 4);
  if (Math.random() < 0.75) while (c === w) c = Math.floor(Math.random() * 4);
  return { w, c };
};

export default function Stroop({ slug, name }: { slug: string; name: string }) {
  const t = useTimed(30);
  const [q, setQ] = useState(make);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [flash, setFlash] = useState<"ok" | "ng" | null>(null);
  const sc = useRef(0);
  const { best, save, isNew } = useRecord(slug);
  useEffect(() => {
    if (t.phase === "over") save(sc.current);
  }, [t.phase, save]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const i = ["1", "2", "3", "4"].indexOf(e.key);
      if (i >= 0 && t.phase === "play" && !e.repeat && gameKeyOk(e)) answer(i);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const start = () => {
    sc.current = 0;
    setScore(0);
    setMiss(0);
    setQ(make());
    t.start();
  };
  const answer = (i: number) => {
    if (i === q.c) {
      sc.current++;
      sfx("ok");
      setScore(sc.current);
      setFlash("ok");
    } else {
      setMiss((m) => m + 1);
      t.addTime(-2);
      sfx("bad");
      setFlash("ng");
    }
    setTimeout(() => setFlash(null), 120);
    setQ(make());
  };
  if (t.phase === "ready") return <Ready title={tr("색깔 낱말 (스트룹)")} desc={<>{tr("글자의")}{" "}<b>{tr("뜻")}</b>{tr("이 아니라")}{" "}<b>{tr("글자 색")}</b>{tr("을 고르세요. 틀리면 2초 감점! (키보드 1~4)")}</>} onStart={start} best={best} unit={tr("개")} />;
  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">⏱️ <b>{t.left.toFixed(1)}</b></span>
        <span className="stat">{tr("정답")}{" "}<b>{score}</b></span>
        <span className="stat">{tr("오답")}{" "}<b>{miss}</b></span>
      </div>
      <div className="panel" style={{ textAlign: "center", fontSize: "clamp(48px,14vw,84px)", fontWeight: 900, color: C[q.c][1], background: flash === "ok" ? "rgba(56,211,159,.15)" : flash === "ng" ? "rgba(255,107,129,.2)" : undefined, textShadow: "0 0 1px #000" }} aria-live="polite">
        {C[q.w][0]}
      </div>
      <div className="quiz-opts" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {C.map(([n, col], i) => (
          <button key={n} type="button" className="quiz-opt" {...press(() => void (t.phase === "play" && answer(i)))} style={{ textAlign: "center", borderColor: col, borderWidth: 3 }}>
            {i + 1}. {n}
          </button>
        ))}
      </div>
      {t.phase === "over" && <SnackResult name={name} slug={slug} score={score} unit={tr("개")} best={best} isNew={isNew} onRetry={start} />}
    </div>
  );
}
