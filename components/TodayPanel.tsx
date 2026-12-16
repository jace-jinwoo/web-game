"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getDaily, getStreak, todayKST, type Streak } from "../lib/daily";

/** 홈 화면 '오늘의 도전': 연속 기록과 오늘의 퍼즐 2종 (이 기기에만 저장) */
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
    <section className="today panel" aria-label="오늘의 도전">
      <div className="today-head">
        <h2>📅 오늘의 도전 <span className="muted small">{todayKST()}</span></h2>
        <span className="streak" title="하루에 한 게임 이상 하면 이어져요">
          {s && s.current > 0 ? `🔥 ${s.current}일 연속` : "🔥 오늘 시작해 연속 기록을 쌓아 보세요"}
        </span>
      </div>
      <div className="today-grid">
        <Link href="/sudoku#daily" className={`today-card${sudoku ? " done" : ""}`}>
          <strong>🔢 오늘의 스도쿠</strong>
          <span>{sudoku ? `✅ ${fmt(Number(sudoku.seconds))}에 완료` : "모두에게 같은 판 · 보통 난이도"}</span>
        </Link>
        <Link href="/choseong#daily" className={`today-card${cho ? " done" : ""}`}>
          <strong>🔤 오늘의 초성퀴즈</strong>
          <span>{cho ? `✅ ${cho.score}점 (${cho.ok}/10)` : "모두에게 같은 10문제"}</span>
        </Link>
      </div>
      <p className="muted small" style={{ margin: 0 }}>
        {s ? `오늘 ${s.today.length}개 게임을 했어요 · 최장 연속 ${s.best}일 · 지금까지 ${s.totalDays}일 방문` : ""}{" "}
        · <Link href="/my">내 기록 보기·백업</Link>
      </p>
    </section>
  );
}
