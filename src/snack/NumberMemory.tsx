"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import { Ready, SnackResult, useRecord } from "./common";
import { sfx } from "../play/sound";

const make = (n: number) => Array.from({ length: n }, (_, i) => (i === 0 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10))).join("");

export default function NumberMemory({ slug, name }: { slug: string; name: string }) {
  const [len, setLen] = useState(3);
  const [num, setNum] = useState("");
  const [phase, setPhase] = useState<"ready" | "show" | "input" | "over">("ready");
  const [input, setInput] = useState("");
  const [bar, setBar] = useState(100);
  const { best, save, isNew } = useRecord(slug);

  const show = (n: number) => {
    setNum(make(n));
    setInput("");
    setPhase("show");
    setBar(100);
  };
  useEffect(() => {
    if (phase !== "show") return;
    const total = 1000 + len * 600;
    const t0 = Date.now();
    const id = setInterval(() => {
      const p = 100 - ((Date.now() - t0) / total) * 100;
      setBar(p);
      if (p <= 0) {
        clearInterval(id);
        setPhase("input");
      }
    }, 50);
    return () => clearInterval(id);
  }, [phase, len]);
  const start = () => {
    setLen(3);
    show(3);
  };
  const submit = () => {
    if (input === num) {
      sfx("ok");
      setLen(len + 1);
      show(len + 1);
    } else {
      setPhase("over");
      save(len - 1);
    }
  };
  if (phase === "ready") return <Ready title={tr("숫자 기억력")} desc={tr("잠깐 보이는 숫자를 기억했다가 입력하세요. 맞히면 한 자리씩 늘어나요. 보통 사람은 7자리 안팎이에요.")} onStart={start} best={best} unit={tr("자리")} />;
  return (
    <div className="stack" style={{ alignItems: "center" }}>
      <p className="muted" style={{ margin: 0 }}>{tr("{0}자리", len)}</p>
      {phase === "show" && (
        <>
          <div className="big-num" style={{ letterSpacing: 4, wordBreak: "break-all", textAlign: "center" }}>{num}</div>
          <div className="quiz-bar" style={{ width: "100%", maxWidth: 320 }}><div style={{ width: `${bar}%`, height: "100%", background: "var(--accent)" }} /></div>
        </>
      )}
      {phase === "input" && (
        <form className="stack" style={{ alignItems: "center" }} onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <input inputMode="numeric" autoFocus value={input} onChange={(e) => setInput(e.target.value.replace(/\D/g, ""))} aria-label={tr("기억한 숫자")} style={{ fontSize: 28, textAlign: "center", padding: 10, borderRadius: 12, width: "min(90vw, 320px)", letterSpacing: 3 }} />
          <button className="btn primary" type="submit">{tr("확인")}</button>
        </form>
      )}
      {phase === "over" && (
        <SnackResult name={name} slug={slug} score={len - 1} unit={tr("자리")} best={best} isNew={isNew} onRetry={start} title={tr("틀렸어요!")} />
      )}
      {phase === "over" && <p className="muted" style={{ margin: 0 }}>{tr("정답 {0} · 입력 {1}", num, input || tr("(없음)"))}</p>}
    </div>
  );
}
