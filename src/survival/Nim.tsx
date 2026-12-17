"use client";

import { useEffect, useState } from "react";
import Result from "../play/Result";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "../board/common";
import { nimBest } from "./logic";

const SMART: Record<LevelKey, number> = { easy: 0.3, normal: 0.75, hard: 1 };
const randHeaps = () => {
  for (;;) {
    const h = Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => 2 + Math.floor(Math.random() * 6));
    if (h.reduce((a, b) => a ^ b, 0)) return h; // 먼저 하는 사람(나)이 이길 수 있는 판
  }
};

export default function Nim({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [heaps, setHeaps] = useState<number[]>([]);
  const [sel, setSel] = useState<{ h: number; k: number } | null>(null);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [winner, setWinner] = useState<0 | 1 | null>(null);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const [msg, setMsg] = useState("");

  const reset = () => {
    setHeaps(randHeaps());
    setSel(null);
    setTurn(0);
    setWinner(null);
    setMsg("한 줄을 골라 원하는 만큼 가져가요. 마지막 돌을 가져가는 사람이 이겨요!");
  };
  useEffect(() => {
    reset();
    setWld(loadWLD(slug));
  }, [slug]);
  const take = (h: number, k: number, who: 0 | 1) => {
    const nh = heaps.map((v, i) => (i === h ? v - k : v));
    setHeaps(nh);
    setSel(null);
    setMsg(`${who === 0 ? "나" : "컴퓨터"}: ${h + 1}번째 줄에서 ${k}개`);
    if (nh.every((v) => !v)) {
      setWinner(who);
      setWld(saveWLD(slug, who === 0 ? 0 : 2));
    } else setTurn(who === 0 ? 1 : 0);
  };
  useEffect(() => {
    if (winner !== null || turn !== 1) return;
    const id = setTimeout(() => {
      if (Math.random() < SMART[level]) {
        const [h, k] = nimBest(heaps);
        take(h, k, 1);
      } else {
        const nz = heaps.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
        const h = nz[Math.floor(Math.random() * nz.length)];
        take(h, 1 + Math.floor(Math.random() * heaps[h]), 1);
      }
    }, 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, winner]);

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(); }} />
      <Stats items={[["전적", `${wld[0]}승 ${wld[2]}패`]]} />
      <p className="muted small" role="status" style={{ margin: 0 }}>{msg}</p>
      <div className="stack" style={{ gap: 10 }}>
        {heaps.map((n, h) => (
          <div key={h} className="row" style={{ gap: 6 }}>
            <span className="muted small" style={{ width: 28 }}>{h + 1}줄</span>
            {Array.from({ length: n }, (_, k) => {
              const on = sel && sel.h === h && k >= n - sel.k;
              return (
                <button key={k} type="button" disabled={turn !== 0 || winner !== null} onClick={() => setSel({ h, k: n - k })} aria-label={`${h + 1}번째 줄에서 ${n - k}개 고르기`} style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: on ? "#ff7043" : "#90a4ae", padding: 0 }} />
              );
            })}
          </div>
        ))}
      </div>
      <button type="button" className="btn primary" disabled={!sel || turn !== 0} onClick={() => sel && take(sel.h, sel.k, 0)}>
        {sel ? `${sel.h + 1}번째 줄에서 ${sel.k}개 가져가기` : "가져갈 돌을 고르세요"}
      </button>
      {winner !== null && <Result title={winner === 0 ? "🎉 마지막 돌을 가져갔어요!" : "😢 컴퓨터가 마지막 돌을 가져갔어요"} onRetry={reset} share={{ text: `${name} 전적 ${wld[0]}승 ${wld[2]}패`, path: `/${slug}` }} />}
    </div>
  );
}
