"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { LevelTabs, Stats, type LevelKey } from "./common";
import { neighbors4, shuffle15, solved15 } from "./logic";
import { sfx } from "../play/sound";

const N: Record<LevelKey, number> = { easy: 3, normal: 4, hard: 5 };

export default function Fifteen({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const n = N[level];
  const [g, setG] = useState<number[]>(() => Array.from({ length: 16 }, (_, i) => (i + 1) % 16));
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  const { best, submit } = useBest(`minigames:${slug}:${level}:best`, "min");

  const reset = (lv = level) => {
    setG(shuffle15(N[lv], N[lv] * N[lv] * 30));
    setMoves(0);
    setDone(false);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => reset(), []);

  const tap = (i: number) => {
    if (done) return;
    const e = g.indexOf(0);
    const x = i % n, y = Math.floor(i / n), ex = e % n, ey = Math.floor(e / n);
    if (x !== ex && y !== ey) return;
    // 같은 줄이면 여러 칸을 한 번에 밀어요
    const ng = g.slice();
    let cur = e;
    const step = x === ex ? (y > ey ? n : -n) : x > ex ? 1 : -1;
    while (cur !== i) {
      const nx = cur + step;
      if (!neighbors4(cur, n).includes(nx)) return;
      ng[cur] = ng[nx];
      ng[nx] = 0;
      cur = nx;
    }
    sfx("place");
    setG(ng);
    const m = moves + 1;
    setMoves(m);
    if (solved15(ng)) {
      setDone(true);
      submit(m);
    }
  };

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(k); }} labels={[{ key: "easy", label: "3×3" }, { key: "normal", label: "4×4" }, { key: "hard", label: "5×5" }]} />
      <Stats items={[[tr("이동"), moves], [tr("최고"), best ?? "-"]]} />
      <div className="board-grid" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, maxWidth: 380 }}>
        {g.map((v, i) => (
          <button key={i} type="button" className="cell-btn" onClick={() => tap(i)} aria-label={v ? tr("{0}번 조각", v) : tr("빈 칸")} style={{ visibility: v ? "visible" : "hidden", background: v === i + 1 ? "rgba(56,211,159,.25)" : undefined }}>
            {v || ""}
          </button>
        ))}
      </div>
      <button type="button" className="btn small" onClick={() => reset()}>{tr("섞기")}</button>
      {done && <Result title={tr("🎉 완성!")} onRetry={() => reset()} share={{ text: tr("{0} {1}×{2}를 {3}번 만에 맞췄어요!", name, n, n, moves), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}번 이동", moves)}</p></Result>}
    </div>
  );
}
