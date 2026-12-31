"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import Result from "../play/Result";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "../board/common";
import { g31Best } from "./logic";
import { sfx } from "../play/sound";

const SMART: Record<LevelKey, number> = { easy: 0.3, normal: 0.7, hard: 1 };

export default function Game31({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [cur, setCur] = useState(0);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [said, setSaid] = useState<{ who: 0 | 1; nums: number[] }[]>([]);
  const [first, setFirst] = useState<0 | 1>(0);
  const [loser, setLoser] = useState<0 | 1 | null>(null);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  const say = (k: number, who: 0 | 1) => {
    const nums = Array.from({ length: k }, (_, i) => cur + i + 1).filter((x) => x <= 31);
    const nc = nums[nums.length - 1];
    setSaid((s) => [...s, { who, nums }]);
    sfx(nc >= 31 ? "boom" : "tick");
    setCur(nc);
    if (nc >= 31) {
      setLoser(who);
      setWld(saveWLD(slug, who === 1 ? 0 : 2));
    } else setTurn(who === 0 ? 1 : 0);
  };
  useEffect(() => {
    if (loser !== null || turn !== 1) return;
    const id = setTimeout(() => say(Math.random() < SMART[level] ? g31Best(cur) : 1 + Math.floor(Math.random() * 3), 1), 600);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, loser]);
  const reset = () => {
    const f: 0 | 1 = first === 0 ? 1 : 0;
    setFirst(f);
    setCur(0);
    setSaid([]);
    setLoser(null);
    setTurn(f);
  };

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); setCur(0); setSaid([]); setLoser(null); setTurn(0); setFirst(0); }} />
      <Stats items={[[tr("전적"), tr("{0}승 {1}패", wld[0], wld[2])]]} />
      <div className="big-num" style={{ textAlign: "center" }}>{cur}</div>
      <p className="muted" role="status" style={{ margin: 0, textAlign: "center" }}>{loser !== null ? "" : turn === 0 ? tr("숫자를 1~3개 이어서 말하세요. 31을 말하면 져요!") : tr("컴퓨터 차례…")}</p>
      <div className="row" style={{ justifyContent: "center" }}>
        {[1, 2, 3].map((k) => (
          <button key={k} type="button" className="btn primary" disabled={turn !== 0 || loser !== null || cur + k > 31} onClick={() => say(k, 0)}>
            {cur + k > 31 ? "-" : Array.from({ length: k }, (_, i) => cur + i + 1).join(", ")}
          </button>
        ))}
      </div>
      <div className="panel small" style={{ maxHeight: 160, overflow: "auto" }}>
        {said.map((s, i) => (
          <div key={i}>{s.who === 0 ? tr("나") : tr("컴퓨터")}: {s.nums.join(", ")}</div>
        ))}
      </div>
      {loser !== null && <Result title={loser === 1 ? tr("🎉 컴퓨터가 31을 말했어요!") : tr("😢 31을 말해 버렸어요")} onRetry={reset} retryLabel={first === 0 ? tr("다음 판 (컴퓨터 먼저)") : tr("다음 판 (내가 먼저)")} share={{ text: tr("{0} 전적 {1}승 {2}패", name, wld[0], wld[2]), path: `/${slug}` }} />}
    </div>
  );
}
