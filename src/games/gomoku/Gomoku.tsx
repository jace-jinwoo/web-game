"use client";

import { tr } from "../../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { N, aiMove, emptyBoard, isFull, winLine, type Board } from "./logic";
import { sfx } from "../../play/sound";

type Result = null | { who: 1 | 2 | 0; line: number[] };

export default function Gomoku() {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [last, setLast] = useState<number | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [thinking, setThinking] = useState(false);
  const [humanFirst, setHumanFirst] = useState(true);
  const timer = useRef<number | null>(null);

  const reset = (first: boolean) => {
    if (timer.current) window.clearTimeout(timer.current);
    setHumanFirst(first);
    const b = emptyBoard();
    setResult(null);
    setLast(null);
    if (first) {
      setBoard(b);
      setThinking(false);
    } else {
      const m = aiMove(b, 2);
      b[m] = 2;
      setBoard(b);
      setLast(m);
      setThinking(false);
    }
  };

  useEffect(() => {
    reset(true);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const play = (i: number) => {
    if (result || thinking || board[i]) return;
    const b = [...board] as Board;
    b[i] = 1;
    sfx("place");
    const line = winLine(b, i);
    setBoard(b);
    setLast(i);
    if (line) return setResult({ who: 1, line });
    if (isFull(b)) return setResult({ who: 0, line: [] });

    setThinking(true);
    timer.current = window.setTimeout(() => {
      const m = aiMove(b, 2);
      const nb = [...b] as Board;
      nb[m] = 2;
      sfx("place");
      setBoard(nb);
      setLast(m);
      setThinking(false);
      const l2 = winLine(nb, m);
      if (l2) setResult({ who: 2, line: l2 });
      else if (isFull(nb)) setResult({ who: 0, line: [] });
    }, 350);
  };

  /** 먼저 두는 쪽이 흑(s1)이에요. v: 1 = 나, 2 = 컴퓨터 */
  const colorOf = (v: number) => ((v === 1) === humanFirst ? 1 : 2);
  const lineSet = new Set(result?.line ?? []);
  const stones = board.filter(Boolean).length;

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          {tr("나")}{" "}<b>{humanFirst ? tr("● 흑") : tr("○ 백")}</b>
        </span>
        <span className="stat">
          {tr("컴퓨터")}{" "}<b>{humanFirst ? tr("○ 백") : tr("● 흑")}</b>
        </span>
        <span className="stat">
          {tr("{0} · 수", result ? tr("게임 끝") : thinking ? tr("컴퓨터 생각 중…") : tr("내 차례"))}{" "}<b>{stones}</b>
        </span>
      </div>

      <div className="gm-wrap">
        <div className="gm-board" style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }} role="grid" aria-label={tr("오목판")}>
          {board.map((v, i) => {
            const r = Math.floor(i / N);
            const c = i % N;
            return (
              <button
                key={i}
                className={`gm-cell${r === 0 ? " t" : ""}${r === N - 1 ? " b" : ""}${c === 0 ? " l" : ""}${c === N - 1 ? " r" : ""}`}
                onClick={() => play(i)}
                disabled={!!result || thinking || v !== 0}
                aria-label={tr("{0}행 {1}열 {2}", r + 1, c + 1, v === 0 ? tr("빈칸") : colorOf(v) === 1 ? tr("흑돌") : tr("백돌"))}
              >
                {v !== 0 && (
                  <span className={`gm-stone s${colorOf(v)}${last === i ? " last" : ""}${lineSet.has(i) ? " win" : ""}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {result && (
        <div className="result">
          <h2>{result.who === 1 ? tr("🎉 오목 완성! 내가 이겼어요") : result.who === 2 ? tr("🤖 컴퓨터가 이겼어요") : tr("🤝 무승부")}</h2>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={() => reset(true)}>
              {tr("내가 먼저")}
            </button>
            <button className="btn" onClick={() => reset(false)}>
              {tr("컴퓨터가 먼저")}
            </button>
          </div>
        </div>
      )}

      {!result && (
        <div className="row">
          <button className="btn small" onClick={() => reset(humanFirst)}>
            {tr("🔄 다시 시작")}
          </button>
          <span className="muted" style={{ fontSize: 14 }}>
            {tr("가로·세로·대각선으로 먼저 5개를 이으면 이겨요.")}
          </span>
        </div>
      )}
    </div>
  );
}
