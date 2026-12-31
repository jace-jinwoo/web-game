"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, press, useRecord } from "./common";
import { sfx } from "../play/sound";
import { gameKeyOk } from "../../lib/utils";

export default function TenSeconds({ slug, name }: { slug: string; name: string }) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [shown, setShown] = useState(0);
  const [res, setRes] = useState(0);
  const t0 = useRef(0);
  const raf = useRef(0);
  const { best, save, isNew } = useRecord(slug, "min");

  const start = () => {
    t0.current = performance.now();
    setPhase("play");
    const loop = () => {
      setShown((performance.now() - t0.current) / 1000);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };
  const stop = () => {
    if (phase !== "play") return;
    sfx("place");
    cancelAnimationFrame(raf.current);
    const v = (performance.now() - t0.current) / 1000;
    setRes(v);
    setPhase("over");
    save(Math.round(Math.abs(v - 10) * 1000));
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === " " && phase === "play" && !e.repeat && gameKeyOk(e)) {
        e.preventDefault();
        stop();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  if (phase === "ready") return <Ready title={tr("10초 맞추기")} desc={tr("시작 후 정확히 10초가 됐다고 느낄 때 멈추세요. 3초가 지나면 시계가 사라져요!")} onStart={start} best={best !== null ? best / 1000 : null} unit={tr("초 차이")} />;
  const diff = Math.abs(res - 10);
  return (
    <div className="stack" style={{ alignItems: "center" }}>
      <div className="big-num" style={{ fontVariantNumeric: "tabular-nums" }}>{phase === "play" ? (shown < 3 ? shown.toFixed(2) : "?.??") : res.toFixed(3)}</div>
      {phase === "play" && (
        <button type="button" className="btn primary" {...press(stop)} style={{ width: 220, height: 80, fontSize: 24 }}>
          {tr("멈춰! (스페이스)")}
        </button>
      )}
      {phase === "over" && <SnackResult name={name} slug={slug} score={Math.round(diff * 1000) / 1000} unit={tr("초 차이")} best={best !== null ? best / 1000 : null} isNew={isNew} onRetry={start} title={diff < 0.05 ? tr("🎯 완벽한 체내 시계!") : diff < 0.3 ? tr("👍 아주 가까워요") : res < 10 ? tr("⏩ 조금 빨랐어요") : tr("⏪ 조금 늦었어요")} />}
    </div>
  );
}
