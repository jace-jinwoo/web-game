"use client";

import { useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { LevelTabs, Stats, type LevelKey } from "./common";
import { mineField, neighbors, reveal } from "./logic";
import { sfx } from "../play/sound";

const CFG: Record<LevelKey, [number, number, number]> = { easy: [9, 9, 10], normal: [12, 12, 24], hard: [14, 16, 40] };
const NUM = ["", "#1976d2", "#388e3c", "#d32f2f", "#7b1fa2", "#ff8f00", "#0097a7", "#424242", "#9e9e9e"];

export default function Minesweeper({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("easy");
  const [w, h, mines] = CFG[level];
  const [field, setField] = useState<boolean[] | null>(null);
  const [open, setOpen] = useState<boolean[]>(() => Array(w * h).fill(false));
  const [flag, setFlag] = useState<boolean[]>(() => Array(w * h).fill(false));
  const [flagMode, setFlagMode] = useState(false);
  const [state, setState] = useState<"play" | "win" | "lose">("play");
  const [time, setTime] = useState(0);
  const t0 = useRef(0);
  const { best, submit } = useBest(`minigames:${slug}:${level}:best`, "min");

  const reset = (lv = level) => {
    const [W, Hh] = CFG[lv];
    setField(null);
    setOpen(Array(W * Hh).fill(false));
    setFlag(Array(W * Hh).fill(false));
    setState("play");
    setTime(0);
  };
  useEffect(() => {
    if (!field || state !== "play") return;
    const id = setInterval(() => setTime(Math.floor((Date.now() - t0.current) / 1000)), 500);
    return () => clearInterval(id);
  }, [field, state]);

  const count = (f: boolean[], i: number) => neighbors(i, w, h).filter((j) => f[j]).length;
  const act = (i: number, asFlag: boolean) => {
    if (state !== "play") return;
    if (asFlag) {
      if (!open[i]) sfx("flip");
      if (!open[i]) setFlag((p) => p.map((v, k) => (k === i ? !v : v)));
      return;
    }
    if (flag[i]) return;
    let f = field;
    if (!f) {
      f = mineField(w, h, mines, i);
      setField(f);
      t0.current = Date.now();
    }
    let o: boolean[];
    if (open[i]) {
      // 숫자 칸을 누르면, 깃발 수가 맞을 때 주변을 한 번에 열어요
      const ns = neighbors(i, w, h);
      if (ns.filter((j) => flag[j]).length !== count(f, i)) return;
      o = open;
      for (const j of ns) if (!flag[j] && !o[j]) o = reveal(f, o, j, w, h);
    } else o = reveal(f, open, i, w, h);
    if (o !== open) sfx("pop");
    setOpen(o);
    if (o.some((v, k) => v && f![k])) {
      setState("lose");
      setOpen(o.map((v, k) => v || f![k]));
    } else if (o.filter(Boolean).length === w * h - mines) {
      const sec = Math.max(1, Math.round((Date.now() - t0.current) / 1000));
      setTime(sec);
      setState("win");
      submit(sec);
    }
  };

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(k); }} labels={[{ key: "easy", label: "초급 9×9" }, { key: "normal", label: "중급 12×12" }, { key: "hard", label: "고급 14×16" }]} />
      <Stats items={[["💣 남은 지뢰", mines - flag.filter(Boolean).length], ["⏱️", `${time}초`], ["최고", best ? `${best}초` : "-"]]} />
      <div className="row">
        <button type="button" className={`btn small ${flagMode ? "primary" : ""}`} onClick={() => setFlagMode((v) => !v)} aria-pressed={flagMode}>
          🚩 깃발 모드 {flagMode ? "켜짐" : "꺼짐"}
        </button>
        <span className="muted small">PC: 오른쪽 클릭 = 깃발</span>
      </div>
      <div className="board-grid" style={{ gridTemplateColumns: `repeat(${w}, 1fr)`, gap: 2, maxWidth: w * 40 }}>
        {open.map((o, i) => {
          const n = field && !field[i] ? count(field, i) : 0;
          return (
            <button
              key={i}
              type="button"
              className="cell-btn"
              onClick={() => act(i, flagMode)}
              onContextMenu={(e) => {
                e.preventDefault();
                act(i, true);
              }}
              aria-label={o ? (field?.[i] ? "지뢰" : `숫자 ${n}`) : flag[i] ? "깃발" : "닫힌 칸"}
              style={{ borderRadius: 4, fontSize: "clamp(12px,3.4vw,18px)", background: o ? (field?.[i] ? "#ef5350" : "var(--panel)") : "var(--panel2)", color: NUM[n] }}
            >
              {o ? (field?.[i] ? "💣" : n || "") : flag[i] ? "🚩" : ""}
            </button>
          );
        })}
      </div>
      {state !== "play" && (
        <Result title={state === "win" ? "🎉 지뢰를 모두 피했어요!" : "💥 펑! 지뢰를 밟았어요"} onRetry={() => reset()} share={state === "win" ? { text: `${name} ${CFG[level][0]}×${CFG[level][1]} ${time}초 클리어!`, path: `/${slug}` } : undefined}>
          {state === "win" && <p style={{ margin: 0 }}>{time}초</p>}
        </Result>
      )}
    </div>
  );
}
