"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { LevelTabs, Stats, type LevelKey } from "./common";
import { clues, makeNonogram } from "./logic";
import { sfx } from "../play/sound";

const N: Record<LevelKey, number> = { easy: 5, normal: 8, hard: 10 };

export default function Nonogram({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("easy");
  const n = N[level];
  const [ans, setAns] = useState<boolean[]>([]);
  const [st, setSt] = useState<number[]>([]); // 0 빈칸 1 칠함 2 X
  const [xMode, setXMode] = useState(false);
  const [done, setDone] = useState(false);
  const [t0, setT0] = useState(0);
  const [sec, setSec] = useState(0);
  const { best, submit } = useBest(`minigames:${slug}:${level}:best`, "min");

  const reset = (lv = level) => {
    const k = N[lv];
    setAns(makeNonogram(k));
    setSt(Array(k * k).fill(0));
    setDone(false);
    setT0(Date.now());
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => reset(), []);
  if (!ans.length) return <div className="game-loading">{tr("퍼즐 만드는 중…")}</div>;

  const rows = Array.from({ length: n }, (_, r) => clues(ans.slice(r * n, r * n + n)));
  const cols = Array.from({ length: n }, (_, c) => clues(Array.from({ length: n }, (_, r) => ans[r * n + c])));
  const tap = (i: number, asX: boolean) => {
    if (done) return;
    const ns = st.slice();
    ns[i] = asX ? (ns[i] === 2 ? 0 : 2) : ns[i] === 1 ? 0 : 1;
    sfx(asX ? "flip" : "place");
    setSt(ns);
    if (ans.every((v, k) => v === (ns[k] === 1))) {
      const s = Math.max(1, Math.round((Date.now() - t0) / 1000));
      setSec(s);
      setDone(true);
      submit(s);
    }
  };
  const rowOk = (r: number) => clues(st.slice(r * n, r * n + n).map((v) => v === 1)).join() === rows[r].join();
  const colOk = (c: number) => clues(Array.from({ length: n }, (_, r) => st[r * n + c] === 1)).join() === cols[c].join();

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(k); }} labels={[{ key: "easy", label: "5×5" }, { key: "normal", label: "8×8" }, { key: "hard", label: "10×10" }]} />
      <Stats items={[[tr("최고"), best ? tr("{0}초", best) : "-"]]} />
      <div className="row">
        <button type="button" className={`btn small ${xMode ? "primary" : ""}`} onClick={() => setXMode((v) => !v)} aria-pressed={xMode}>{tr("✕ 표시 모드 {0}", xMode ? tr("켜짐") : tr("꺼짐"))}</button>
        <span className="muted small">{tr("PC: 오른쪽 클릭 = ✕")}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `auto repeat(${n}, 1fr)`, gap: 2, maxWidth: 46 + n * 38, margin: "0 auto", width: "100%", fontSize: n > 8 ? 11 : 13 }}>
        <span />
        {cols.map((c, k) => (
          <span key={k} style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", fontWeight: 700, color: colOk(k) ? "var(--muted)" : undefined, lineHeight: 1.15 }}>
            {c.map((x, j) => <span key={j}>{x}</span>)}
          </span>
        ))}
        {Array.from({ length: n }, (_, r) => [
          <span key={`r${r}`} style={{ display: "flex", gap: 4, justifyContent: "flex-end", alignItems: "center", paddingRight: 4, fontWeight: 700, color: rowOk(r) ? "var(--muted)" : undefined }}>
            {rows[r].join(" ")}
          </span>,
          ...Array.from({ length: n }, (_, c) => {
            const i = r * n + c;
            return (
              <button key={i} type="button" className="cell-btn" onClick={() => tap(i, xMode)} onContextMenu={(e) => { e.preventDefault(); tap(i, true); }} aria-label={tr("{0}행 {1}열", r + 1, c + 1)} style={{ borderRadius: 3, background: st[i] === 1 ? "var(--text, #222)" : "var(--panel2)", fontSize: 14, color: "var(--muted)", borderRight: c % 5 === 4 ? "2px solid var(--muted)" : undefined, borderBottom: r % 5 === 4 ? "2px solid var(--muted)" : undefined }}>
                {st[i] === 2 ? "✕" : ""}
              </button>
            );
          }),
        ])}
      </div>
      {done && <Result title={tr("🎉 그림 완성!")} onRetry={() => reset()} share={{ text: tr("{0} {1}×{2}를 {3}초에 풀었어요!", name, n, n, sec), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}초", sec)}</p></Result>}
    </div>
  );
}
