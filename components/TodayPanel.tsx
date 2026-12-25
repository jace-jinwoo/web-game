"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getDaily, getStreak, type Streak } from "../lib/daily";

/** 홈 화면 '오늘의 도전' 한 줄: 오늘의 퍼즐 2종과 연속 기록 (이 기기에만 저장) */
export default function TodayPanel() {
  const [s, setS] = useState<Streak | null>(null);
  const [sudoku, setSudoku] = useState<Record<string, number | string> | null>(null);
  const [cho, setCho] = useState<Record<string, number | string> | null>(null);

  useEffect(() => {
    const load = () => {
      setS(getStreak());
      setSudoku(getDaily("sudoku"));
      setCho(getDaily("choseong"));
    };
    load();
    window.addEventListener("minigames:progress", load);
    window.addEventListener("focus", load);
    return () => {
      window.removeEventListener("minigames:progress", load);
      window.removeEventListener("focus", load);
    };
  }, []);

  const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <section className="today" aria-labelledby="h-today">
      <h2 id="h-today">📅 오늘의 도전</h2>
      <Link href="/sudoku#daily" className={`today-card${sudoku ? " done" : ""}`}>
        {sudoku ? `✅ 스도쿠 ${fmt(Number(sudoku.seconds))}` : "스도쿠"}
      </Link>
      <Link href="/choseong#daily" className={`today-card${cho ? " done" : ""}`}>
        {cho ? `✅ 초성 ${cho.score}점` : "초성퀴즈"}
      </Link>
      {s && s.current > 0 && (
        <span className="streak" title="하루에 한 게임 이상 하면 이어져요">
          🔥 {s.current}일<span className="streak-word"> 연속</span>
        </span>
      )}
    </section>
  );
}
