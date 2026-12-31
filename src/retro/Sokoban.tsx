"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { SCROLL_KEYS, gameKeyOk } from "../../lib/utils";
import Result from "../play/Result";
import { sfx } from "../play/sound";
import { Stats } from "../board/common";
import { parseSok, sokMove, sokWon, type SokState } from "./sokoban";
import { SOK_LEVELS } from "./sokobanLevels";

type Save = { cleared: number; best: Record<number, number> };
const load = (slug: string): Save => {
  try {
    const v = JSON.parse(localStorage.getItem(`minigames:${slug}:save`) ?? "null");
    if (v && typeof v.cleared === "number" && v.best) return { cleared: Math.min(SOK_LEVELS.length, v.cleared), best: v.best };
  } catch {
    /* 무시 */
  }
  return { cleared: 0, best: {} };
};

export default function Sokoban({ slug, name }: { slug: string; name: string }) {
  const [lv, setLv] = useState(0);
  const [st, setSt] = useState<SokState>(() => parseSok(SOK_LEVELS[0].map));
  const [hist, setHist] = useState<{ s: SokState; push: boolean }[]>([]);
  const [save, setSave] = useState<Save>({ cleared: 0, best: {} });
  const [face, setFace] = useState(1);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const won = sokWon(st);
  const pushes = hist.filter((h) => h.push).length;

  const open = (k: number) => {
    setLv(k);
    setSt(parseSok(SOK_LEVELS[k].map));
    setHist([]);
  };
  useEffect(() => {
    const s = load(slug);
    setSave(s);
    open(Math.min(SOK_LEVELS.length - 1, s.cleared));
  }, [slug]);

  const go = (dx: number, dy: number) => {
    if (won) return;
    if (dx) setFace(dx);
    const r = sokMove(st, dx + dy * st.w);
    if (!r) return;
    sfx(r.push ? "place" : "move");
    if (r.push && [...r.s.box].some((b) => r.s.goal[b] && !st.box.has(b))) sfx("coin");
    setHist([...hist, { s: st, push: r.push }]);
    setSt(r.s);
    if (sokWon(r.s)) {
      const p = pushes + (r.push ? 1 : 0);
      const ns: Save = { cleared: Math.max(save.cleared, lv + 1), best: { ...save.best, [lv]: Math.min(save.best[lv] ?? Infinity, p) } };
      setSave(ns);
      try {
        localStorage.setItem(`minigames:${slug}:save`, JSON.stringify(ns));
        localStorage.setItem(`minigames:${slug}:best`, String(ns.cleared));
      } catch {
        /* 무시 */
      }
    }
  };
  const undo = () => {
    const h = hist[hist.length - 1];
    if (!h || won) return;
    setSt(h.s);
    setHist(hist.slice(0, -1));
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!gameKeyOk(e)) return;
      const m: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
      if (m[e.key]) {
        if (SCROLL_KEYS.has(e.key)) e.preventDefault();
        go(...m[e.key]);
      } else if (e.key === "z" || e.key === "Backspace") undo();
      else if (e.key === "r") open(lv);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="stack">
      <Stats items={[[tr("판"), `${lv + 1}/${SOK_LEVELS.length}`], [tr("밀기"), tr("{0} (최소 {1})", pushes, SOK_LEVELS[lv].par)], [tr("깬 판"), save.cleared]]} />
      <div className="row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn small" disabled={lv === 0} onClick={() => open(lv - 1)}>{tr("◀ 이전 판")}</button>
        <button type="button" className="btn small" disabled={lv >= Math.min(save.cleared, SOK_LEVELS.length - 1)} onClick={() => open(lv + 1)}>{tr("다음 판 ▶")}</button>
        <button type="button" className="btn small" disabled={!hist.length || won} onClick={undo}>{tr("↩ 되돌리기")}</button>
        <button type="button" className="btn small" onClick={() => open(lv)}>{tr("↺ 처음부터")}</button>
      </div>
      <div
        style={{ display: "grid", gridTemplateColumns: `repeat(${st.w}, 1fr)`, maxWidth: st.w * 48, width: "100%", margin: "0 auto", touchAction: "none", borderRadius: 10, overflow: "hidden" }}
        aria-label={tr("창고 — 방향키나 밀기로 움직여요")}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const t = touch.current;
          if (!t) return;
          const dx = e.changedTouches[0].clientX - t.x;
          const dy = e.changedTouches[0].clientY - t.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
          if (Math.abs(dx) > Math.abs(dy)) go(Math.sign(dx), 0);
          else go(0, Math.sign(dy));
        }}
      >
        {st.wall.map((w, i) => (
          <div key={i} style={{ aspectRatio: "1", background: w ? "#6d4c41" : "#efdcc3", boxShadow: w ? "inset 0 0 0 2px #5d4037" : "inset 0 0 0 1px rgba(0,0,0,.05)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", fontSize: "clamp(18px,7vw,32px)", lineHeight: 1 }}>
            {st.goal[i] && <span style={{ position: "absolute", width: "34%", aspectRatio: "1", borderRadius: "50%", background: "#ef5350" }} />}
            {st.box.has(i) && <span style={{ position: "relative", filter: st.goal[i] ? "hue-rotate(70deg) saturate(1.6)" : undefined }}>📦</span>}
            {st.me === i && <span style={{ position: "relative", transform: face < 0 ? "scaleX(-1)" : undefined }}>🐹</span>}
          </div>
        ))}
      </div>
      <div className="pad-grid" style={{ maxWidth: 220 }}>
        <span />
        <button type="button" className="btn" onClick={() => go(0, -1)} aria-label={tr("위")}>↑</button>
        <span />
        <button type="button" className="btn" onClick={() => go(-1, 0)} aria-label={tr("왼쪽")}>←</button>
        <button type="button" className="btn" onClick={() => go(0, 1)} aria-label={tr("아래")}>↓</button>
        <button type="button" className="btn" onClick={() => go(1, 0)} aria-label={tr("오른쪽")}>→</button>
      </div>
      {won && (
        <Result title={pushes <= SOK_LEVELS[lv].par ? tr("🏆 최소 밀기로 성공!") : tr("🎉 상자를 모두 옮겼어요!")} onRetry={() => open(lv + 1 < SOK_LEVELS.length ? lv + 1 : 0)} retryLabel={lv + 1 < SOK_LEVELS.length ? tr("다음 판") : tr("첫 판부터")} share={{ text: tr("{0} {1}판을 {2}번 밀어서 성공!", name, lv + 1, pushes), path: `/${slug}` }}>
          <p style={{ margin: 0 }}>{tr("{0}번 밀기 (최소 {1}번)", pushes, SOK_LEVELS[lv].par)}</p>
        </Result>
      )}
    </div>
  );
}
