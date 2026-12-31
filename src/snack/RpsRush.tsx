"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, press, useRecord, useTimed } from "./common";
import { sfx } from "../play/sound";
import { gameKeyOk } from "../../lib/utils";

const H = ["✊", "✌️", "🖐️"]; // 바위 가위 보
const NAME = [tr("바위"), tr("가위"), tr("보")];
const make = () => ({ cpu: Math.floor(Math.random() * 3), goal: (["win", "lose", "draw"] as const)[Math.floor(Math.random() * 3)] });
// i 가 j 를 이기려면: 바위>가위, 가위>보, 보>바위
const beats = (i: number, j: number) => (i + 1) % 3 === j;

export default function RpsRush({ slug, name }: { slug: string; name: string }) {
  const t = useTimed(30);
  const [q, setQ] = useState(make);
  const [score, setScore] = useState(0);
  const [bad, setBad] = useState(false);
  const sc = useRef(0);
  const { best, save, isNew } = useRecord(slug);
  useEffect(() => {
    if (t.phase === "over") save(sc.current);
  }, [t.phase, save]);
  const answer = (i: number) => {
    const ok = q.goal === "win" ? beats(i, q.cpu) : q.goal === "lose" ? beats(q.cpu, i) : i === q.cpu;
    if (ok) {
      sc.current++;
      sfx("ok");
      setScore(sc.current);
    } else {
      t.addTime(-2);
      sfx("bad");
      setBad(true);
      setTimeout(() => setBad(false), 150);
    }
    setQ(make());
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const i = ["1", "2", "3"].indexOf(e.key);
      if (i >= 0 && t.phase === "play" && !e.repeat && gameKeyOk(e)) answer(i);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  const start = () => {
    sc.current = 0;
    setScore(0);
    setQ(make());
    t.start();
  };
  if (t.phase === "ready") return <Ready title={tr("가위바위보 순발력")} desc={tr("컴퓨터 손과 지시(이겨라·져라·비겨라)를 보고 맞는 손을 빨리 고르세요. 틀리면 2초 감점. (키보드 1~3)")} onStart={start} best={best} unit={tr("개")} />;
  const label = { win: [tr("이겨라!"), "#1e88e5"], lose: [tr("져라!"), "#e53935"], draw: [tr("비겨라!"), "#8e24aa"] }[q.goal];
  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">⏱️ <b>{t.left.toFixed(1)}</b></span>
        <span className="stat">{tr("점수")}{" "}<b>{score}</b></span>
      </div>
      <div className="panel" style={{ textAlign: "center", background: bad ? "rgba(255,107,129,.2)" : undefined }} aria-live="polite">
        <div style={{ fontSize: 72 }}>{H[q.cpu]}</div>
        <div style={{ fontSize: 30, fontWeight: 900, color: label[1] }}>{label[0]}</div>
      </div>
      <div className="quiz-opts" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        {H.map((h, i) => (
          <button key={i} type="button" className="quiz-opt" style={{ textAlign: "center", fontSize: 40 }} {...press(() => void (t.phase === "play" && answer(i)))} aria-label={NAME[i]}>
            {h}
          </button>
        ))}
      </div>
      {t.phase === "over" && <SnackResult name={name} slug={slug} score={score} unit={tr("개")} best={best} isNew={isNew} onRetry={start} />}
    </div>
  );
}
