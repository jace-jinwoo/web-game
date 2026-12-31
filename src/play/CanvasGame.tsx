"use client";

import { tr } from "../../lib/tr";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import { SCROLL_KEYS, gameKeyOk } from "../../lib/utils";
import Result from "./Result";
import { bgm, sfx, unlockAudio } from "./sound";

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
  /** 점수 대신 승패로 끝나는 게임의 결과 제목 (예: "🎉 승리!") */
  result?(): { title: string; win: boolean } | null;
}

/** 물리 계산 한 번에 진행하는 최대 시간. 느린 기기에서도 공·총알이 벽을 뚫고 지나가지 않게 잘게 나눠요 */
const STEP = 1 / 60;
/** 게임이 끝난 직후 누르고 있던 키로 바로 재시작되지 않게 하는 시간(ms) */
const RESTART_WAIT = 700;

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
  /** 화면 아래에 보여 줄 터치 버튼 (키 이름과 글자) */
  /** 난이도·곡마다 기록을 따로 남길 때 (예: "dance-step:easy") */
  recordKey?: string;
  pad?: { key: PadKey; label: string; aria: string }[];
};
export type PadKey = "left" | "right" | "up" | "down" | "action" | "b" | "c";
const PAD_PRESS: Record<PadKey, string> = { left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown", action: " ", b: "x", c: "c" };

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

export default function CanvasGame({ slug, create, help, unit = tr("점"), name, pad, recordKey = slug }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<ArcadeGame | null>(null);
  const [phase, setPhase] = useState<"ready" | "play" | "pause" | "over">("ready");
  const [score, setScore] = useState(0);
  const [hud, setHud] = useState("");
  const { best, submit } = useBest(`minigames:${recordKey}:best`, "max");
  const [isNewBest, setIsNewBest] = useState(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const input = useRef<Input>({ left: false, right: false, up: false, down: false, action: false, pressed: new Set(), tapped: false, pointer: null, swipe: null });
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const overAt = useRef(0);
  const [endTitle, setEndTitle] = useState("");

  const release = () => {
    const i = input.current;
    i.left = i.right = i.up = i.down = i.action = i.tapped = false;
    i.pressed.clear();
    i.pointer = null;
    i.swipe = null;
    swipeStart.current = null;
  };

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
    release();
    setScore(0);
    setHud(gameRef.current.hud?.() ?? "");
    setIsNewBest(false);
    setPhase("play");
    unlockAudio();
    sfx("start");
  }, [create]);

  // 일시정지·결과 화면에서는 배경음악도 멈춰요
  useEffect(() => bgm.hold(phase === "pause" || phase === "over"), [phase]);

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
      for (let rest = dt; rest > 1e-6 && !g.over; rest -= STEP) {
        g.update(Math.min(STEP, rest), input.current);
        input.current.pressed.clear();
        input.current.tapped = false;
        input.current.swipe = null;
      }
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
        setHud(g.hud?.() ?? "");
        const res = g.result?.() ?? null;
        const nb = submit(final);
        setIsNewBest(nb);
        setEndTitle(res ? res.title : "");
        sfx(res ? (res.win ? "win" : "lose") : nb ? "win" : "end");
        overAt.current = now;
        setPhase("over");
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onHide = () => {
      if (document.hidden) setPhase((p) => (p === "play" ? "pause" : p));
    };
    // 다른 창으로 넘어가면 누르고 있던 키가 눌린 채로 남지 않게 풀고 멈춰요
    const onBlur = () => {
      release();
      setPhase((p) => (p === "play" ? "pause" : p));
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("blur", onBlur);
    return () => {
      cancelAnimationFrame(raf);
      release();
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // 키보드
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (!gameKeyOk(e)) return;
      const p = phaseRef.current;
      if ((e.key === "Enter" || e.key === " ") && (p === "ready" || p === "over")) {
        e.preventDefault();
        if (!e.repeat && (p === "ready" || performance.now() - overAt.current > RESTART_WAIT)) start();
        return;
      }
      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        setPhase((ph) => (ph === "play" ? "pause" : ph === "pause" ? "play" : ph));
        return;
      }
      if (p === "pause" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        if (!e.repeat) setPhase("play");
        return;
      }
      if (SCROLL_KEYS.has(e.key) || e.key === "Enter") e.preventDefault();
      if (p !== "play") return;
      const k = KEYMAP[e.key];
      if (k) {
        input.current[k] = true;
        // 마우스가 화면 위에 그냥 놓여 있을 때 키보드 조작을 방해하지 않게 해요
        if (input.current.pointer && !input.current.pointer.down) input.current.pointer = null;
      }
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
  const onPointerUp = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") input.current.pointer = null;
    else if (input.current.pointer) input.current.pointer.down = false;
    input.current.action = false;
    swipeStart.current = null;
  };

  const padDown = (k: PadKey) => (e: React.PointerEvent) => {
    e.preventDefault();
    if (phaseRef.current !== "play") return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    if (k !== "b" && k !== "c") input.current[k] = true;
    input.current.pressed.add(PAD_PRESS[k]);
  };
  const padUp = (k: PadKey) => () => {
    if (k !== "b" && k !== "c") input.current[k] = false;
  };

  const g = gameRef.current;
  return (
    <div className="cg stack">
      <div className="stats">
        <span className="stat">
          {tr("점수")}{" "}<b>{score.toLocaleString()}</b>
        </span>
        <span className="stat">
          {tr("최고")}{" "}<b>{best !== null ? best.toLocaleString() : "-"}</b>
        </span>
        {hud && <span className="stat">{hud}</span>}
        {phase === "play" && (
          <button className="btn small" type="button" onClick={() => setPhase("pause")}>
            {tr("⏸ 일시정지")}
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
          aria-label={tr("{0} 게임 화면", name)}
        />
        {phase === "ready" && (
          <div className="cg-overlay">
            <p>{help}</p>
            <button className="btn primary" type="button" onClick={start}>
              {tr("▶ 시작하기")}
            </button>
            <span className="muted small">{tr("Enter·스페이스로도 시작해요")}</span>
          </div>
        )}
        {phase === "pause" && (
          <div className="cg-overlay">
            <p>{tr("일시정지")}</p>
            <button className="btn primary" type="button" onClick={() => setPhase("play")}>
              {tr("▶ 계속하기")}
            </button>
          </div>
        )}
        {phase === "over" && (
          <div className="cg-overlay">
            <Result
              title={endTitle || (isNewBest ? tr("🏆 최고 기록!") : tr("게임 끝"))}
              quiet
              onRetry={start}
              share={{ text: tr("{0} {1}{2}! 너도 도전해 볼래?", name, score.toLocaleString(), unit), path: `/${slug}` }}
            >
              <p style={{ margin: 0 }}>
                {score.toLocaleString()}
                {unit}
                {best !== null && !isNewBest ? tr(" · 최고 {0}{1}", best.toLocaleString(), unit) : ""}
              </p>
            </Result>
          </div>
        )}
      </div>
      {pad && (
        <div className="touch-pad" role="group" aria-label={tr("조작 버튼")}>
          {pad.map((b) => (
            <button key={b.key} type="button" data-k={b.key} aria-label={b.aria} onPointerDown={padDown(b.key)} onPointerUp={padUp(b.key)} onPointerCancel={padUp(b.key)} onContextMenu={(e) => e.preventDefault()}>
              {b.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
