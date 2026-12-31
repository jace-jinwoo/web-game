"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import Result from "../play/Result";
import { C4H, C4W, c4Best, c4Drop, c4Winner } from "./ai";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "./common";
import { sfx } from "../play/sound";

const DEPTH: Record<LevelKey, number> = { easy: 1, normal: 4, hard: 7 };

export default function Connect4({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [b, setB] = useState<number[]>(Array(C4W * C4H).fill(0));
  const [turn, setTurn] = useState(1);
  const [last, setLast] = useState(-1);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const w = c4Winner(b);

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  useEffect(() => {
    if (w || turn !== 2) return;
    const id = setTimeout(() => {
      const nb = b.slice();
      const col = level === "easy" && Math.random() < 0.5 ? [0, 1, 2, 3, 4, 5, 6].filter((c) => !nb[c])[Math.floor(Math.random() * [0, 1, 2, 3, 4, 5, 6].filter((c) => !nb[c]).length)] : c4Best(nb.slice(), 2, DEPTH[level]);
      const r = c4Drop(nb, col, 2);
      sfx("drop");
      setLast(r * C4W + col);
      setB(nb);
      setTurn(1);
    }, 300);
    return () => clearTimeout(id);
  }, [b, turn, w, level]);
  useEffect(() => {
    if (w) setWld(saveWLD(slug, w === 1 ? 0 : w === -1 ? 1 : 2));
  }, [w, slug]);

  const drop = (c: number) => {
    if (w || turn !== 1 || b[c]) return;
    const nb = b.slice();
    const r = c4Drop(nb, c, 1);
    sfx("drop");
    setLast(r * C4W + c);
    setB(nb);
    setTurn(2);
  };
  const reset = () => {
    setB(Array(C4W * C4H).fill(0));
    setTurn(1);
    setLast(-1);
  };

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(); }} />
      <Stats items={[[tr("승"), wld[0]], [tr("무"), wld[1]], [tr("패"), wld[2]]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>{w ? "" : turn === 1 ? tr("내 차례 🔴 — 넣을 줄을 누르세요") : tr("컴퓨터 생각 중… 🟡")}</p>
      <div className="board-grid" style={{ gridTemplateColumns: `repeat(${C4W}, 1fr)`, maxWidth: 440, background: "#1e4fd8", padding: 8, borderRadius: 14 }}>
        {b.map((v, i) => (
          <button key={i} type="button" className="cell-btn" onClick={() => drop(i % C4W)} disabled={!!w || turn !== 1} aria-label={tr("{0}번째 줄에 넣기", (i % C4W) + 1)} style={{ borderRadius: "50%", background: v === 1 ? "#ef4444" : v === 2 ? "#facc15" : "#0b1a4a", border: i === last ? "3px solid #fff" : "none" }} />
        ))}
      </div>
      {w !== 0 && <Result title={w === 1 ? tr("🎉 승리!") : w === -1 ? tr("🤝 무승부") : tr("😢 패배")} onRetry={reset} share={{ text: tr("{0} 전적 {1}승 {2}무 {3}패", name, wld[0], wld[1], wld[2]), path: `/${slug}` }} />}
    </div>
  );
}
