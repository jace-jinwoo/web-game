"use client";

import { tr } from "../../lib/tr";
import { useRef, useState } from "react";
import { shuffle } from "../board/common";
import { Ready, SnackResult, press, useRecord } from "./common";
import { sfx } from "../play/sound";

export default function OneToFifty({ slug, name }: { slug: string; name: string }) {
  const [cells, setCells] = useState<number[]>([]);
  const [next, setNext] = useState(1);
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [time, setTime] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const t0 = useRef(0);
  const later = useRef<number[]>([]);
  const { best, save, isNew } = useRecord(slug, "min");

  const start = () => {
    setCells(shuffle(Array.from({ length: 25 }, (_, i) => i + 1)));
    later.current = shuffle(Array.from({ length: 25 }, (_, i) => i + 26));
    setNext(1);
    setPhase("play");
    t0.current = performance.now();
  };
  const tap = (i: number) => {
    if (cells[i] !== next) {
      sfx("bad");
      setWrong(i);
      setTimeout(() => setWrong(null), 200);
      return;
    }
    sfx("pop");
    const nc = cells.slice();
    nc[i] = next <= 25 ? later.current.pop()! : 0;
    setCells(nc);
    if (next === 50) {
      const t = Math.round((performance.now() - t0.current) / 10) / 100;
      setTime(t);
      setPhase("over");
      save(Math.round(t * 100));
    }
    setNext(next + 1);
  };
  if (phase === "ready") return <Ready title="1 to 50" desc={tr("1부터 50까지 순서대로 최대한 빨리 누르세요.")} onStart={start} best={best !== null ? best / 100 : null} unit={tr("초")} />;
  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0, textAlign: "center" }}>{tr("다음 숫자:")}{" "}<b style={{ fontSize: 22 }}>{Math.min(next, 50)}</b></p>
      <div className="board-grid" style={{ gridTemplateColumns: "repeat(5, 1fr)", maxWidth: 380 }}>
        {cells.map((v, i) => (
          <button key={i} type="button" className="cell-btn" {...press(() => void (v && tap(i)))} disabled={!v || phase !== "play"} style={{ visibility: v ? "visible" : "hidden", background: wrong === i ? "#ef5350" : v > 25 ? "rgba(66,165,245,.35)" : undefined }}>
            {v}
          </button>
        ))}
      </div>
      {phase === "over" && <SnackResult name={name} slug={slug} score={time} unit={tr("초")} best={best !== null ? best / 100 : null} isNew={isNew} onRetry={start} />}
    </div>
  );
}
