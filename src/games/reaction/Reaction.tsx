"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "wait" | "go" | "early" | "result" | "done";

const ROUNDS = 5;
const BEST_KEY = "minigames:reaction:best";

function grade(ms: number): string {
  if (ms < 200) return "⚡ 번개! 프로게이머급";
  if (ms < 250) return "🐆 치타처럼 빨라요";
  if (ms < 300) return "🐇 토끼 정도예요";
  if (ms < 400) return "🚶 평범한 편이에요";
  return "🐢 거북이… 졸리진 않으세요?";
}

export default function Reaction() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const [last, setLast] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const startAt = useRef(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    try {
      const v = window.localStorage.getItem(BEST_KEY);
      if (v) setBest(Number(v));
    } catch {
      /* 무시 */
    }
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const arm = () => {
    setPhase("wait");
    timer.current = window.setTimeout(
      () => {
        startAt.current = performance.now();
        setPhase("go");
      },
      1500 + Math.random() * 3000,
    );
  };

  const press = () => {
    if (phase === "idle") {
      setTimes([]);
      arm();
    } else if (phase === "wait") {
      if (timer.current) window.clearTimeout(timer.current);
      setPhase("early");
    } else if (phase === "go") {
      const ms = Math.round(performance.now() - startAt.current);
      setLast(ms);
      const all = [...times, ms];
      setTimes(all);
      if (all.length >= ROUNDS) {
        const fastest = Math.min(...all);
        setBest((prev) => {
          if (prev !== null && prev <= fastest) return prev;
          try {
            window.localStorage.setItem(BEST_KEY, String(fastest));
          } catch {
            /* 무시 */
          }
          return fastest;
        });
        setPhase("done");
      } else setPhase("result");
    } else if (phase === "early" || phase === "result") {
      arm();
    }
  };

  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;

  const label: Record<Phase, { big: string; small: string }> = {
    idle: { big: "시작하려면 누르세요", small: `초록색으로 바뀌는 순간 최대한 빨리 누르세요. (${ROUNDS}번 측정)` },
    wait: { big: "기다리세요…", small: "초록색이 되기 전에 누르면 실패예요" },
    go: { big: "지금!", small: "" },
    early: { big: "너무 일찍 눌렀어요 😅", small: "다시 누르면 같은 라운드를 이어서 해요" },
    result: { big: `${last} ms`, small: `${times.length}/${ROUNDS} 완료 · 눌러서 다음 측정` },
    done: { big: `평균 ${avg} ms`, small: "" },
  };

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          측정 <b>{times.length}</b> / {ROUNDS}
        </span>
        <span className="stat">
          내 최고 기록 <b>{best === null ? "-" : `${best} ms`}</b>
        </span>
      </div>

      <button
        className={`rt-pad ${phase}`}
        onPointerDown={(e) => {
          if (phase === "done") return;
          e.preventDefault();
          press();
        }}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && phase !== "done") {
            e.preventDefault();
            press();
          }
        }}
        aria-live="polite"
      >
        <strong>{label[phase].big}</strong>
        {label[phase].small && <span>{label[phase].small}</span>}
      </button>

      {times.length > 0 && (
        <div className="chips">
          {times.map((t, i) => (
            <span key={i} className="chip">
              {i + 1}회 · {t}ms
            </span>
          ))}
        </div>
      )}

      {phase === "done" && (
        <div className="result">
          <h2>{grade(avg)}</h2>
          <p className="muted">
            평균 {avg}ms · 가장 빠른 기록 {Math.min(...times)}ms
          </p>
          <button
            className="btn primary"
            onClick={() => {
              setTimes([]);
              setPhase("idle");
            }}
          >
            다시 측정
          </button>
        </div>
      )}
    </div>
  );
}
