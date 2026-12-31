"use client";

import { tr } from "../../lib/tr";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import { SCROLL_KEYS, gameKeyOk } from "../../lib/utils";
import Result from "../play/Result";
import { LevelTabs, Stats, type LevelKey } from "./common";
import { makeMaze } from "./logic";
import { sfx } from "../play/sound";

const N: Record<LevelKey, number> = { easy: 8, normal: 13, hard: 18 };

export default function Maze({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("easy");
  const n = N[level];
  const [walls, setWalls] = useState<boolean[][]>([]);
  const [pos, setPos] = useState(0);
  const posRef = useRef(0); // 빠르게 연달아 눌러도 최신 위치에서 움직이도록
  const [trail, setTrail] = useState<Set<number>>(new Set([0]));
  const [done, setDone] = useState(false);
  const [sec, setSec] = useState(0);
  const t0 = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const { best, submit } = useBest(`minigames:${slug}:${level}:best`, "min");

  const reset = (lv = level) => {
    setWalls(makeMaze(N[lv], N[lv]));
    setPos(0);
    posRef.current = 0;
    setTrail(new Set([0]));
    setDone(false);
    t0.current = 0;
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => reset(), []);

  const go = useCallback(
    (d: 0 | 1 | 2 | 3) => {
      if (done || !walls.length) return;
      let p = posRef.current;
      const start = p;
      const path: number[] = [];
      // 갈림길이 나올 때까지 쭉 미끄러져요 (모바일에서 편하게). 지나온 칸도 모두 표시해요
      for (let k = 0; k < n * n; k++) {
        if (walls[p][d]) break;
        p = d === 0 ? p - n : d === 1 ? p + 1 : d === 2 ? p + n : p - 1;
        path.push(p);
        const open = walls[p].filter((w) => !w).length;
        if (open !== 2 || p === n * n - 1) break;
        if (!walls[p][d]) continue;
        break;
      }
      if (p === start) return;
      if (!t0.current) t0.current = Date.now();
      posRef.current = p;
      sfx("move");
      setPos(p);
      setTrail((t) => {
        const nt = new Set(t);
        path.forEach((c) => nt.add(c));
        return nt;
      });
      if (p === n * n - 1) {
        const s = Math.max(1, Math.round((Date.now() - t0.current) / 1000));
        setSec(s);
        setDone(true);
        submit(s);
      }
    },
    [done, walls, n, submit],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const m: Record<string, 0 | 1 | 2 | 3> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
      if (m[e.key] === undefined || !gameKeyOk(e)) return;
      if (SCROLL_KEYS.has(e.key)) e.preventDefault();
      go(m[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);
  if (!walls.length) return <div className="game-loading">{tr("미로 만드는 중…")}</div>;

  const line = "2px solid var(--text, #333)";
  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(k); }} />
      <Stats items={[[tr("최고"), best ? tr("{0}초", best) : "-"]]} />
      <div
        style={{ display: "grid", gridTemplateColumns: `repeat(${n}, 1fr)`, maxWidth: 460, width: "100%", margin: "0 auto", aspectRatio: "1", touchAction: "none" }}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const t = touch.current;
          if (!t) return;
          const dx = e.changedTouches[0].clientX - t.x;
          const dy = e.changedTouches[0].clientY - t.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
          go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
        }}
        aria-label={tr("미로 — 방향키나 밀기로 움직여요")}
      >
        {walls.map((w, i) => (
          <div key={i} style={{ borderTop: w[0] ? line : "2px solid transparent", borderRight: w[1] ? line : "2px solid transparent", borderBottom: w[2] ? line : "2px solid transparent", borderLeft: w[3] ? line : "2px solid transparent", background: trail.has(i) ? "rgba(66,165,245,.18)" : undefined, display: "flex", alignItems: "center", justifyContent: "center", fontSize: `min(${60 / n}vw, ${300 / n}px)`, lineHeight: 1 }}>
            {i === pos ? "🐭" : i === n * n - 1 ? "🧀" : ""}
          </div>
        ))}
      </div>
      <div className="pad-grid" style={{ maxWidth: 220 }}>
        <span />
        <button type="button" className="btn" onClick={() => go(0)} aria-label={tr("위")}>↑</button>
        <span />
        <button type="button" className="btn" onClick={() => go(3)} aria-label={tr("왼쪽")}>←</button>
        <button type="button" className="btn" onClick={() => go(2)} aria-label={tr("아래")}>↓</button>
        <button type="button" className="btn" onClick={() => go(1)} aria-label={tr("오른쪽")}>→</button>
      </div>
      {done && <Result title={tr("🧀 치즈 도착!")} onRetry={() => reset()} share={{ text: tr("{0} {1}×{2} 미로를 {3}초에 탈출!", name, n, n, sec), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}초", sec)}</p></Result>}
    </div>
  );
}
