"use client";

import { useEffect, useState } from "react";
import { useBest } from "../../../lib/useBest";
import ShareButton from "../../../components/ShareButton";
import { conflicts, isComplete, makePuzzle, peers, type Grid, type Level } from "./logic";

const LEVELS: { key: Level; label: string }[] = [
  { key: "easy", label: "쉬움" },
  { key: "normal", label: "보통" },
  { key: "hard", label: "어려움" },
];

type State = { level: Level; puzzle: Grid; solution: Grid; cur: Grid };

type Saved = State & { seconds: number; hints: number };

/** 난이도마다 풀던 판을 따로 저장해요. 새로고침하거나 다른 난이도를 다녀와도 이어서 풀 수 있어요. */
const SAVE_KEY = (level: Level) => `minigames:sudoku:save:${level}`;
const LAST_LEVEL_KEY = "minigames:sudoku:level";

function loadSaved(level: Level): Saved | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY(level));
    if (!raw) return null;
    const v = JSON.parse(raw) as Saved;
    const okGrid = (g: unknown) => Array.isArray(g) && g.length === 81 && g.every((n) => Number.isInteger(n) && n >= 0 && n <= 9);
    if (v.level !== level || !okGrid(v.puzzle) || !okGrid(v.solution) || !okGrid(v.cur)) return null;
    return v;
  } catch {
    return null;
  }
}

function writeSave(v: Saved | null, level: Level) {
  try {
    if (v) window.localStorage.setItem(SAVE_KEY(level), JSON.stringify(v));
    else window.localStorage.removeItem(SAVE_KEY(level));
    window.localStorage.setItem(LAST_LEVEL_KEY, level);
  } catch {
    /* 저장소를 못 쓰는 환경에서는 저장 없이 진행 */
  }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function Sudoku() {
  const [state, setState] = useState<State | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [hints, setHints] = useState(0);
  const [won, setWon] = useState(false);
  const [resumed, setResumed] = useState(false);
  const { best, submit } = useBest(`minigames:sudoku:best:${state?.level ?? "easy"}`, "min");

  /** fresh 가 아니면 저장된 판을 이어서 풀어요. */
  const start = (level: Level, fresh = false) => {
    const saved = fresh ? null : loadSaved(level);
    if (saved) {
      setState({ level, puzzle: saved.puzzle, solution: saved.solution, cur: saved.cur });
      setSeconds(saved.seconds);
      setHints(saved.hints);
      setResumed(saved.cur.some((v, i) => v !== saved.puzzle[i]));
    } else {
      const { puzzle, solution } = makePuzzle(level);
      setState({ level, puzzle, solution, cur: [...puzzle] });
      setSeconds(0);
      setHints(0);
      setResumed(false);
    }
    setSel(null);
    setWon(false);
  };

  useEffect(() => {
    let level: Level = "easy";
    try {
      const v = window.localStorage.getItem(LAST_LEVEL_KEY);
      if (v === "easy" || v === "normal" || v === "hard") level = v;
    } catch {
      /* 무시 */
    }
    start(level);
  }, []);

  // 풀던 판 자동 저장 (끝난 판은 지워요)
  useEffect(() => {
    if (!state) return;
    writeSave(won ? null : { ...state, seconds, hints }, state.level);
  }, [state, seconds, hints, won]);

  // 힌트 없이 푼 기록만 최고 기록으로 남겨요
  useEffect(() => {
    if (won && hints === 0) submit(seconds);
  }, [won]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!state || won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [state, won]);

  const input = (n: number) => {
    if (!state || won || sel === null || state.puzzle[sel]) return;
    const cur = [...state.cur];
    cur[sel] = n;
    setState({ ...state, cur });
    if (isComplete(cur, state.solution)) setWon(true);
  };

  const hint = () => {
    if (!state || won) return;
    const empties = state.cur.map((v, i) => (v !== state.solution[i] ? i : -1)).filter((i) => i >= 0);
    if (!empties.length) return;
    const i = sel !== null && empties.includes(sel) ? sel : empties[Math.floor(Math.random() * empties.length)];
    const cur = [...state.cur];
    cur[i] = state.solution[i];
    setState({ ...state, cur });
    setSel(i);
    setHints((h) => h + 1);
    if (isComplete(cur, state.solution)) setWon(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!state || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-9]$/.test(e.key)) input(Number(e.key));
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") input(0);
      else if (sel !== null) {
        const r = Math.floor(sel / 9);
        const c = sel % 9;
        if (e.key === "ArrowUp") setSel(((r + 8) % 9) * 9 + c);
        else if (e.key === "ArrowDown") setSel(((r + 1) % 9) * 9 + c);
        else if (e.key === "ArrowLeft") setSel(r * 9 + ((c + 8) % 9));
        else if (e.key === "ArrowRight") setSel(r * 9 + ((c + 1) % 9));
        else return;
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!state) return <div className="panel center muted">퍼즐을 만드는 중…</div>;

  const bad = conflicts(state.cur);
  const wrongFilled = (i: number) => !state.puzzle[i] && state.cur[i] !== 0 && state.cur[i] !== state.solution[i];
  const selVal = sel !== null ? state.cur[sel] : 0;
  const near = sel !== null ? new Set(peers(sel)) : new Set<number>();
  const remaining = (n: number) => 9 - state.cur.filter((v) => v === n).length;

  return (
    <div className="stack">
      <div className="tabs" style={{ marginBottom: 0 }}>
        {LEVELS.map((l) => (
          <button key={l.key} className={`tab ${state.level === l.key ? "on" : ""}`} onClick={() => start(l.key)}>
            {l.label}
          </button>
        ))}
      </div>

      <div className="stats">
        <span className="stat">
          ⏱ <b>{fmt(seconds)}</b>
        </span>
        <span className="stat">
          힌트 사용 <b>{hints}</b>
        </span>
        <span className="stat">
          남은 칸 <b>{state.cur.filter((v) => !v).length}</b>
        </span>
        <span className="stat">
          최고 <b>{best !== null ? fmt(best) : "-"}</b>
        </span>
      </div>
      {resumed && !won && <p className="muted" style={{ margin: 0, fontSize: 14 }}>💾 풀던 판을 이어서 불러왔어요. 진행 상황은 자동으로 저장돼요.</p>}

      <div className="sd-wrap">
        <div className="sd-grid" role="grid" aria-label="스도쿠 판">
          {state.cur.map((v, i) => {
            const given = state.puzzle[i] !== 0;
            const cls = [
              "sd-cell",
              given ? "given" : "",
              sel === i ? "sel" : near.has(i) ? "near" : "",
              v && v === selVal && sel !== i ? "same" : "",
              bad.has(i) || wrongFilled(i) ? "err" : "",
              i % 9 === 2 || i % 9 === 5 ? "br" : "",
              Math.floor(i / 9) === 2 || Math.floor(i / 9) === 5 ? "bb" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button key={i} className={cls} onClick={() => setSel(i)} aria-label={`${Math.floor(i / 9) + 1}행 ${(i % 9) + 1}열 ${v || "빈칸"}`}>
                {v || ""}
              </button>
            );
          })}
        </div>
      </div>

      {won ? (
        <div className="result">
          <h2>🎉 스도쿠 완성!</h2>
          <p className="muted">
            {fmt(seconds)} 걸렸고 힌트는 {hints}번 썼어요.
            {hints === 0 && best === seconds ? " 🏆 최고 기록!" : hints > 0 ? " (힌트 없이 풀면 최고 기록에 남아요)" : ""}
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={() => start(state.level, true)}>
              새 퍼즐
            </button>
            <ShareButton text={`스도쿠(${LEVELS.find((l) => l.key === state.level)?.label}) ${fmt(seconds)}에 풀었어요! 힌트 ${hints}번`} path="/sudoku" />
          </div>
        </div>
      ) : (
        <>
          <div className="sd-pad">
            {Array.from({ length: 9 }, (_, k) => k + 1).map((n) => (
              <button key={n} className="btn" disabled={remaining(n) <= 0} onClick={() => input(n)}>
                {n}
                <small>{remaining(n)}</small>
              </button>
            ))}
          </div>
          <div className="row">
            <button className="btn small" onClick={() => input(0)}>
              ⌫ 지우기
            </button>
            <button className="btn small" onClick={hint}>
              💡 힌트
            </button>
            <button className="btn small" onClick={() => start(state.level, true)}>
              🔄 새 퍼즐
            </button>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            칸을 누르고 숫자를 고르세요. 키보드 숫자·방향키도 쓸 수 있어요. 규칙에 어긋나는 칸은 빨갛게 표시되고, 풀던 판은 난이도별로 자동 저장돼요.
          </p>
        </>
      )}
    </div>
  );
}
