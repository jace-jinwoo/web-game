"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, press, useRecord, useTimed } from "./common";
import { sfx } from "../play/sound";

function make(level: number) {
  const n = Math.min(8, 2 + Math.floor(level / 3));
  const h = Math.floor(Math.random() * 360);
  const s = 55 + Math.random() * 25;
  const l = 45 + Math.random() * 15;
  const d = Math.max(3, 22 - level * 0.9);
  return { n, odd: Math.floor(Math.random() * n * n), base: `hsl(${h} ${s}% ${l}%)`, diff: `hsl(${h} ${s}% ${l + d}%)` };
}

export default function OddColor({ slug, name }: { slug: string; name: string }) {
  const t = useTimed(30);
  const [level, setLevel] = useState(0);
  const [q, setQ] = useState(() => make(0));
  const lv = useRef(0);
  const { best, save, isNew } = useRecord(slug);
  useEffect(() => {
    if (t.phase === "over") save(lv.current);
  }, [t.phase, save]);
  const start = () => {
    lv.current = 0;
    setLevel(0);
    setQ(make(0));
    t.start();
  };
  const tap = (i: number) => {
    if (t.phase !== "play") return;
    if (i === q.odd) {
      lv.current++;
      sfx("ok");
      setLevel(lv.current);
      setQ(make(lv.current));
    } else {
      t.addTime(-3);
      sfx("bad");
    }
  };
  if (t.phase === "ready") return <Ready title={tr("다른 색 찾기")} desc={tr("30초 동안 색이 살짝 다른 칸 하나를 찾아 누르세요. 갈수록 칸은 많아지고 차이는 작아져요. 틀리면 3초 감점.")} onStart={start} best={best} unit={tr("단계")} />;
  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">⏱️ <b>{t.left.toFixed(1)}</b></span>
        <span className="stat">{tr("단계")}{" "}<b>{level}</b></span>
      </div>
      <div className="board-grid" style={{ gridTemplateColumns: `repeat(${q.n}, 1fr)`, maxWidth: 380, gap: 4 }}>
        {Array.from({ length: q.n * q.n }, (_, i) => (
          <button key={`${level}-${i}`} type="button" className="cell-btn" aria-label={tr("{0}번 칸", i + 1)} {...press(() => tap(i))} style={{ background: i === q.odd ? q.diff : q.base, border: "none" }} />
        ))}
      </div>
      {t.phase === "over" && <SnackResult name={name} slug={slug} score={level} unit={tr("단계")} best={best} isNew={isNew} onRetry={start} />}
    </div>
  );
}
