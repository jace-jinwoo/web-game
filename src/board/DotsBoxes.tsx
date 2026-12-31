"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import Result from "../play/Result";
import { dbBest, dbBoxLines, dbLines } from "./ai";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "./common";
import { sfx } from "../play/sound";

const SIZE: Record<LevelKey, number> = { easy: 3, normal: 4, hard: 5 };

export default function DotsBoxes({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const n = SIZE[level];
  const [lines, setLines] = useState<number[]>(() => Array(dbLines(4)).fill(0)); // 0 없음, 1 나, 2 컴퓨터
  const [boxes, setBoxes] = useState<number[]>(() => Array(16).fill(0));
  const [turn, setTurn] = useState(1);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const over = lines.length > 0 && lines.every(Boolean);
  const me = boxes.filter((x) => x === 1).length;
  const ai = boxes.filter((x) => x === 2).length;

  const reset = (size = n) => {
    setLines(Array(dbLines(size)).fill(0));
    setBoxes(Array(size * size).fill(0));
    setTurn(1);
  };
  useEffect(() => setWld(loadWLD(slug)), [slug]);

  const play = (ln: number, who: number) => {
    if (lines[ln]) return;
    const nl = lines.slice();
    nl[ln] = who;
    const nbx = boxes.slice();
    let got = false;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const k = r * n + c;
        if (!nbx[k] && dbBoxLines(n, r, c).every((x) => nl[x])) {
          nbx[k] = who;
          got = true;
        }
      }
    sfx(got ? "coin" : "place");
    setLines(nl);
    setBoxes(nbx);
    if (!got) setTurn(who === 1 ? 2 : 1);
  };

  useEffect(() => {
    if (over || turn !== 2) return;
    const id = setTimeout(() => {
      const free = lines.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      const ln = level === "easy" && Math.random() < 0.4 ? free[Math.floor(Math.random() * free.length)] : dbBest(n, lines.map(Boolean));
      play(ln, 2);
    }, 350);
    return () => clearTimeout(id);
  });
  useEffect(() => {
    if (over) setWld(saveWLD(slug, me > ai ? 0 : me === ai ? 1 : 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const H = (n + 1) * n;
  const cell = 100 / n;
  const col = (v: number) => (v === 1 ? "#3b82f6" : v === 2 ? "#ef4444" : "transparent");
  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(SIZE[k]); }} labels={[{ key: "easy", label: "3×3" }, { key: "normal", label: "4×4" }, { key: "hard", label: "5×5" }]} />
      <Stats items={[[tr("나 🟦"), me], [tr("컴퓨터 🟥"), ai], [tr("전적"), tr("{0}승 {1}무 {2}패", wld[0], wld[1], wld[2])]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>{over ? "" : turn === 1 ? tr("내 차례 — 점 사이 선을 누르세요. 상자를 완성하면 한 번 더!") : tr("컴퓨터 차례…")}</p>
      <div style={{ position: "relative", width: "100%", maxWidth: 420, aspectRatio: "1", margin: "0 auto", padding: 14, boxSizing: "border-box" }}>
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          {boxes.map((v, k) => (
            <div key={`b${k}`} style={{ position: "absolute", left: `${(k % n) * cell}%`, top: `${Math.floor(k / n) * cell}%`, width: `${cell}%`, height: `${cell}%`, background: v === 1 ? "rgba(59,130,246,.3)" : v === 2 ? "rgba(239,68,68,.3)" : "transparent" }} />
          ))}
          {lines.map((v, i) => {
            const horiz = i < H;
            const r = horiz ? Math.floor(i / n) : Math.floor((i - H) / (n + 1));
            const c = horiz ? i % n : (i - H) % (n + 1);
            const style = horiz
              ? { left: `${c * cell}%`, top: `calc(${r * cell}% - 10px)`, width: `${cell}%`, height: 20 }
              : { left: `calc(${c * cell}% - 10px)`, top: `${r * cell}%`, width: 20, height: `${cell}%` };
            return (
              <button key={i} type="button" aria-label={tr("{0} 선", horiz ? tr("가로") : tr("세로"))} disabled={!!v || turn !== 1 || over} onClick={() => play(i, 1)} style={{ position: "absolute", ...style, padding: 0, border: "none", background: "transparent", cursor: v ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ display: "block", width: horiz ? "100%" : 6, height: horiz ? 6 : "100%", borderRadius: 3, background: v ? col(v) : "rgba(127,127,127,.25)" }} />
              </button>
            );
          })}
          {Array.from({ length: (n + 1) * (n + 1) }, (_, k) => (
            <span key={`d${k}`} style={{ position: "absolute", left: `calc(${(k % (n + 1)) * cell}% - 6px)`, top: `calc(${Math.floor(k / (n + 1)) * cell}% - 6px)`, width: 12, height: 12, borderRadius: "50%", background: "currentColor", pointerEvents: "none" }} />
          ))}
        </div>
      </div>
      {over && <Result title={me > ai ? tr("🎉 승리!") : me === ai ? tr("🤝 무승부") : tr("😢 패배")} onRetry={() => reset()} share={{ text: tr("{0} {1}:{2}! 전적 {3}승 {4}무 {5}패", name, me, ai, wld[0], wld[1], wld[2]), path: `/${slug}` }}><p style={{ margin: 0 }}>{me} : {ai}</p></Result>}
    </div>
  );
}
