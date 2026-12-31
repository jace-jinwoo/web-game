"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { SCROLL_KEYS, gameKeyOk, onButton } from "../../lib/utils";
import { sfx } from "../../src/play/sound";
import { CELL, COLS, ROWS, STAGE_COUNT, TetrisEngine, type Hud } from "../../lib/tetris";

const NEXT_SIZE = 120;
const BEST_KEY = "minigames:blocks:best";

const randomStage = () => 1 + Math.floor(Math.random() * STAGE_COUNT);

export default function BlockStack() {
  const boardRef = useRef<HTMLCanvasElement>(null);
  const nextRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<TetrisEngine | null>(null);
  const [hud, setHud] = useState<Hud>({
    stage: 1,
    theme: "",
    garbage: 0,
    startLevel: 1,
    score: 0,
    lines: 0,
    level: 1,
    status: "idle",
  });
  const [best, setBest] = useState(0);
  const [stageInput, setStageInput] = useState("");

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(BEST_KEY) ?? 0);
      if (Number.isFinite(saved)) setBest(saved);
    } catch {
      /* 저장소를 쓸 수 없는 환경이면 무시 */
    }

    const eng = new TetrisEngine(1);
    engineRef.current = eng;
    eng.onChange = (h) => setHud(h);
    // 열 때마다 무작위 스테이지로 시작해요. (브라우저에서만 실행)
    eng.loadStage(randomStage());

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      eng.tick(dt);
      const bctx = boardRef.current?.getContext("2d");
      if (bctx) eng.draw(bctx);
      const nctx = nextRef.current?.getContext("2d");
      if (nctx) eng.drawNext(nctx, NEXT_SIZE);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onKey = (e: KeyboardEvent) => {
      if (!gameKeyOk(e)) return;

      if (eng.status === "idle" || eng.status === "over") {
        if (e.key === "Enter") {
          if (onButton(e)) return; // 버튼에 초점이 있으면 그 버튼이 눌려요
          e.preventDefault();
          if (!e.repeat) eng.start();
        } else if (SCROLL_KEYS.has(e.key) ) {
          // 게임 오버 뒤 계속 누르던 키 때문에 페이지가 내려가 결과 화면을 놓치지 않게 해요
          e.preventDefault();
        }
        return;
      }

      switch (e.key) {
        case "ArrowLeft":
          eng.move(-1);
          break;
        case "ArrowRight":
          eng.move(1);
          break;
        case "ArrowDown":
          eng.softDrop();
          break;
        case "ArrowUp":
        case "x":
        case "X":
          eng.rotate();
          break;
        case " ":
          if (!e.repeat) eng.hardDrop();
          break;
        case "p":
        case "P":
        case "Escape":
          eng.togglePause();
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    // 다른 탭·창으로 가면 자동으로 멈춰요
    const onAway = () => {
      if (eng.status === "playing") eng.togglePause();
    };
    window.addEventListener("blur", onAway);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", onAway);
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

  const eng = () => engineRef.current;

  const goStage = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(stageInput);
    if (!Number.isFinite(n) || n < 1 || n > STAGE_COUNT) return;
    eng()?.loadStage(n);
    setStageInput("");
  };

  return (
    <div className="stack">
      <div className="panel stack stage-bar">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <strong style={{ fontSize: 20 }}>{tr("스테이지 #{0}", hud.stage)}</strong>
            <span className="muted">
              {" "}{tr("· {0} · 장애물 {1}줄 · 시작 Lv.{2}", tr(hud.theme), hud.garbage, hud.startLevel)}
            </span>
          </div>
          <button className="btn small" onClick={() => eng()?.loadStage(randomStage())}>
            {tr("🎲 다른 스테이지")}
          </button>
        </div>
        <form className="row" onSubmit={goStage}>
          <input
            className="field"
            style={{ flex: "0 1 180px", fontSize: 15, padding: "8px 12px" }}
            type="number"
            min={1}
            max={STAGE_COUNT}
            value={stageInput}
            onChange={(e) => setStageInput(e.target.value)}
            placeholder={tr("번호 입력 (1~{0})", STAGE_COUNT)}
            aria-label={tr("스테이지 번호")}
          />
          <button className="btn small" type="submit">
            {tr("이동")}
          </button>
          <span className="muted" style={{ fontSize: 13 }}>
            {tr("같은 번호는 항상 같은 판이에요.")}
          </span>
        </form>
      </div>

      <div className="blocks-layout">
        <div className="board-wrap">
          <canvas ref={boardRef} width={COLS * CELL} height={ROWS * CELL} />
          {hud.status === "idle" && (
            <div className="overlay">
              <h2>{tr("준비되셨나요?")}</h2>
              <button className="btn primary" onClick={() => eng()?.start()}>
                {tr("게임 시작")}
              </button>
              <span className="muted">{tr("Enter 키로도 시작할 수 있어요")}</span>
            </div>
          )}
          {hud.status === "paused" && (
            <div className="overlay">
              <h2>{tr("일시정지")}</h2>
              <button className="btn primary" onClick={() => eng()?.togglePause()}>
                {tr("계속하기")}
              </button>
            </div>
          )}
          {hud.status === "over" && (
            <div className="overlay">
              <h2>{tr("게임 오버")}</h2>
              <div>{tr("점수 {0}점", hud.score.toLocaleString())}</div>
              <button className="btn primary" onClick={() => eng()?.start()}>
                {tr("같은 스테이지 다시")}
              </button>
              <button className="btn" onClick={() => eng()?.loadStage(randomStage())}>
                {tr("다른 스테이지")}
              </button>
            </div>
          )}
        </div>

        <aside className="side">
          <div className="panel next-box">
            <div className="muted" style={{ marginBottom: 8 }}>
              {tr("다음 블록")}
            </div>
            <canvas ref={nextRef} width={NEXT_SIZE} height={NEXT_SIZE} />
          </div>
          <div className="panel stack" style={{ gap: 6 }}>
            <div>
              <span className="muted">{tr("점수")}</span>
              <div style={{ fontSize: 26, fontWeight: 800 }}>{hud.score.toLocaleString()}</div>
            </div>
            <div className="row" style={{ gap: 18 }}>
              <div>
                <span className="muted">{tr("레벨")}</span>
                <div style={{ fontWeight: 800 }}>{hud.level}</div>
              </div>
              <div>
                <span className="muted">{tr("줄")}</span>
                <div style={{ fontWeight: 800 }}>{hud.lines}</div>
              </div>
              <div>
                <span className="muted">{tr("최고")}</span>
                <div style={{ fontWeight: 800 }}>{best.toLocaleString()}</div>
              </div>
            </div>
          </div>
          <button
            className="btn"
            onClick={() => eng()?.togglePause()}
            disabled={hud.status !== "playing" && hud.status !== "paused"}
          >
            {hud.status === "paused" ? tr("계속하기") : tr("일시정지 (P)")}
          </button>
          <div className="muted" style={{ fontSize: 13 }}>
            {tr("← → 이동 · ↑ 회전 · ↓ 천천히 · Space 한 번에")}
          </div>
        </aside>
      </div>

      <div className="pad" aria-label={tr("터치 컨트롤")}>
        <button onClick={() => eng()?.move(-1)} aria-label={tr("왼쪽")}>
          ◀
        </button>
        <button onClick={() => eng()?.rotate()} aria-label={tr("회전")}>
          ⟳
        </button>
        <button onClick={() => eng()?.move(1)} aria-label={tr("오른쪽")}>
          ▶
        </button>
        <button onClick={() => eng()?.softDrop()} aria-label={tr("아래로")}>
          ▼
        </button>
        <button onClick={() => eng()?.hardDrop()} aria-label={tr("바닥까지")}>
          ⤓
        </button>
      </div>
    </div>
  );
}
