"use client";

import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, useRecord } from "./common";

const PADS = ["#e53935", "#43a047", "#1e88e5", "#fdd835"];
const TONES = [329.6, 392, 523.3, 659.3];

export default function Simon({ slug, name }: { slug: string; name: string }) {
  const [seq, setSeq] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [phase, setPhase] = useState<"ready" | "show" | "wait" | "input" | "over">("ready");
  const audio = useRef<AudioContext | null>(null);
  const { best, save, isNew } = useRecord(slug);

  const beep = (i: number) => {
    try {
      audio.current ??= new AudioContext();
      const o = audio.current.createOscillator();
      const g = audio.current.createGain();
      o.frequency.value = TONES[i];
      g.gain.value = 0.08;
      o.connect(g).connect(audio.current.destination);
      o.start();
      o.stop(audio.current.currentTime + 0.18);
    } catch {
      /* 소리 없이 진행 */
    }
  };
  const flash = (i: number, ms = 380) => {
    setLit(i);
    beep(i);
    setTimeout(() => setLit(null), ms);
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
    setSeq([Math.floor(Math.random() * 4)]);
    setPhase("show");
  };
  const press = (i: number) => {
    if (phase !== "input") return;
    flash(i, 200);
    if (seq[step] !== i) {
      setPhase("over");
      save(seq.length - 1);
      return;
    }
    if (step + 1 === seq.length) {
      setTimeout(() => {
        setSeq([...seq, Math.floor(Math.random() * 4)]);
        setPhase("show");
      }, 500);
      setPhase("wait");
    } else setStep(step + 1);
  };
  if (phase === "ready") return <Ready title="색깔 순서 기억" desc="불이 켜지는 순서를 기억했다가 똑같이 누르세요. 한 단계마다 하나씩 늘어나요." onStart={start} best={best} unit="단계" />;
  return (
    <div className="stack">
      <p className="muted" role="status" style={{ margin: 0, textAlign: "center" }}>{phase === "input" ? `따라 누르세요 (${step}/${seq.length})` : phase === "over" ? "" : `잘 보세요… ${seq.length}단계`}</p>
      <div className="board-grid" style={{ gridTemplateColumns: "1fr 1fr", maxWidth: 320, gap: 12 }}>
        {PADS.map((c, i) => (
          <button key={i} type="button" className="cell-btn" onPointerDown={() => press(i)} aria-label={`${i + 1}번 색`} style={{ background: c, opacity: lit === i ? 1 : 0.35, border: "none", borderRadius: 20, boxShadow: lit === i ? `0 0 24px ${c}` : "none" }} />
        ))}
      </div>
      {phase === "over" && <SnackResult name={name} slug={slug} score={seq.length - 1} unit="단계" best={best} isNew={isNew} onRetry={start} />}
    </div>
  );
}
