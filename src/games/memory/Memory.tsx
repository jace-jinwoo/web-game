"use client";

import { tr } from "../../../lib/tr";
import { useEffect, useRef, useState } from "react";
import ShareButton from "../../../components/ShareButton";
import { dealCards, MEM_LEVELS, type Card, type MemLevel } from "./logic";
import { useBest } from "../../../lib/useBest";
import { sfx } from "../../play/sound";

const BEST_KEY = "minigames:memory:best:";

export default function Memory() {
  const [level, setLevel] = useState<MemLevel>(MEM_LEVELS[0]);
  const [cards, setCards] = useState<Card[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const { best, submit } = useBest(BEST_KEY + level.key, "min");
  const lock = useRef(false);
  const timer = useRef<number | null>(null);

  const start = (lv: MemLevel) => {
    if (timer.current) window.clearTimeout(timer.current);
    lock.current = false;
    setLevel(lv);
    setCards(dealCards(lv.cols, lv.rows));
    setPicked([]);
    setTries(0);
  };

  useEffect(() => {
    start(MEM_LEVELS[0]);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const matchedCount = cards.filter((c) => c.matched).length;
  const done = cards.length > 0 && matchedCount === cards.length;

  useEffect(() => {
    if (done) submit(tries);
  }, [done, tries, submit]);

  const flip = (id: number) => {
    if (lock.current) return;
    const card = cards[id];
    if (card.open || card.matched) return;

    const open = cards.map((c) => (c.id === id ? { ...c, open: true } : c));
    sfx("flip");
    const nextPicked = [...picked, id];
    setCards(open);
    setPicked(nextPicked);

    if (nextPicked.length === 2) {
      setTries((t) => t + 1);
      lock.current = true;
      const [a, b] = nextPicked;
      const same = open[a].face === open[b].face;
      timer.current = window.setTimeout(
        () => {
          setCards((cs) =>
            cs.map((c) => (c.id === a || c.id === b ? { ...c, open: same, matched: same ? true : c.matched } : c)),
          );
          sfx(same ? "ok" : "move");
          setPicked([]);
          lock.current = false;
        },
        same ? 350 : 800,
      );
    }
  };

  return (
    <div className="stack">
      <div className="tabs" style={{ marginBottom: 0 }}>
        {MEM_LEVELS.map((l) => (
          <button key={l.key} className={`tab ${level.key === l.key ? "on" : ""}`} onClick={() => start(l)}>
            {l.label}
          </button>
        ))}
      </div>

      <div className="stats">
        <span className="stat">
          {tr("시도")}{" "}<b>{tries}</b>{tr("번")}
        </span>
        <span className="stat">
          {tr("찾은 짝")}{" "}<b>{matchedCount / 2}</b> / {cards.length / 2}
        </span>
        <span className="stat">
          {tr("최고 기록")}{" "}<b>{best === null ? "-" : tr("{0}번", best)}</b>
        </span>
      </div>

      <div className="mm-grid" style={{ gridTemplateColumns: `repeat(${level.cols}, 1fr)` }}>
        {cards.map((c) => (
          <button
            key={c.id}
            className={`mm-card ${c.open || c.matched ? "open" : ""} ${c.matched ? "matched" : ""}`}
            onClick={() => flip(c.id)}
            aria-label={c.open || c.matched ? c.face : tr("뒤집힌 카드")}
          >
            <span className="mm-face">{c.open || c.matched ? c.face : "❓"}</span>
          </button>
        ))}
      </div>

      {done && (
        <div className="result">
          <h2>{tr("🎉 모든 짝을 찾았어요!")}</h2>
          <p className="muted">{tr("{0}번 만에 끝냈어요.", tries)}</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={() => start(level)}>
              {tr("다시 하기")}
            </button>
            <ShareButton text={tr("메모리카드 {0} 단계를 {1}번 만에 끝냈어요! 🃏", level.label, tries)} path="/memory" />
          </div>
        </div>
      )}
    </div>
  );
}
