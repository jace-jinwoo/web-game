"use client";

import { SCROLL_KEYS, gameAreaInView } from "../../../lib/utils";
import { useEffect, useRef, useState } from "react";
import { H, ShooterEngine, W, type Hud } from "./engine";
import { useBest } from "../../../lib/useBest";

const BEST_KEY = "minigames:shooter:best";

export default function Shooter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engRef = useRef<ShooterEngine | null>(null);
  const [hud, setHud] = useState<Hud>({ score: 0, lives: 3, wave: 0, power: 1, status: "ready" });
  const { best, submit } = useBest(BEST_KEY);

  useEffect(() => {
    const eng = new ShooterEngine();
    engRef.current = eng;
    eng.onChange = setHud;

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

    const keys = new Set<string>();
    const sync = () => {
      eng.keyX = (keys.has("ArrowRight") || keys.has("d") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("a") ? 1 : 0);
      eng.keyY = (keys.has("ArrowDown") || keys.has("s") ? 1 : 0) - (keys.has("ArrowUp") || keys.has("w") ? 1 : 0);
    };
    // Caps Lock 이나 Shift 가 눌려 있어도 같은 키로 보도록 소문자로 맞춰요
    const norm = (k: string) => (k.length === 1 ? k.toLowerCase() : k);
    const onDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = norm(e.key);
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "a", "d", "w", "s"].includes(k)) {
        keys.add(k);
        sync();
      } else if ((k === " " || k === "Enter") && eng.status !== "play") {
        if (eng.canRestart()) eng.start();
      } else if (SCROLL_KEYS.has(e.key) && gameAreaInView()) {
        // 게임 중 스페이스 등을 눌러도 페이지가 내려가지 않게 해요
      } else return;
      e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => {
      keys.delete(norm(e.key));
      sync();
    };
    const onBlur = () => {
      keys.clear();
      sync();
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("blur", onBlur);
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      eng.onChange = null;
    };
  }, []);

  useEffect(() => {
    if (hud.status === "over") submit(hud.score);
  }, [hud.status, hud.score, submit]);

  const aim = (clientX: number, clientY: number, touch: boolean) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    const y = ((clientY - rect.top) / rect.height) * H;
    // 터치할 때는 손가락에 기체가 가려지지 않도록 조금 위에 둬요
    engRef.current?.setTarget(x, touch ? y - 50 : y);
  };

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          점수 <b>{hud.score}</b>
        </span>
        <span className="stat">
          웨이브 <b>{hud.wave}</b>
        </span>
        <span className="stat">
          목숨 <b>{"❤️".repeat(Math.max(0, hud.lives)) || "—"}</b>
        </span>
        <span className="stat">
          화력 <b>{"★".repeat(hud.power)}</b>
        </span>
        <span className="stat">
          최고 <b>{best ?? 0}</b>
        </span>
      </div>

      <div
        className="arcade-wrap"
        onPointerMove={(e) => aim(e.clientX, e.clientY, e.pointerType === "touch")}
        onPointerDown={(e) => {
          aim(e.clientX, e.clientY, e.pointerType === "touch");
          const eng = engRef.current;
          if (eng && eng.status !== "play" && eng.canRestart()) eng.start();
        }}
      >
        <canvas ref={canvasRef} width={W} height={H} className="arcade-canvas" aria-label="비행기 슈팅 화면" />
        {hud.status !== "play" && (
          <div className="overlay">
            <h2>{hud.status === "over" ? "게임 오버" : "🚀 비행기 슈팅"}</h2>
            {hud.status === "over" && (
              <p className="muted">
                점수 {hud.score} · 웨이브 {hud.wave}
              </p>
            )}
            <p className="muted">화면을 누르거나 스페이스바를 눌러 {hud.status === "over" ? "다시 시작" : "시작"}!</p>
          </div>
        )}
      </div>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>
        조작: 마우스/터치로 이동 · 방향키 또는 WASD. 총알은 자동 발사예요. ⭐을 먹으면 화력이 오르고 💖은 목숨을 채워요. 5웨이브마다 보스가 나와요.
      </p>
    </div>
  );
}
