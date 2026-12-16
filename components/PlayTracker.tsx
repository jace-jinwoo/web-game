"use client";

import { useEffect } from "react";
import { markPlayedToday } from "../lib/daily";

/** 게임 화면을 실제로 조작하면(누르거나 키 입력) 오늘 플레이한 것으로 기록해 연속 기록을 이어 줘요. */
export default function PlayTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const area = document.querySelector(".shell-body");
    if (!area) return;
    const mark = () => {
      markPlayedToday(slug);
      area.removeEventListener("pointerdown", mark);
      window.removeEventListener("keydown", onKey);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && area.contains(t)) mark();
      else if (!t || t === document.body) mark();
    };
    area.addEventListener("pointerdown", mark);
    window.addEventListener("keydown", onKey);
    return () => {
      area.removeEventListener("pointerdown", mark);
      window.removeEventListener("keydown", onKey);
    };
  }, [slug]);
  return null;
}
