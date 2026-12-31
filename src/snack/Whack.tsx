"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, press, useRecord, useTimed } from "./common";
import { sfx } from "../play/sound";

type Hole = { kind: "mole" | "gold" | "bomb"; until: number } | null;

export default function Whack({ slug, name }: { slug: string; name: string }) {
  const t = useTimed(30);
  const [holes, setHoles] = useState<Hole[]>(Array(9).fill(null));
  const [score, setScore] = useState(0);
  const [hit, setHit] = useState<number | null>(null);
  const { best, save, isNew } = useRecord(slug);
  const sc = useRef(0);

  const leftRef = useRef(30);
  leftRef.current = t.left;
  // 두더지 등장 타이머는 게임 중 한 번만 만들어요 (남은 시간이 바뀔 때마다 다시 만들면 두더지가 안 나와요)
  useEffect(() => {
    if (t.phase !== "play") return;
    const id = setInterval(() => {
      const now = Date.now();
      const speed = 1 - (30 - leftRef.current) / 45; // 점점 빨라져요
      setHoles((hs) => {
        const n = hs.map((h) => (h && h.until > now ? h : null));
        const free = n.map((h, i) => (h ? -1 : i)).filter((i) => i >= 0);
        if (free.length && Math.random() < 0.55) {
          const r = Math.random();
          n[free[Math.floor(Math.random() * free.length)]] = { kind: r < 0.1 ? "gold" : r < 0.22 ? "bomb" : "mole", until: now + 700 + 700 * speed };
        }
        return n;
      });
    }, 260);
    return () => clearInterval(id);
  }, [t.phase]);
  useEffect(() => {
    if (t.phase === "over") save(sc.current);
  }, [t.phase, save]);

  const start = () => {
    sc.current = 0;
    setScore(0);
    setHoles(Array(9).fill(null));
    t.start();
  };
  const whack = (i: number) => {
    const h = holes[i];
    if (!h || t.phase !== "play") return;
    sc.current = Math.max(0, sc.current + (h.kind === "gold" ? 3 : h.kind === "bomb" ? -3 : 1));
    setScore(sc.current);
    sfx(h.kind === "gold" ? "coin" : h.kind === "bomb" ? "boom" : "hit");
    setHit(i);
    setTimeout(() => setHit(null), 150);
    setHoles((hs) => hs.map((x, k) => (k === i ? null : x)));
  };
  if (t.phase === "ready") return <Ready title={tr("두더지 잡기")} desc={tr("30초 동안 튀어나오는 두더지를 잡으세요. 황금 두더지 +3, 폭탄 -3!")} onStart={start} best={best} unit={tr("점")} />;
  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">⏱️ <b>{t.left.toFixed(1)}</b></span>
        <span className="stat">{tr("점수")}{" "}<b>{score}</b></span>
      </div>
      <div className="board-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", maxWidth: 360, gap: 10 }}>
        {holes.map((h, i) => (
          <button key={i} type="button" className="cell-btn" {...press(() => whack(i))} aria-label={tr("{0}번 구멍", i + 1)} style={{ borderRadius: "50%", background: hit === i ? "#ffcc80" : "#6d4c41", fontSize: "clamp(30px,10vw,52px)", border: "none" }}>
            {h ? (h.kind === "gold" ? "🌟" : h.kind === "bomb" ? "💣" : "🐹") : ""}
          </button>
        ))}
      </div>
      {t.phase === "over" && <SnackResult name={name} slug={slug} score={score} unit={tr("점")} best={best} isNew={isNew} onRetry={start} />}
    </div>
  );
}
