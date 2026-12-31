"use client";

import { tr } from "../../../lib/tr";
import { useEffect, useState } from "react";
import ShareButton from "../../../components/ShareButton";
import { FLOOD_LEVELS, PALETTE, fill, isFlooded, newGame, type FloodLevel } from "./logic";
import { sfx } from "../../play/sound";

export default function Flood() {
  const [level, setLevel] = useState<FloodLevel>(FLOOD_LEVELS[0]);
  const [board, setBoard] = useState<number[]>([]);
  const [limit, setLimit] = useState(0);
  const [moves, setMoves] = useState(0);

  const start = (lv: FloodLevel) => {
    const g = newGame(lv);
    setLevel(lv);
    setBoard(g.board);
    setLimit(g.limit);
    setMoves(0);
  };

  useEffect(() => {
    start(FLOOD_LEVELS[0]);
  }, []);

  const won = board.length > 0 && isFlooded(board);
  const lost = !won && moves >= limit && board.length > 0;

  const pick = (c: number) => {
    if (won || lost) return;
    const next = fill(board, level.size, c);
    if (!next) return;
    sfx("pop");
    setBoard(next);
    setMoves((m) => m + 1);
  };

  return (
    <div className="stack">
      <div className="tabs" style={{ marginBottom: 0 }}>
        {FLOOD_LEVELS.map((l) => (
          <button key={l.key} className={`tab ${level.key === l.key ? "on" : ""}`} onClick={() => start(l)}>
            {l.label}
          </button>
        ))}
      </div>

      <div className="stats">
        <span className="stat">
          {tr("남은 횟수")}{" "}<b>{Math.max(0, limit - moves)}</b> / {limit}
        </span>
      </div>

      <div className="fl-board" style={{ gridTemplateColumns: `repeat(${level.size}, 1fr)` }} aria-label={tr("색 채우기 판")}>
        {board.map((c, i) => (
          <i key={i} className={i === 0 ? "origin" : ""} style={{ background: PALETTE[c] }} />
        ))}
      </div>

      {won || lost ? (
        <div className="result">
          <h2>{won ? tr("🎉 한 가지 색으로 통일!") : tr("😭 횟수를 모두 썼어요")}</h2>
          <p className="muted">{won ? tr("{0}번 만에 성공했어요. (제한 {1}번)", moves, limit) : tr("다시 도전해 보세요. 매번 풀 수 있는 판이에요.")}</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={() => start(level)}>
              {tr("새 판")}
            </button>
            {won && <ShareButton text={tr("색 채우기 {0}를 {1}번 만에 성공! (제한 {2}번) 🎨", level.label, moves, limit)} path="/flood" />}
          </div>
        </div>
      ) : (
        <>
          <div className="fl-pad">
            {PALETTE.slice(0, level.colors).map((col, c) => (
              <button
                key={c}
                style={{ background: col }}
                disabled={board[0] === c}
                onClick={() => pick(c)}
                aria-label={tr("{0}번 색", c + 1)}
              />
            ))}
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            {tr("왼쪽 위 칸에서 시작해요. 색을 고르면 이어진 영역이 그 색으로 바뀌며 번져 나가요. 판 전체를 한 색으로 만들면 이겨요.")}
          </p>
        </>
      )}
    </div>
  );
}
