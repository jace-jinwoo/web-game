"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { shuffle } from "../board/common";
import { Ready, SnackResult, press, ri, useRecord, useTimed } from "./common";
import { sfx } from "../play/sound";
import { gameKeyOk } from "../../lib/utils";

function make(level: number) {
  const ops = level < 5 ? ["+", "-"] : level < 12 ? ["+", "-", "×"] : ["+", "-", "×", "÷"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  const big = level < 5 ? 20 : level < 12 ? 50 : 99;
  let a = ri(2, big), b = ri(2, big), ans = 0;
  if (op === "+") ans = a + b;
  if (op === "-") {
    if (b > a) [a, b] = [b, a];
    ans = a - b;
  }
  if (op === "×") {
    a = ri(2, level < 12 ? 9 : 19);
    b = ri(2, 9);
    ans = a * b;
  }
  if (op === "÷") {
    b = ri(2, 9);
    ans = ri(2, 12);
    a = b * ans;
  }
  const opts = new Set([ans]);
  while (opts.size < 4) opts.add(Math.max(0, ans + ri(-10, 10) || ans + 1));
  return { text: `${a} ${op} ${b}`, ans, opts: shuffle([...opts]) };
}

export default function SpeedMath({ slug, name }: { slug: string; name: string }) {
  const t = useTimed(60);
  const [q, setQ] = useState(() => make(0));
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("");
  const sc = useRef(0);
  const { best, save, isNew } = useRecord(slug);
  useEffect(() => {
    if (t.phase === "over") save(sc.current);
  }, [t.phase, save]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const i = ["1", "2", "3", "4"].indexOf(e.key);
      if (i >= 0 && t.phase === "play" && !e.repeat && gameKeyOk(e)) answer(q.opts[i]);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  const start = () => {
    sc.current = 0;
    setScore(0);
    setQ(make(0));
    setMsg("");
    t.start();
  };
  const answer = (v: number) => {
    if (v === q.ans) {
      sc.current++;
      sfx("ok");
      setScore(sc.current);
      t.addTime(1);
      setMsg(tr("+1초"));
    } else {
      t.addTime(-3);
      sfx("bad");
      setMsg(tr("땡! {0} = {1} (-3초)", q.text, q.ans));
    }
    setQ(make(sc.current));
  };
  if (t.phase === "ready") return <Ready title={tr("스피드 암산")} desc={tr("60초 동안 계산 문제를 최대한 많이 맞히세요. 정답 +1초, 오답 -3초. 맞힐수록 어려워져요. (키보드 1~4)")} onStart={start} best={best} unit={tr("문제")} />;
  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">⏱️ <b>{t.left.toFixed(1)}</b></span>
        <span className="stat">{tr("정답")}{" "}<b>{score}</b></span>
      </div>
      <div className="panel big-num" style={{ textAlign: "center" }}>{q.text} = ?</div>
      <p className="muted small" role="status" style={{ margin: 0, textAlign: "center", minHeight: 20 }}>{msg}</p>
      <div className="quiz-opts" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {q.opts.map((o, i) => (
          <button key={`${q.text}-${o}`} type="button" className="quiz-opt" style={{ textAlign: "center", fontSize: 24 }} {...press(() => void (t.phase === "play" && answer(o)))}>
            {o}
          </button>
        ))}
      </div>
      {t.phase === "over" && <SnackResult name={name} slug={slug} score={score} unit={tr("문제")} best={best} isNew={isNew} onRetry={start} />}
    </div>
  );
}
