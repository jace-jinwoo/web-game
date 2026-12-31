"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, press, useRecord } from "./common";
import { note, sfx } from "../play/sound";

const PADS = ["#e53935", "#43a047", "#1e88e5", "#fdd835"];
const TONES = [329.6, 392, 523.3, 659.3];

export default function Simon({ slug, name }: { slug: string; name: string }) {
  const [seq, setSeq] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [phase, setPhase] = useState<"ready" | "show" | "wait" | "input" | "over">("ready");
  // 화면을 떠나거나 다시 시작할 때 남은 예약을 지워요
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (f: () => void, ms: number) => timers.current.push(setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const { best, save, isNew } = useRecord(slug);

  const flash = (i: number, ms = 380) => {
    setLit(i);
    note(TONES[i], 0.22);
    later(() => setLit(null), ms);
  };
  useEffect(() => {
    if (phase !== "show") return;
    let k = 0;
    const speed = Math.max(260, 620 - seq.length * 25);
    const id = setInterval(() => {
      if (k >= seq.length) {
        clearInterval(id);
        setPhase("input");
        setStep(0);
        return;
      }
      flash(seq[k++], speed * 0.65);
    }, speed);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, seq]);

  const start = () => {
    timers.current.forEach(clearTimeout);
    setLit(null);
    setSeq([Math.floor(Math.random() * 4)]);
    setPhase("show");
  };
  const tapPad = (i: number) => {
    if (phase !== "input") return;
    flash(i, 200);
    if (seq[step] !== i) {
      sfx("bad");
      setPhase("over");
      save(seq.length - 1);
      return;
    }
    if (step + 1 === seq.length) {
      later(() => {
        setSeq([...seq, Math.floor(Math.random() * 4)]);
        setPhase("show");
      }, 500);
      setPhase("wait");
    } else setStep(step + 1);
  };
  if (phase === "ready") return <Ready title={tr("색깔 순서 기억")} desc={tr("불이 켜지는 순서를 기억했다가 똑같이 누르세요. 한 단계마다 하나씩 늘어나요.")} onStart={start} best={best} unit={tr("단계")} />;
  return (
    <div className="stack">
      <p className="muted" role="status" style={{ margin: 0, textAlign: "center" }}>{phase === "input" ? tr("따라 누르세요 ({0}/{1})", step, seq.length) : phase === "over" ? "" : tr("잘 보세요… {0}단계", seq.length)}</p>
      <div className="board-grid" style={{ gridTemplateColumns: "1fr 1fr", maxWidth: 320, gap: 12 }}>
        {PADS.map((c, i) => (
          <button key={i} type="button" className="cell-btn" {...press(() => tapPad(i))} aria-label={tr("{0}번 색", i + 1)} style={{ background: c, opacity: lit === i ? 1 : 0.35, border: "none", borderRadius: 20, boxShadow: lit === i ? `0 0 24px ${c}` : "none" }} />
        ))}
      </div>
      {phase === "over" && <SnackResult name={name} slug={slug} score={seq.length - 1} unit={tr("단계")} best={best} isNew={isNew} onRetry={start} />}
    </div>
  );
}
