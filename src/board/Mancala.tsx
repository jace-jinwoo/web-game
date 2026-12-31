"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import Result from "../play/Result";
import { kalahBest, kalahMove, kalahOver } from "./ai";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "./common";
import { sfx } from "../play/sound";

const DEPTH: Record<LevelKey, number> = { easy: 1, normal: 4, hard: 8 };
const INIT = () => [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];

export default function Mancala({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [b, setB] = useState<number[]>(INIT);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [msg, setMsg] = useState(tr("내 차례 — 아래 줄 구멍을 골라요"));
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const over = kalahOver(b);

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  const apply = (pit: number, side: 0 | 1) => {
    const r = kalahMove(b, pit, side);
    sfx(r.again ? "coin" : "place");
    setB(r.board);
    if (r.again && !kalahOver(r.board)) setMsg(side === 0 ? tr("창고에 딱 떨어졌어요! 한 번 더") : tr("컴퓨터가 한 번 더 해요"));
    else {
      setTurn(side === 0 ? 1 : 0);
      setMsg(side === 0 ? tr("컴퓨터 차례…") : tr("내 차례 — 아래 줄 구멍을 골라요"));
    }
  };
  useEffect(() => {
    if (over || turn !== 1) return;
    const id = setTimeout(() => {
      const opts = [7, 8, 9, 10, 11, 12].filter((p) => b[p]);
      const pit = level === "easy" && Math.random() < 0.5 ? opts[Math.floor(Math.random() * opts.length)] : kalahBest(b, DEPTH[level]);
      apply(pit, 1);
    }, 600);
    return () => clearTimeout(id);
  });
  useEffect(() => {
    if (over) setWld(saveWLD(slug, b[6] > b[13] ? 0 : b[6] === b[13] ? 1 : 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const reset = () => {
    setB(INIT());
    setTurn(0);
    setMsg(tr("내 차례 — 아래 줄 구멍을 골라요"));
  };
  const pitStyle = { borderRadius: "50%", background: "#a1887f", color: "#fff", border: "none", fontSize: 20 } as const;

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(); }} />
      <Stats items={[[tr("내 창고"), b[6]], [tr("컴퓨터 창고"), b[13]], [tr("전적"), tr("{0}승 {1}무 {2}패", wld[0], wld[1], wld[2])]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>{over ? "" : msg}</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 6fr 1fr", gap: 8, background: "#6d4c41", padding: 10, borderRadius: 20, maxWidth: 560, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <div className="cell-btn" style={{ ...pitStyle, borderRadius: 30, aspectRatio: "auto", background: "#5d4037" }} aria-label={tr("컴퓨터 창고 {0}개", b[13])}>{b[13]}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 8 }}>
          {[12, 11, 10, 9, 8, 7].map((p) => (
            <div key={p} className="cell-btn" style={{ ...pitStyle, background: "#8d6e63" }} aria-label={tr("컴퓨터 구멍 {0}개", b[p])}>{b[p]}</div>
          ))}
          {[0, 1, 2, 3, 4, 5].map((p) => (
            <button key={p} type="button" className="cell-btn" style={pitStyle} disabled={turn !== 0 || !b[p] || over} onClick={() => apply(p, 0)} aria-label={tr("내 {0}번 구멍 {1}개", p + 1, b[p])}>{b[p]}</button>
          ))}
        </div>
        <div className="cell-btn" style={{ ...pitStyle, borderRadius: 30, aspectRatio: "auto", background: "#3e2723" }} aria-label={tr("내 창고 {0}개", b[6])}>{b[6]}</div>
      </div>
      {over && <Result title={b[6] > b[13] ? tr("🎉 승리!") : b[6] === b[13] ? tr("🤝 무승부") : tr("😢 패배")} onRetry={reset} share={{ text: tr("{0} {1}:{2}! 전적 {3}승 {4}무 {5}패", name, b[6], b[13], wld[0], wld[1], wld[2]), path: `/${slug}` }}><p style={{ margin: 0 }}>{b[6]} : {b[13]}</p></Result>}
    </div>
  );
}
