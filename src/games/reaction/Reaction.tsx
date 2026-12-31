"use client";

import { tr } from "../../../lib/tr";
import { useEffect, useRef, useState } from "react";
import ShareButton from "../../../components/ShareButton";
import { useBest } from "../../../lib/useBest";
import { sfx } from "../../play/sound";

type Phase = "idle" | "wait" | "go" | "early" | "fast" | "result" | "done";
/** 사람이 시각 신호에 반응하는 데는 보통 100ms 이상 걸려요. 그보다 빠르면 미리 누른 것으로 봐요. */
const MIN_HUMAN_MS = 100;

const ROUNDS = 5;
const BEST_KEY = "minigames:reaction:best";

function grade(ms: number): string {
  if (ms < 200) return tr("⚡ 번개! 프로게이머급");
  if (ms < 250) return tr("🐆 치타처럼 빨라요");
  if (ms < 300) return tr("🐇 토끼 정도예요");
  if (ms < 400) return tr("🚶 평범한 편이에요");
  return tr("🐢 거북이… 졸리진 않으세요?");
}

export default function Reaction() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const [last, setLast] = useState(0);
  const { best, submit } = useBest(BEST_KEY, "min");
  const startAt = useRef(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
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
      sfx("bad");
      setPhase("early");
    } else if (phase === "go") {
      const ms = Math.round(performance.now() - startAt.current);
      if (ms < MIN_HUMAN_MS) {
        setPhase("fast");
        return;
      }
      sfx("ok");
      setLast(ms);
      const all = [...times, ms];
      setTimes(all);
      if (all.length >= ROUNDS) {
        submit(Math.min(...all));
        setPhase("done");
      } else setPhase("result");
    } else if (phase === "early" || phase === "fast" || phase === "result") {
      arm();
    }
  };

  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;

  const label: Record<Phase, { big: string; small: string }> = {
    idle: { big: tr("시작하려면 누르세요"), small: tr("초록색으로 바뀌는 순간 최대한 빨리 누르세요. ({0}번 측정)", ROUNDS) },
    wait: { big: tr("기다리세요…"), small: tr("초록색이 되기 전에 누르면 실패예요") },
    go: { big: tr("지금!"), small: "" },
    early: { big: tr("너무 일찍 눌렀어요 😅"), small: tr("다시 누르면 같은 라운드를 이어서 해요") },
    fast: { big: tr("너무 빨라요 ⚡"), small: tr("{0}ms 미만은 신호를 보기 전에 누른 것으로 보고 기록하지 않아요. 다시 누르면 이어서 해요", MIN_HUMAN_MS) },
    result: { big: `${last} ms`, small: tr("{0}/{1} 완료 · 눌러서 다음 측정", times.length, ROUNDS) },
    done: { big: tr("평균 {0} ms", avg), small: "" },
  };

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          {tr("측정")}{" "}<b>{times.length}</b> / {ROUNDS}
        </span>
        <span className="stat">
          {tr("내 최고 기록")}{" "}<b>{best === null ? "-" : `${best} ms`}</b>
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
            if (!e.repeat) press();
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
              {tr("{0}회 · {1}ms", i + 1, t)}
            </span>
          ))}
        </div>
      )}

      {phase === "done" && (
        <div className="result">
          <h2>{grade(avg)}</h2>
          <p className="muted">
            {tr("평균 {0}ms · 가장 빠른 기록 {1}ms", avg, Math.min(...times))}
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button
              className="btn primary"
              onClick={() => {
                setTimes([]);
                setPhase("idle");
              }}
            >
              {tr("다시 측정")}
            </button>
            <ShareButton text={tr("내 반응속도는 평균 {0}ms! (가장 빠른 기록 {1}ms) 너도 재 볼래?", avg, Math.min(...times))} path="/reaction" />
          </div>
        </div>
      )}
    </div>
  );
}
