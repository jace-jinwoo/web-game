"use client";

import { tr } from "../../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { N, aiMove, count, initialBoard, legalMoves, place, type AiLevel, type Board } from "./logic";
import { sfx } from "../../play/sound";

const LEVELS: { key: AiLevel; label: string }[] = [
  { key: "easy", label: tr("쉬움") },
  { key: "normal", label: tr("보통") },
  { key: "hard", label: tr("어려움") },
];

export default function Reversi() {
  const [level, setLevel] = useState<AiLevel>("normal");
  const [board, setBoard] = useState<Board>(initialBoard);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [last, setLast] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [over, setOver] = useState(false);
  const timer = useRef<number | null>(null);

  const clear = () => {
    if (timer.current) window.clearTimeout(timer.current);
  };

  const reset = (lv: AiLevel = level) => {
    clear();
    setLevel(lv);
    setBoard(initialBoard());
    setTurn(1);
    setLast(null);
    setMsg("");
    setOver(false);
  };

  useEffect(() => clear, []);

  /** 다음 차례를 정한다. 둘 곳이 없으면 넘기고, 둘 다 없으면 끝낸다. */
  const advance = (b: Board, next: 1 | 2, lv: AiLevel) => {
    const other: 1 | 2 = next === 1 ? 2 : 1;
    if (legalMoves(b, next).length) {
      setTurn(next);
      setMsg("");
      if (next === 2) {
        timer.current = window.setTimeout(() => {
          const m = aiMove(b, 2, lv);
          const nb = place(b, m, 2);
          sfx("place");
          setBoard(nb);
          setLast(m);
          advance(nb, 1, lv);
        }, 500);
      }
    } else if (legalMoves(b, other).length) {
      setMsg(next === 1 ? tr("둘 곳이 없어 내 차례를 넘겼어요.") : tr("컴퓨터가 둘 곳이 없어 차례를 넘겼어요."));
      advance(b, other, lv);
    } else {
      setOver(true);
      setTurn(1);
    }
  };

  const play = (i: number) => {
    if (over || turn !== 1) return;
    if (!legalMoves(board, 1).includes(i)) return;
    sfx("place");
    const nb = place(board, i, 1);
    setBoard(nb);
    setLast(i);
    advance(nb, 2, level);
  };

  const mine = turn === 1 && !over ? new Set(legalMoves(board, 1)) : new Set<number>();
  const { black, white } = count(board);

  return (
    <div className="stack">
      <div className="tabs" style={{ marginBottom: 0 }}>
        {LEVELS.map((l) => (
          <button key={l.key} className={`tab ${level === l.key ? "on" : ""}`} onClick={() => reset(l.key)}>
            {tr("컴퓨터 {0}", l.label)}
          </button>
        ))}
      </div>

      <div className="stats">
        <span className="stat">
          {tr("나 ●")}{" "}<b>{black}</b>
        </span>
        <span className="stat">
          {tr("컴퓨터 ○")}{" "}<b>{white}</b>
        </span>
        <span className="stat">{over ? tr("게임 끝") : turn === 1 ? tr("내 차례 (흑)") : tr("컴퓨터 생각 중…")}</span>
      </div>
      <div className="toast ok">{msg}</div>

      <div className="rv-wrap">
        <div className="rv-board" role="grid" aria-label={tr("리버시 판")}>
          {board.map((v, i) => (
            <button
              key={i}
              className={`rv-cell${mine.has(i) ? " can" : ""}${last === i ? " last" : ""}`}
              onClick={() => play(i)}
              disabled={!mine.has(i)}
              aria-label={tr("{0}행 {1}열 {2}", Math.floor(i / N) + 1, (i % N) + 1, v === 1 ? tr("흑") : v === 2 ? tr("백") : mine.has(i) ? tr("둘 수 있음") : tr("빈칸"))}
            >
              {v !== 0 && <span className={`rv-disc d${v}`} />}
            </button>
          ))}
        </div>
      </div>

      {over && (
        <div className="result">
          <h2>{black > white ? tr("🎉 내가 이겼어요!") : black < white ? tr("🤖 컴퓨터가 이겼어요") : tr("🤝 비겼어요")}</h2>
          <p className="muted">
            {tr("흑 {0} : 백 {1}", black, white)}
          </p>
          <button className="btn primary" onClick={() => reset()}>
            {tr("다시 하기")}
          </button>
        </div>
      )}
      {!over && (
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          {tr("점이 찍힌 칸에 둘 수 있어요. 상대 돌을 내 돌 사이에 끼우면 모두 뒤집혀요. 판이 가득 차거나 둘 곳이 없으면 돌이 많은 쪽이 이겨요.")}
        </p>
      )}
    </div>
  );
}
