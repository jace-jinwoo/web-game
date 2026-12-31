"use client";

import { tr } from "../../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { BreakoutEngine, H, W, type Hud } from "./engine";
import { useBest } from "../../../lib/useBest";
import { gameKeyOk } from "../../../lib/utils";

const BEST_KEY = "minigames:breakout:best";

export default function Breakout() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engRef = useRef<BreakoutEngine | null>(null);
  const [hud, setHud] = useState<Hud>({ score: 0, lives: 3, level: 1, status: "ready", bricks: 0 });
  const { best, submit } = useBest(BEST_KEY);

  useEffect(() => {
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
      if (!gameKeyOk(e)) return;
      if (e.key === "ArrowLeft") eng.keyDir = -1;
      else if (e.key === "ArrowRight") eng.keyDir = 1;
      else if (e.key === " " || e.key === "Enter") {
        if (e.repeat) return e.preventDefault();
        if (eng.status === "ready") eng.launch();
        else if (eng.status === "clear") eng.nextLevel();
        else if (eng.status === "over" && eng.canRestart()) eng.newGame();
      } else return;
      e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.key === "ArrowLeft" && eng.keyDir < 0) || (e.key === "ArrowRight" && eng.keyDir > 0)) eng.keyDir = 0;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    const onBlur = () => {
      eng.keyDir = 0;
    };
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("blur", onBlur);
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      eng.onChange = null;
    };
  }, []);

  useEffect(() => {
    if (hud.status === "over") submit(hud.score);
  }, [hud.status, hud.score, submit]);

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
    else if (e.status === "over" && e.canRestart()) e.newGame();
  };

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          {tr("점수")}{" "}<b>{hud.score}</b>
        </span>
        <span className="stat">
          {tr("레벨")}{" "}<b>{hud.level}</b>
        </span>
        <span className="stat">
          {tr("목숨")}{" "}<b>{"❤️".repeat(Math.max(0, hud.lives)) || "—"}</b>
        </span>
        <span className="stat">
          {tr("최고")}{" "}<b>{best ?? 0}</b>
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
          aria-label={tr("벽돌깨기 화면")}
        />
        {hud.status !== "play" && (
          <div className="overlay">
            {hud.status === "ready" && (
              <>
                <h2>{tr("준비!")}</h2>
                <p className="muted">{tr("마우스·터치로 패들을 움직이고, 화면을 누르거나 스페이스바로 공을 발사하세요.")}</p>
              </>
            )}
            {hud.status === "clear" && (
              <>
                <h2>{tr("🎉 레벨 {0} 클리어!", hud.level)}</h2>
                <p className="muted">{tr("화면을 누르거나 스페이스바를 눌러 다음 레벨로!")}</p>
              </>
            )}
            {hud.status === "over" && (
              <>
                <h2>{tr("게임 오버")}</h2>
                <p className="muted">
                  {tr("점수 {0} · 레벨 {1}", hud.score, hud.level)}
                </p>
                <p className="muted">{tr("화면을 누르거나 스페이스바를 눌러 다시 시작!")}</p>
              </>
            )}
          </div>
        )}
      </div>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>
        {tr("조작: 마우스/터치로 이동 · 방향키 ← → · 스페이스바 발사. 패들 가장자리로 받으면 공이 비스듬히 날아가요.")}
      </p>
    </div>
  );
}
