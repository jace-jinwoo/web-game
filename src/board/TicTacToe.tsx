"use client";

import { useEffect, useState } from "react";
import Result from "../play/Result";
import { tttBest, tttWinner, TTT_LINES } from "./ai";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "./common";

export default function TicTacToe({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [b, setB] = useState<string[]>(Array(9).fill(""));
  const [first, setFirst] = useState(true);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const w = tttWinner(b);
  const myTurn = !w && b.filter(Boolean).length % 2 === (first ? 0 : 1);

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  useEffect(() => {
    if (w || myTurn) return;
    const id = setTimeout(() => {
      const free = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      const smart = level === "hard" ? 1 : level === "normal" ? 0.7 : 0.25;
      const move = Math.random() < smart ? tttBest(b.slice(), "O", "X") : free[Math.floor(Math.random() * free.length)];
      setB((p) => p.map((v, i) => (i === move ? "O" : v)));
    }, 350);
    return () => clearTimeout(id);
  }, [b, w, myTurn, level]);
  useEffect(() => {
    if (w) setWld(saveWLD(slug, w === "X" ? 0 : w === "draw" ? 1 : 2));
  }, [w, slug]);

  const reset = (f = !first) => {
    setFirst(f);
    setB(Array(9).fill(""));
  };
  const line = w && w !== "draw" ? TTT_LINES.find(([a, c, d]) => b[a] === w && b[c] === w && b[d] === w) : null;

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(true); }} />
      <Stats items={[["승", wld[0]], ["무", wld[1]], ["패", wld[2]]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>
        {w ? "" : myTurn ? "내 차례 (✕)" : "컴퓨터 생각 중… (◯)"}
      </p>
      <div className="board-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", maxWidth: 330 }}>
        {b.map((v, i) => (
          <button key={i} type="button" className={`cell-btn ${line?.includes(i) ? "hi" : ""}`} disabled={!myTurn || !!v} onClick={() => setB((p) => p.map((x, k) => (k === i ? "X" : x)))} aria-label={`${i + 1}번 칸 ${v === "X" ? "내 표시" : v === "O" ? "컴퓨터 표시" : "빈 칸"}`} style={{ fontSize: 40 }}>
            {v === "X" ? "✕" : v === "O" ? "◯" : ""}
          </button>
        ))}
      </div>
      {w && (
        <Result title={w === "X" ? "🎉 승리!" : w === "draw" ? "🤝 무승부" : "😢 패배"} onRetry={() => reset()} retryLabel={first ? "다음 판 (컴퓨터 먼저)" : "다음 판 (내가 먼저)"} share={{ text: `${name} 전적 ${wld[0]}승 ${wld[1]}무 ${wld[2]}패`, path: `/${slug}` }} />
      )}
    </div>
  );
}
