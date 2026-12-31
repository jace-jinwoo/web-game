"use client";

import { tr } from "../../lib/tr";
import { useEffect, useMemo, useState } from "react";
import Result from "../play/Result";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "../board/common";
import { JANGGI_INIT, PIECE_NAME, jApply, jBest, jKingHome, jMoves, jWinner, type JMove, type JState } from "./logic";
import { sfx } from "../play/sound";

const DEPTH: Record<LevelKey, number> = { easy: 2, normal: 4, hard: 6 };
type Pick = { from: number } | { drop: number } | null;

export default function Janggi12({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [s, setS] = useState<JState>({ b: JANGGI_INIT(), hand: [[], []] });
  const [turn, setTurn] = useState<1 | -1>(1);
  const [pick, setPick] = useState<Pick>(null);
  const [winner, setWinner] = useState(0);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const moves = useMemo(() => jMoves(s, 1), [s]);

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  const after = (ns: JState, side: 1 | -1) => {
    sfx("place");
    setS(ns);
    const w = jWinner(ns);
    if (w) return finish(w);
    const next = side === 1 ? -1 : 1;
    // 상대 진영에 들어간 왕이 상대 차례 한 번을 버티면 승리
    if (jKingHome(ns, next)) return finish(next);
    setTurn(next);
  };
  const finish = (w: number) => {
    setWinner(w);
    setWld(saveWLD(slug, w === 1 ? 0 : 2));
  };
  useEffect(() => {
    if (winner || turn !== -1) return;
    const id = setTimeout(() => {
      const ms = jMoves(s, -1);
      const m = level === "easy" && Math.random() < 0.35 ? ms[Math.floor(Math.random() * ms.length)] : jBest(s, DEPTH[level]);
      if (!m) return finish(1);
      after(jApply(s, m, -1), -1);
    }, 500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, s, winner, level]);

  const targets: JMove[] = !pick ? [] : "from" in pick ? moves.filter((m) => m.from === pick.from && !m.drop) : moves.filter((m) => m.drop === pick.drop);
  const tap = (i: number) => {
    if (turn !== 1 || winner) return;
    const m = targets.find((t) => t.to === i);
    if (m) {
      setPick(null);
      return after(jApply(s, m, 1), 1);
    }
    setPick(s.b[i] > 0 ? { from: i } : null);
  };
  const reset = () => {
    setS({ b: JANGGI_INIT(), hand: [[], []] });
    setTurn(1);
    setPick(null);
    setWinner(0);
  };
  const piece = (p: number) => (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "78%", aspectRatio: "1", borderRadius: 12, background: p > 0 ? "#c8e6c9" : "#ffcdd2", color: p > 0 ? "#1b5e20" : "#b71c1c", fontWeight: 900, fontSize: "clamp(20px,6vw,34px)", transform: p < 0 ? "rotate(180deg)" : undefined, border: "2px solid currentColor" }}>
      {PIECE_NAME[Math.abs(p)]}
    </span>
  );
  const hand = (side: 0 | 1) => (
    <div className="row" style={{ justifyContent: "center", minHeight: 44 }}>
      <span className="muted small">{side === 0 ? tr("내 포로:") : tr("컴퓨터 포로:")}</span>
      {s.hand[side].length === 0 && <span className="muted small">{tr("없음")}</span>}
      {s.hand[side].map((k, j) =>
        side === 0 ? (
          <button key={j} type="button" className={`btn small ${pick && "drop" in pick && pick.drop === k ? "primary" : ""}`} onClick={() => turn === 1 && setPick({ drop: k })} aria-label={tr("{0} 내려놓기", PIECE_NAME[k])}>
            {PIECE_NAME[k]}
          </button>
        ) : (
          <span key={j} className="stat">{PIECE_NAME[k]}</span>
        ),
      )}
    </div>
  );

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(); }} />
      <Stats items={[[tr("전적"), tr("{0}승 {1}패", wld[0], wld[2])]]} />
      <p className="muted small" role="status" style={{ margin: 0 }}>
        {winner ? "" : turn === 1 ? tr("내 차례 (초록). 말을 고르고 갈 칸을 눌러요. 포로는 빈칸에 내려놓을 수 있어요.") : tr("컴퓨터 생각 중…")}
      </p>
      {hand(1)}
      <div className="board-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", maxWidth: 300, gap: 4 }}>
        {s.b.map((p, i) => {
          const isT = targets.some((t) => t.to === i);
          const zone = Math.floor(i / 3) === 0 ? "rgba(255,82,82,.12)" : Math.floor(i / 3) === 3 ? "rgba(76,175,80,.12)" : undefined;
          return (
            <button key={i} type="button" className={`cell-btn ${pick && "from" in pick && pick.from === i ? "hi" : ""}`} onClick={() => tap(i)} aria-label={tr("{0}행 {1}열 {2}", Math.floor(i / 3) + 1, (i % 3) + 1, p ? (p > 0 ? tr("내 ") : tr("상대 ")) + PIECE_NAME[Math.abs(p)] : tr("빈칸"))} style={{ background: isT ? "rgba(255,193,7,.45)" : zone }}>
              {p ? piece(p) : ""}
            </button>
          );
        })}
      </div>
      {hand(0)}
      <details className="panel small">
        <summary>{tr("말 움직임")}</summary>
        <p style={{ margin: "6px 0 0" }}>{tr("王 여덟 방향 한 칸 · 將 앞뒤좌우 한 칸 · 相 대각선 한 칸 · 子 앞으로 한 칸(상대 끝 줄에 가면 侯로 승격: 대각선 뒤를 뺀 여섯 방향). 상대 王을 잡거나, 내 王이 상대 끝 줄에 들어가 한 턴을 버티면 승리!")}</p>
      </details>
      {winner !== 0 && <Result title={winner === 1 ? tr("🎉 승리!") : tr("😢 패배")} onRetry={reset} share={{ text: tr("{0} 전적 {1}승 {2}패", name, wld[0], wld[2]), path: `/${slug}` }} />}
    </div>
  );
}
