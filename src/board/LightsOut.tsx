"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { LevelTabs, Stats, type LevelKey } from "./common";
import { makeLights, toggleLights } from "./logic";
import { sfx } from "../play/sound";

const CFG: Record<LevelKey, [number, number]> = { easy: [4, 4], normal: [5, 7], hard: [6, 12] };

export default function LightsOut({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("easy");
  const [n, presses] = CFG[level];
  const [g, setG] = useState<boolean[]>(() => Array(16).fill(false));
  const [moves, setMoves] = useState(0);
  const [stage, setStage] = useState(1);
  const done = g.length > 0 && g.every((v) => !v) && moves > 0;
  const { best, submit } = useBest(`minigames:${slug}:best`, "max");

  const reset = (lv = level) => {
    const [N, P] = CFG[lv];
    setG(makeLights(N, P));
    setMoves(0);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => reset(), []);
  useEffect(() => {
    if (done) submit(stage);
  }, [done, stage, submit]);

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); setStage(1); reset(k); }} labels={[{ key: "easy", label: "4×4" }, { key: "normal", label: "5×5" }, { key: "hard", label: "6×6" }]} />
      <Stats items={[[tr("단계"), stage], [tr("누른 횟수"), moves], [tr("최고 단계"), best ?? "-"]]} />
      <p className="muted small" style={{ margin: 0 }}>{tr("누른 칸과 위·아래·양옆 칸의 불이 뒤집혀요. 불을 모두 꺼 보세요.")}</p>
      <div className="board-grid" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, maxWidth: 360 }}>
        {g.map((v, i) => (
          <button key={i} type="button" className="cell-btn" disabled={done} onClick={() => { sfx("flip"); setG(toggleLights(g, i, n)); setMoves((m) => m + 1); }} aria-label={tr("{0}행 {1}열 {2}", Math.floor(i / n) + 1, (i % n) + 1, v ? tr("켜짐") : tr("꺼짐"))} style={{ background: v ? "#ffd54f" : "#263238", boxShadow: v ? "0 0 14px #ffd54f" : "none", border: "none" }} />
        ))}
      </div>
      <button type="button" className="btn small" onClick={() => reset()}>{tr("새 판")}</button>
      {done && <Result title={tr("🎉 {0}단계 성공!", stage)} retryLabel={tr("다음 단계")} onRetry={() => { setStage((s) => s + 1); reset(); }} share={{ text: tr("{0} {1}×{2} {3}단계 클리어!", name, n, n, stage), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}번 만에 모두 껐어요", moves)}</p></Result>}
    </div>
  );
}
