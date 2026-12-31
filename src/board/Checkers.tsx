"use client";

import { tr } from "../../lib/tr";
import { useEffect, useMemo, useState } from "react";
import Result from "../play/Result";
import { checkersApply, checkersBest, checkersInit, checkersMoves, type CMove } from "./ai";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "./common";
import { sfx } from "../play/sound";

const DEPTH: Record<LevelKey, number> = { easy: 1, normal: 3, hard: 6 };

export default function Checkers({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [b, setB] = useState<number[]>(checkersInit);
  const [turn, setTurn] = useState<1 | -1>(1);
  const [sel, setSel] = useState<number | null>(null);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const [moves, setMovesCount] = useState(0);
  const mine = useMemo(() => checkersMoves(b, 1), [b]);
  const theirs = useMemo(() => checkersMoves(b, -1), [b]);
  const over = turn === 1 ? (!mine.length ? "lose" : null) : !theirs.length ? "win" : null;
  const draw = moves >= 160;
  const done = over || (draw ? "draw" : null);

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  useEffect(() => {
    if (done || turn !== -1) return;
    const id = setTimeout(() => {
      const m = level === "easy" && Math.random() < 0.5 ? theirs[Math.floor(Math.random() * theirs.length)] : checkersBest(b, DEPTH[level]);
      if (m) sfx(m.caps.length ? "hit" : "place");
      if (m) setB(checkersApply(b, m));
      setTurn(1);
      setMovesCount((n) => n + 1);
    }, 450);
    return () => clearTimeout(id);
  }, [turn, b, done, level, theirs]);
  useEffect(() => {
    if (done) setWld(saveWLD(slug, done === "win" ? 0 : done === "draw" ? 1 : 2));
  }, [done, slug]);

  const targets = sel === null ? [] : mine.filter((m) => m.from === sel);
  const click = (i: number) => {
    if (turn !== 1 || done) return;
    if (b[i] > 0) {
      setSel(mine.some((m) => m.from === i) ? i : null);
      return;
    }
    const m: CMove | undefined = targets.find((t) => t.path[t.path.length - 1] === i);
    if (m) {
      sfx(m.caps.length ? "hit" : "place");
      setB(checkersApply(b, m));
      setSel(null);
      setTurn(-1);
      setMovesCount((n) => n + 1);
    }
  };
  const reset = () => {
    setB(checkersInit());
    setTurn(1);
    setSel(null);
    setMovesCount(0);
  };
  const count = (s: number) => b.filter((v) => Math.sign(v) === s).length;

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(); }} />
      <Stats items={[[tr("내 말"), count(1)], [tr("상대 말"), count(-1)], [tr("전적"), tr("{0}승 {1}무 {2}패", wld[0], wld[1], wld[2])]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>{done ? "" : turn === 1 ? (mine[0]?.caps.length ? tr("잡을 수 있는 말이 있어요! 잡기는 꼭 해야 해요") : tr("내 차례 — 움직일 말을 고르세요")) : tr("컴퓨터 생각 중…")}</p>
      <div className="board-grid" style={{ gridTemplateColumns: "repeat(8, 1fr)", gap: 0, maxWidth: 480, border: "3px solid #5d4037", borderRadius: 8, overflow: "hidden" }}>
        {b.map((v, i) => {
          const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
          const isTarget = targets.some((t) => t.path[t.path.length - 1] === i);
          return (
            <button key={i} type="button" className="cell-btn" onClick={() => click(i)} disabled={!dark} aria-label={tr("{0}행 {1}열", Math.floor(i / 8) + 1, (i % 8) + 1)} style={{ borderRadius: 0, border: "none", background: sel === i ? "#ffb74d" : isTarget ? "#81c784" : dark ? "#8d6e63" : "#efebe9", fontSize: "clamp(18px,5vw,30px)" }}>
              {v === 1 ? "🔴" : v === 2 ? "👑" : v === -1 ? "⚫" : v === -2 ? "♛" : ""}
            </button>
          );
        })}
      </div>
      {done && <Result title={done === "win" ? tr("🎉 승리!") : done === "draw" ? tr("🤝 무승부 (수가 너무 길어졌어요)") : tr("😢 패배")} onRetry={reset} share={{ text: tr("{0} 전적 {1}승 {2}무 {3}패", name, wld[0], wld[1], wld[2]), path: `/${slug}` }} />}
    </div>
  );
}
