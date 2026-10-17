"use client";

import { useEffect, useRef, useState } from "react";
import { BreakoutEngine, H, W, type Hud } from "./engine";

const BEST_KEY = "minigames:breakout:best";

export default function Breakout() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engRef = useRef<BreakoutEngine | null>(null);
  const [hud, setHud] = useState<Hud>({ score: 0, lives: 3, level: 1, status: "ready", bricks: 0 });
  const [best, setBest] = useState(0);

  useEffect(() => {
    try {
      const v = Number(window.localStorage.getItem(BEST_KEY) ?? 0);
      if (Number.isFinite(v)) setBest(v);
    } catch {
      /* 무시 */
    }

    const eng = new BreakoutEngine();
    engRef.current = eng;
    eng.onChange = setHud;
    setHud(eng.hud());

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      eng.tick(now - last);
      last = now;
      const ctx = canvasRef.current?.getContext("2d");
      if (ctx) eng.draw(ctx);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowLeft") eng.keyDir = -1;
      else if (e.key === "ArrowRight") eng.keyDir = 1;
      else if (e.key === " " || e.key === "Enter") {
        if (eng.status === "ready") eng.launch();
        else if (eng.status === "clear") eng.nextLevel();
        else if (eng.status === "over") eng.newGame();
      } else return;
      e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.key === "ArrowLeft" && eng.keyDir < 0) || (e.key === "ArrowRight" && eng.keyDir > 0)) eng.keyDir = 0;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      eng.onChange = null;
    };
  }, []);

  useEffect(() => {
    if (hud.status !== "over") return;
    setBest((prev) => {
      if (hud.score <= prev) return prev;
      try {
        window.localStorage.setItem(BEST_KEY, String(hud.score));
      } catch {
        /* 무시 */
      }
      return hud.score;
    });
  }, [hud.status, hud.score]);

  const pointer = (clientX: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    engRef.current?.setPaddle(((clientX - rect.left) / rect.width) * W);
  };

  const tap = () => {
    const e = engRef.current;
    if (!e) return;
    if (e.status === "ready") e.launch();
    else if (e.status === "clear") e.nextLevel();
    else if (e.status === "over") e.newGame();
  };

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          점수 <b>{hud.score}</b>
        </span>
        <span className="stat">
          레벨 <b>{hud.level}</b>
        </span>
        <span className="stat">
          목숨 <b>{"❤️".repeat(Math.max(0, hud.lives)) || "—"}</b>
        </span>
        <span className="stat">
          최고 <b>{best}</b>
        </span>
      </div>

      <div
        className="arcade-wrap"
        onPointerMove={(e) => pointer(e.clientX)}
        onPointerDown={(e) => {
          pointer(e.clientX);
          tap();
        }}
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="arcade-canvas"
          aria-label="벽돌깨기 화면"
        />
        {hud.status !== "play" && (
          <div className="overlay">
            {hud.status === "ready" && (
              <>
                <h2>준비!</h2>
                <p className="muted">마우스·터치로 패들을 움직이고, 화면을 누르거나 스페이스바로 공을 발사하세요.</p>
              </>
            )}
            {hud.status === "clear" && (
              <>
                <h2>🎉 레벨 {hud.level} 클리어!</h2>
                <p className="muted">화면을 누르거나 스페이스바를 눌러 다음 레벨로!</p>
              </>
            )}
            {hud.status === "over" && (
              <>
                <h2>게임 오버</h2>
                <p className="muted">
                  점수 {hud.score} · 레벨 {hud.level}
                </p>
                <p className="muted">화면을 누르거나 스페이스바를 눌러 다시 시작!</p>
              </>
            )}
          </div>
        )}
      </div>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>
        조작: 마우스/터치로 이동 · 방향키 ← → · 스페이스바 발사. 패들 가장자리로 받으면 공이 비스듬히 날아가요.
      </p>
    </div>
  );
}
