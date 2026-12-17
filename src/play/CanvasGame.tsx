"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import { SCROLL_KEYS, gameAreaInView } from "../../lib/utils";
import Result from "./Result";

/** 캔버스 게임이 매 프레임 받는 입력 */
export type Input = {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  /** 스페이스·Enter 또는 화면 누르고 있는 중 */
  action: boolean;
  /** 이번 프레임에 새로 눌린 키 (예: "ArrowUp", " ") */
  pressed: Set<string>;
  /** 이번 프레임에 화면을 새로 눌렀는지 */
  tapped: boolean;
  /** 화면을 누르고 있는 위치 (게임 좌표) */
  pointer: { x: number; y: number; down: boolean } | null;
  /** 이번 프레임에 감지한 스와이프 방향 */
  swipe: "up" | "down" | "left" | "right" | null;
};

/** 캔버스 게임이 구현할 모양 */
export interface ArcadeGame {
  readonly width: number;
  readonly height: number;
  score: number;
  over: boolean;
  /** dt: 초 단위 경과 시간 */
  update(dt: number, input: Input): void;
  draw(ctx: CanvasRenderingContext2D): void;
  /** 화면 위 상태 표시 (예: "목숨 3 · 레벨 2") */
  hud?(): string;
}

type Props = {
  slug: string;
  /** 새 판 만들기 */
  create: () => ArcadeGame;
  /** 시작 화면 안내 */
  help: string;
  /** 점수 단위 */
  unit?: string;
  /** 공유 문구에 들어갈 게임 이름 */
  name: string;
};

const KEYMAP: Record<string, "left" | "right" | "up" | "down"> = {
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
};

export default function CanvasGame({ slug, create, help, unit = "점", name }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<ArcadeGame | null>(null);
  const [phase, setPhase] = useState<"ready" | "play" | "pause" | "over">("ready");
  const [score, setScore] = useState(0);
  const [hud, setHud] = useState("");
  const { best, submit } = useBest(`minigames:${slug}:best`, "max");
  const [isNewBest, setIsNewBest] = useState(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const input = useRef<Input>({ left: false, right: false, up: false, down: false, action: false, pressed: new Set(), tapped: false, pointer: null, swipe: null });
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  // 첫 화면: 게임 판을 한 번 그려 둬요
  useEffect(() => {
    gameRef.current = create();
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draw = () => {
    const c = canvasRef.current;
    const g = gameRef.current;
    if (!c || !g) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== g.width * dpr) {
      c.width = g.width * dpr;
      c.height = g.height * dpr;
    }
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.draw(ctx);
  };

  const start = useCallback(() => {
    gameRef.current = create();
    input.current.pressed.clear();
    setScore(0);
    setIsNewBest(false);
    setPhase("play");
  }, [create]);

  // 게임 루프
  useEffect(() => {
    if (phase !== "play") return;
    let raf = 0;
    let last = performance.now();
    let hudTick = 0;
    const loop = (now: number) => {
      const g = gameRef.current;
      if (!g) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.update(dt, input.current);
      input.current.pressed.clear();
      input.current.tapped = false;
      input.current.swipe = null;
      draw();
      hudTick += dt;
      if (hudTick > 0.1) {
        hudTick = 0;
        setScore(Math.floor(g.score));
        setHud(g.hud?.() ?? "");
      }
      if (g.over) {
        const final = Math.floor(g.score);
        setScore(final);
        setIsNewBest(submit(final));
        setPhase("over");
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onHide = () => {
      if (document.hidden) setPhase((p) => (p === "play" ? "pause" : p));
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // 키보드
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (!gameAreaInView()) return;
      const p = phaseRef.current;
      if ((e.key === "Enter" || e.key === " ") && (p === "ready" || p === "over")) {
        e.preventDefault();
        if (!e.repeat) start();
        return;
      }
      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        setPhase((ph) => (ph === "play" ? "pause" : ph === "pause" ? "play" : ph));
        return;
      }
      if (SCROLL_KEYS.has(e.key)) e.preventDefault();
      const k = KEYMAP[e.key];
      if (k) input.current[k] = true;
      if (e.key === " " || e.key === "Enter") input.current.action = true;
      if (!e.repeat) input.current.pressed.add(e.key);
    };
    const up = (e: KeyboardEvent) => {
      const k = KEYMAP[e.key];
      if (k) input.current[k] = false;
      if (e.key === " " || e.key === "Enter") input.current.action = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [start]);

  // 터치·마우스 → 게임 좌표
  const toGame = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const g = gameRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * g.width, y: ((e.clientY - r.top) / r.height) * g.height };
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (phaseRef.current !== "play") return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    const p = toGame(e);
    input.current.pointer = { ...p, down: true };
    input.current.tapped = true;
    input.current.action = true;
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (phaseRef.current !== "play") return;
    const p = toGame(e);
    const down = input.current.pointer?.down ?? false;
    input.current.pointer = { ...p, down };
    const s = swipeStart.current;
    if (down && s) {
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.hypot(dx, dy) > 28) {
        input.current.swipe = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
        swipeStart.current = { x: e.clientX, y: e.clientY };
      }
    }
  };
  const onPointerUp = () => {
    if (input.current.pointer) input.current.pointer.down = false;
    input.current.action = false;
    swipeStart.current = null;
  };

  const g = gameRef.current;
  return (
    <div className="cg stack">
      <div className="stats">
        <span className="stat">
          점수 <b>{score.toLocaleString()}</b>
        </span>
        <span className="stat">
          최고 <b>{best !== null ? best.toLocaleString() : "-"}</b>
        </span>
        {hud && <span className="stat">{hud}</span>}
        {phase === "play" && (
          <button className="btn small" type="button" onClick={() => setPhase("pause")}>
            ⏸ 일시정지
          </button>
        )}
      </div>
      <div className="cg-stage" style={{ aspectRatio: g ? `${g.width} / ${g.height}` : undefined, maxWidth: g ? Math.min(g.width * 1.5, 720) : 480 }}>
        <canvas
          ref={canvasRef}
          className="cg-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label={`${name} 게임 화면`}
        />
        {phase === "ready" && (
          <div className="cg-overlay">
            <p>{help}</p>
            <button className="btn primary" type="button" onClick={start}>
              ▶ 시작하기
            </button>
            <span className="muted small">Enter·스페이스로도 시작해요</span>
          </div>
        )}
        {phase === "pause" && (
          <div className="cg-overlay">
            <p>일시정지</p>
            <button className="btn primary" type="button" onClick={() => setPhase("play")}>
              ▶ 계속하기
            </button>
          </div>
        )}
        {phase === "over" && (
          <div className="cg-overlay">
            <Result
              title={isNewBest ? "🏆 최고 기록!" : "게임 끝"}
              onRetry={start}
              share={{ text: `${name} ${score.toLocaleString()}${unit}! 너도 도전해 볼래?`, path: `/${slug}` }}
            >
              <p style={{ margin: 0 }}>
                {score.toLocaleString()}
                {unit}
                {best !== null && !isNewBest ? ` · 최고 ${best.toLocaleString()}${unit}` : ""}
              </p>
            </Result>
          </div>
        )}
      </div>
    </div>
  );
}
