"use client";

import { tr } from "../../../lib/tr";
import { useEffect, useState } from "react";
import { useBest } from "../../../lib/useBest";
import ShareButton from "../../../components/ShareButton";
import { dailySeed, getDaily, saveDaily, todayKST } from "../../../lib/daily";
import { conflicts, isComplete, makePuzzle, peers, type Grid, type Level } from "./logic";
import { sfx } from "../../play/sound";
import { gameKeyOk } from "../../../lib/utils";

const LEVELS: { key: Level; label: string }[] = [
  { key: "easy", label: tr("쉬움") },
  { key: "normal", label: tr("보통") },
  { key: "hard", label: tr("어려움") },
];

/** 난이도 3가지 + 오늘의 퍼즐(날짜마다 모두에게 같은 '보통' 판) */
type Mode = Level | "daily";
type State = { mode: Mode; level: Level; date: string; puzzle: Grid; solution: Grid; cur: Grid };

type Saved = State & { seconds: number; hints: number };

/** 모드마다 풀던 판을 따로 저장해요. 새로고침하거나 다른 난이도를 다녀와도 이어서 풀 수 있어요. */
const SAVE_KEY = (mode: Mode) => `minigames:sudoku:save:${mode}`;
const LAST_LEVEL_KEY = "minigames:sudoku:level";
const isMode = (v: unknown): v is Mode => v === "easy" || v === "normal" || v === "hard" || v === "daily";

function loadSaved(mode: Mode): Saved | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY(mode));
    if (!raw) return null;
    const v = JSON.parse(raw) as Saved;
    const okGrid = (g: unknown) => Array.isArray(g) && g.length === 81 && g.every((n) => Number.isInteger(n) && n >= 0 && n <= 9);
    const savedMode = v.mode ?? v.level; // 이전 버전 저장분 호환
    if (savedMode !== mode || !okGrid(v.puzzle) || !okGrid(v.solution) || !okGrid(v.cur)) return null;
    if (mode === "daily" && v.date !== todayKST()) return null; // 지난 날의 오늘의 퍼즐은 버려요
    return { ...v, mode, level: mode === "daily" ? "normal" : mode, date: v.date ?? todayKST() };
  } catch {
    return null;
  }
}

function writeSave(v: Saved | null, mode: Mode) {
  try {
    if (v) window.localStorage.setItem(SAVE_KEY(mode), JSON.stringify(v));
    else window.localStorage.removeItem(SAVE_KEY(mode));
    window.localStorage.setItem(LAST_LEVEL_KEY, mode);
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
  /** 오늘의 퍼즐을 이미 끝낸 상태로 열었는지 */
  const [dailyDone, setDailyDone] = useState(false);
  const { best, submit } = useBest(`minigames:sudoku:best:${state?.level ?? "easy"}`, "min");

  /** fresh 가 아니면 저장된 판을 이어서 풀어요. */
  const start = (mode: Mode, fresh = false) => {
    const level: Level = mode === "daily" ? "normal" : mode;
    const date = todayKST();
    const make = () => (mode === "daily" ? makePuzzle("normal", dailySeed(date, "sudoku")) : makePuzzle(level));
    setSel(null);
    setDailyDone(false);
    if (mode === "daily" && !fresh) {
      const done = getDaily("sudoku", date);
      if (done) {
        const { puzzle, solution } = make();
        setState({ mode, level, date, puzzle, solution, cur: [...solution] });
        setSeconds(Number(done.seconds) || 0);
        setHints(Number(done.hints) || 0);
        setResumed(false);
        setDailyDone(true);
        setWon(true);
        return;
      }
    }
    const saved = fresh ? null : loadSaved(mode);
    if (saved) {
      setState({ mode, level, date: saved.date, puzzle: saved.puzzle, solution: saved.solution, cur: saved.cur });
      setSeconds(saved.seconds);
      setHints(saved.hints);
      setResumed(saved.cur.some((v, i) => v !== saved.puzzle[i]));
    } else {
      const { puzzle, solution } = make();
      setState({ mode, level, date, puzzle, solution, cur: [...puzzle] });
      setSeconds(0);
      setHints(0);
      setResumed(false);
    }
    setWon(false);
  };

  useEffect(() => {
    let mode: Mode = "easy";
    try {
      // 주소가 /sudoku#daily 이면 오늘의 퍼즐로 열어요 (홈 화면의 '오늘의 도전' 링크)
      const v = window.location.hash === "#daily" ? "daily" : window.localStorage.getItem(LAST_LEVEL_KEY);
      if (isMode(v)) mode = v;
    } catch {
      /* 무시 */
    }
    start(mode);
  }, []);

  // 풀던 판 자동 저장 (끝난 판은 지워요)
  useEffect(() => {
    if (!state || dailyDone) return;
    writeSave(won ? null : { ...state, seconds, hints }, state.mode);
  }, [state, seconds, hints, won, dailyDone]);

  // 끝냈을 때: 힌트 없이 푼 기록만 최고 기록으로, 오늘의 퍼즐이면 오늘 결과로 남겨요
  useEffect(() => {
    if (!won || !state || dailyDone) return;
    if (hints === 0) submit(seconds);
    if (state.mode === "daily" && !getDaily("sudoku", state.date)) saveDaily("sudoku", { seconds, hints });
  }, [won]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!state || won) return;
    const t = window.setInterval(() => !document.hidden && setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [state, won]);

  const input = (n: number) => {
    if (!state || won || sel === null || state.puzzle[sel]) return;
    const cur = [...state.cur];
    cur[sel] = n;
    sfx(!n ? "flip" : conflicts(cur).has(sel) ? "bad" : "place");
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
      if (!state || !gameKeyOk(e)) return;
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

  if (!state) return <div className="panel center muted">{tr("퍼즐을 만드는 중…")}</div>;

  const bad = conflicts(state.cur);
  const wrongFilled = (i: number) => !state.puzzle[i] && state.cur[i] !== 0 && state.cur[i] !== state.solution[i];
  const selVal = sel !== null ? state.cur[sel] : 0;
  const near = sel !== null ? new Set(peers(sel)) : new Set<number>();
  const remaining = (n: number) => 9 - state.cur.filter((v) => v === n).length;

  return (
    <div className="stack">
      <div className="tabs" style={{ marginBottom: 0 }}>
        {LEVELS.map((l) => (
          <button key={l.key} className={`tab ${state.mode === l.key ? "on" : ""}`} onClick={() => start(l.key)}>
            {l.label}
          </button>
        ))}
        <button className={`tab ${state.mode === "daily" ? "on" : ""}`} onClick={() => start("daily")}>
          {tr("📅 오늘의 퍼즐")}
        </button>
      </div>

      <div className="stats">
        <span className="stat">
          ⏱ <b>{fmt(seconds)}</b>
        </span>
        <span className="stat">
          {tr("힌트 사용")}{" "}<b>{hints}</b>
        </span>
        <span className="stat">
          {tr("남은 칸")}{" "}<b>{state.cur.filter((v) => !v).length}</b>
        </span>
        <span className="stat">
          {tr("최고")}{" "}<b>{best !== null ? fmt(best) : "-"}</b>
        </span>
      </div>
      {resumed && !won && <p className="muted" style={{ margin: 0, fontSize: 14 }}>{tr("💾 풀던 판을 이어서 불러왔어요. 진행 상황은 자동으로 저장돼요.")}</p>}

      <div className="sd-wrap">
        <div className="sd-grid" role="grid" aria-label={tr("스도쿠 판")}>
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
              <button key={i} className={cls} onClick={() => setSel(i)} aria-label={tr("{0}행 {1}열 {2}", Math.floor(i / 9) + 1, (i % 9) + 1, v || tr("빈칸"))}>
                {v || ""}
              </button>
            );
          })}
        </div>
      </div>

      {won ? (
        <div className="result">
          <h2>{state.mode === "daily" ? tr("📅 {0} 오늘의 퍼즐 완료!", state.date) : tr("🎉 스도쿠 완성!")}</h2>
          <p className="muted">
            {tr("{0} 걸렸고 힌트는 {1}번 썼어요.{2}", fmt(seconds), hints, hints === 0 && best === seconds && !dailyDone ? tr(" 🏆 최고 기록!") : hints > 0 ? tr(" (힌트 없이 풀면 최고 기록에 남아요)") : "")}
          </p>
          {state.mode === "daily" && <p className="muted" style={{ margin: 0 }}>{tr("오늘의 퍼즐은 모두에게 같은 판이에요. 내일 새 퍼즐이 나와요.")}</p>}
          <div className="row" style={{ justifyContent: "center" }}>
            {state.mode === "daily" ? (
              <button className="btn primary" onClick={() => start("normal")}>
                {tr("보통 난이도 더 풀기")}
              </button>
            ) : (
              <button className="btn primary" onClick={() => start(state.mode, true)}>
                {tr("새 퍼즐")}
              </button>
            )}
            <ShareButton
              text={
                state.mode === "daily"
                  ? tr("📅 {0} 오늘의 스도쿠 {1}에 풀었어요! 힌트 {2}번. 같은 판으로 겨뤄 볼래?", state.date, fmt(seconds), hints)
                  : tr("스도쿠({0}) {1}에 풀었어요! 힌트 {2}번", LEVELS.find((l) => l.key === state.level)?.label, fmt(seconds), hints)
              }
              path={state.mode === "daily" ? "/sudoku#daily" : "/sudoku"}
            />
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
              {tr("⌫ 지우기")}
            </button>
            <button className="btn small" onClick={hint}>
              {tr("💡 힌트")}
            </button>
            <button className="btn small" onClick={() => start(state.mode, true)}>
              {state.mode === "daily" ? tr("↺ 처음부터") : tr("🔄 새 퍼즐")}
            </button>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            {tr("칸을 누르고 숫자를 고르세요. 키보드 숫자·방향키도 쓸 수 있어요. 규칙에 어긋나는 칸은 빨갛게 표시되고, 풀던 판은 난이도별로 자동 저장돼요.")}
          </p>
        </>
      )}
    </div>
  );
}
