"use client";

import { tr } from "../../lib/tr";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useBest } from "../../lib/useBest";
import { gameKeyOk, onButton } from "../../lib/utils";
import { sfx } from "../play/sound";
import Result from "../play/Result";

/**
 * 제한 시간 동안 점수를 모으는 스낵 게임 공통 틀.
 * 시작 전 안내 → 카운트다운 진행 → 결과(최고 기록·공유)
 */
export function useTimed(seconds: number) {
  const [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const [left, setLeft] = useState(seconds);
  const end = useRef(0);
  useEffect(() => {
    if (phase !== "play") return;
    const id = setInterval(() => {
      const l = Math.max(0, (end.current - Date.now()) / 1000);
      setLeft(l);
      if (l <= 0) setPhase("over");
    }, 100);
    return () => clearInterval(id);
  }, [phase]);
  const start = useCallback(() => {
    end.current = Date.now() + seconds * 1000;
    setLeft(seconds);
    setPhase("play");
    sfx("start");
  }, [seconds]);
  const stop = useCallback(() => setPhase("over"), []);
  const addTime = useCallback((s: number) => {
    end.current += s * 1000;
  }, []);
  return { phase, left, start, stop, addTime, setPhase };
}

export function Ready({ title, desc, onStart, best, unit }: { title: string; desc: ReactNode; onStart: () => void; best: number | null; unit: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      // 버튼에 초점이 있으면 버튼이 알아서 눌리므로 두 번 시작되지 않게 해요
      if (e.key !== "Enter" || e.repeat || onButton(e) || !gameKeyOk(e)) return;
      onStart();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onStart]);
  return (
    <div className="panel stack" style={{ textAlign: "center", alignItems: "center" }}>
      <h2 style={{ margin: 0 }}>{title}</h2>
      <p style={{ margin: 0 }}>{desc}</p>
      {best !== null && <p className="muted" style={{ margin: 0 }}>{tr("내 최고 기록: {0}{1}", best.toLocaleString(), unit)}</p>}
      <button type="button" className="btn primary" onClick={onStart} autoFocus>{tr("시작 (Enter)")}</button>
    </div>
  );
}

export function SnackResult({ name, slug, score, unit, best, isNew, onRetry, title }: { name: string; slug: string; score: number; unit: string; best: number | null; isNew: boolean; onRetry: () => void; title?: string }) {
  return (
    <Result title={title ?? (isNew ? tr("🏆 새 최고 기록!") : tr("⏱️ 끝!"))} onRetry={onRetry} share={{ text: `${name} ${score.toLocaleString()}${unit}!`, path: `/${slug}` }}>
      <p className="big-num" style={{ margin: 0 }}>
        {score.toLocaleString()}
        <small style={{ fontSize: 18 }}>{unit}</small>
      </p>
      {best !== null && <p className="muted" style={{ margin: 0 }}>{tr("최고 {0}{1}", best.toLocaleString(), unit)}</p>}
    </Result>
  );
}

export function useRecord(slug: string, mode: "max" | "min" = "max", key = "best") {
  const { best, submit } = useBest(`minigames:${slug}:${key}`, mode);
  const [isNew, setIsNew] = useState(false);
  const save = useCallback((v: number) => setIsNew(submit(v)), [submit]);
  return { best, save, isNew };
}

/** 누르는 즉시 반응하는 버튼: 터치·마우스는 pointerdown, 키보드는 Enter·스페이스 */
export const press = (f: () => void) => ({
  onPointerDown: f,
  onKeyDown: (e: React.KeyboardEvent) => {
    if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return;
    e.preventDefault();
    f();
  },
});

export const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
