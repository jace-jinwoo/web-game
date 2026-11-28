"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * 최고 기록을 localStorage 에 저장하고 불러오는 훅.
 * - mode "max": 클수록 좋은 기록(점수), "min": 작을수록 좋은 기록(시도 횟수·반응속도)
 * - 저장소를 못 쓰는 환경(시크릿 모드 등)에서도 오류 없이 이번 방문 동안만 기억해요.
 * - key 가 바뀌면(예: 난이도 변경) 해당 key 의 기록을 다시 불러와요.
 */
export function useBest(key: string, mode: "max" | "min" = "max") {
  const [best, setBest] = useState<number | null>(null);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    let v: number | null = null;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        const n = Number(raw);
        if (Number.isFinite(n)) v = n;
      }
    } catch {
      /* 무시 */
    }
    ref.current = v;
    setBest(v);
  }, [key]);

  /** 새 기록이면 저장하고 true 를 돌려줘요. */
  const submit = useCallback(
    (value: number) => {
      const prev = ref.current;
      if (prev !== null && (mode === "max" ? value <= prev : value >= prev)) return false;
      ref.current = value;
      setBest(value);
      try {
        window.localStorage.setItem(key, String(value));
      } catch {
        /* 무시 */
      }
      return true;
    },
    [key, mode],
  );

  return { best, submit };
}
