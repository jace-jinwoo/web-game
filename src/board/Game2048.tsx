"use client";

import { tr } from "../../lib/tr";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import { SCROLL_KEYS, gameKeyOk } from "../../lib/utils";
import Result from "../play/Result";
import { Stats } from "./common";
import { canMove2048, slide2048, spawn2048 } from "./logic";
import { sfx } from "../play/sound";

const COLORS: Record<number, string> = { 2: "#eee4da", 4: "#ede0c8", 8: "#f2b179", 16: "#f59563", 32: "#f67c5f", 64: "#f65e3b", 128: "#edcf72", 256: "#edcc61", 512: "#edc850", 1024: "#edc53f", 2048: "#edc22e" };
const start = () => spawn2048(spawn2048(Array(16).fill(0)));

export default function Game2048({ slug, name }: { slug: string; name: string }) {
  const [g, setG] = useState<number[]>(() => Array(16).fill(0));
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);
  const [keep, setKeep] = useState(false);
  const { best, submit } = useBest(`minigames:${slug}:best`, "max");
  const over = g.some(Boolean) && !canMove2048(g);
  const touch = useRef<{ x: number; y: number } | null>(null);
  // 키를 빠르게 연달아 눌러도 입력이 빠지지 않도록 최신 판·점수를 ref 로도 들고 있어요
  const live = useRef({ g, score });
  live.current = { g, score };

  useEffect(() => setG(start()), []);
  const move = useCallback(
    (d: "L" | "R" | "U" | "D") => {
      const cur = live.current;
      if (!canMove2048(cur.g) || (won && !keep)) return;
      const r = slide2048(cur.g, d);
      if (!r.moved) return;
      const ng = spawn2048(r.g);
      sfx(r.gained ? "coin" : "move");
      const s = cur.score + r.gained;
      live.current = { g: ng, score: s };
      setG(ng);
      setScore(s);
      submit(s);
      if (!won && ng.includes(2048)) setWon(true);
    },
    [won, keep, submit],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, "L" | "R" | "U" | "D"> = { ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", ArrowDown: "D", a: "L", d: "R", w: "U", s: "D" };
      if (!map[e.key] || !gameKeyOk(e)) return;
      if (SCROLL_KEYS.has(e.key)) e.preventDefault();
      move(map[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);
  const reset = () => {
    setG(start());
    setScore(0);
    setWon(false);
    setKeep(false);
  };

  return (
    <div className="stack">
      <Stats items={[[tr("점수"), score.toLocaleString()], [tr("최고"), (best ?? 0).toLocaleString()], [tr("최대 타일"), Math.max(...g)]]} />
      <div
        className="board-grid"
        style={{ gridTemplateColumns: "repeat(4, 1fr)", maxWidth: 400, background: "#bbada0", padding: 8, borderRadius: 12, gap: 8, touchAction: "none" }}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const t = touch.current;
          if (!t) return;
          const dx = e.changedTouches[0].clientX - t.x;
          const dy = e.changedTouches[0].clientY - t.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : dy > 0 ? "D" : "U");
        }}
        aria-label={tr("2048 판 — 방향키나 밀기로 움직여요")}
      >
        {g.map((v, i) => (
          <div key={i} className="cell-btn" style={{ background: v ? COLORS[v] ?? "#3c3a32" : "#cdc1b4", color: v > 4 ? "#fff" : "#776e65", border: "none", fontSize: v >= 1024 ? "clamp(16px,5vw,26px)" : "clamp(20px,6vw,34px)" }}>
            {v || ""}
          </div>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "center" }}>
        {(["U", "L", "D", "R"] as const).map((d) => (
          <button key={d} type="button" className="btn small" onClick={() => move(d)} aria-label={{ U: tr("위"), L: tr("왼쪽"), D: tr("아래"), R: tr("오른쪽") }[d]}>
            {{ U: "↑", L: "←", D: "↓", R: "→" }[d]}
          </button>
        ))}
      </div>
      {(over || (won && !keep)) && (
        <Result title={over ? tr("더 움직일 수 없어요") : tr("🎉 2048 달성!")} onRetry={reset} share={{ text: tr("{0} {1}점 (최대 {2})", name, score.toLocaleString(), Math.max(...g)), path: `/${slug}` }} extra={!over ? <button className="btn" type="button" onClick={() => setKeep(true)}>{tr("계속하기")}</button> : undefined}>
          <p style={{ margin: 0 }}>{tr("{0}점", score.toLocaleString())}</p>
        </Result>
      )}
    </div>
  );
}
