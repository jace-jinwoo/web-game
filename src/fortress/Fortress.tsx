"use client";

import { tr } from "../../lib/tr";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import { SCROLL_KEYS, gameKeyOk, onButton } from "../../lib/utils";
import Result from "../play/Result";
import { BLAST, H, MODES, W, WATER, aiAim, damage, explode, groundY, makeTerrain, simulate, type Tank } from "./engine";
import { sfx } from "../play/sound";

const LEVELS = [
  { key: "easy", label: tr("쉬움"), skill: 0.25 },
  { key: "normal", label: tr("보통"), skill: 0.6 },
  { key: "hard", label: tr("어려움"), skill: 0.88 },
] as const;

const MAPS = [
  { key: "tank", label: tr("🏞️ 언덕") },
  { key: "moon", label: tr("🌙 달 (저중력)") },
  { key: "island", label: tr("🏝️ 섬") },
] as const;

type Shot = { path: [number, number][]; i: number; hit: string; x: number; y: number; by: 0 | 1 };

export default function Fortress({ slug, name }: { slug: string; name: string }) {
  const [modeKey, setModeKey] = useState<keyof typeof MODES>("tank");
  const mode = MODES[modeKey];
  const canvas = useRef<HTMLCanvasElement>(null);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>(LEVELS[1]);
  const st = useRef({ terrain: [] as number[], tanks: [] as Tank[], wind: 0, shot: null as Shot | null, boom: null as { x: number; y: number; r: number } | null, trail: [] as [number, number][], fuel: 60 });
  const [turn, setTurn] = useState<0 | 1 | -1>(0); // 0 나, 1 컴퓨터, -1 끝
  const [, force] = useState(0);
  const [msg, setMsg] = useState("");
  const [result, setResult] = useState<{ win: boolean; score: number } | null>(null);
  const { best, submit } = useBest(`minigames:${slug}:best`, "max");
  const busy = useRef(false);
  // 판 번호: 판을 새로 시작하거나 화면을 떠나면, 이전 판의 포탄·예약이 새 판을 건드리지 못하게 해요
  const gid = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (f: () => void, ms: number) => {
    const id = gid.current;
    timers.current.push(setTimeout(() => id === gid.current && f(), ms));
  };
  useEffect(
    () => () => {
      gid.current++;
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const newGame = useCallback(() => {
    gid.current++;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const terrain = makeTerrain(mode.terrain);
    const px = modeKey === "island" ? 100 + Math.random() * 70 : 70 + Math.random() * 110;
    const ax = modeKey === "island" ? 550 + Math.random() * 70 : 540 + Math.random() * 120;
    st.current = {
      terrain,
      tanks: [
        { x: px, y: groundY(terrain, px), hp: 100, angle: 45, power: 60, human: true },
        { x: ax, y: groundY(terrain, ax), hp: 100, angle: 45, power: 60, human: false },
      ],
      wind: Math.round((Math.random() * 2 - 1) * mode.windMax),
      shot: null,
      boom: null,
      trail: [],
      fuel: 60,
    };
    busy.current = false;
    setResult(null);
    setMsg(tr("내 차례예요. 각도와 힘을 정하고 발사!"));
    setTurn(0);
    force((n) => n + 1);
  }, [mode, modeKey]);

  useEffect(() => {
    newGame();
  }, [newGame, level]);

  const draw = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== W * dpr) {
      c.width = W * dpr;
      c.height = H * dpr;
    }
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = st.current;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mode.sky[0]);
    g.addColorStop(1, mode.sky[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (mode.terrain === "islands") {
      ctx.fillStyle = "#4fc3f7";
      ctx.fillRect(0, WATER, W, H - WATER);
    }
    ctx.fillStyle = mode.ground;
    ctx.beginPath();
    ctx.moveTo(0, H);
    s.terrain.forEach((y, x) => ctx.lineTo(x, y));
    ctx.lineTo(W, H);
    ctx.fill();
    if (s.trail.length) {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      s.trail.forEach(([x, y], i) => i % 4 === 0 && ctx.fillRect(x - 1, y - 1, 2, 2));
    }
    s.tanks.forEach((t) => {
      const dir = t.human ? 1 : -1;
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.fillStyle = t.human ? "#1e88e5" : "#e53935";
      ctx.fillRect(-14, -12, 28, 10);
      ctx.beginPath();
      ctx.arc(0, -12, 8, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = "#263238";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      const a = (t.angle * Math.PI) / 180;
      ctx.lineTo(Math.cos(a) * 18 * dir, -14 - Math.sin(a) * 18);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(t.x - 20, t.y - 34, 40, 6);
      ctx.fillStyle = t.hp > 50 ? "#66bb6a" : t.hp > 25 ? "#ffa726" : "#ef5350";
      ctx.fillRect(t.x - 20, t.y - 34, (40 * Math.max(0, t.hp)) / 100, 6);
    });
    if (s.shot) {
      const [x, y] = s.shot.path[Math.min(s.shot.i, s.shot.path.length - 1)] ?? [0, 0];
      ctx.fillStyle = "#212121";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (s.boom) {
      ctx.fillStyle = "rgba(255,152,0,0.7)";
      ctx.beginPath();
      ctx.arc(s.boom.x, s.boom.y, s.boom.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // 바람
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(W / 2 - 70, 8, 140, 26);
    ctx.fillStyle = "#fff";
    ctx.font = "700 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tr("바람 {0}", s.wind === 0 ? tr("없음") : `${s.wind > 0 ? "→" : "←"} ${Math.abs(s.wind)}`), W / 2, 21);
  }, [mode]);

  useEffect(() => {
    draw();
  });

  const settle = () => {
    const s = st.current;
    for (const t of s.tanks) t.y = groundY(s.terrain, t.x);
    for (const t of s.tanks) if (mode.terrain === "islands" && t.y >= WATER - 2) t.hp = 0;
  };

  const finishShot = useCallback(
    (shot: Shot) => {
      const s = st.current;
      if (shot.hit !== "out") {
        const direct = shot.hit === "tank";
        for (const t of s.tanks) t.hp -= damage(t, shot.x, shot.y, direct && Math.hypot(t.x - shot.x, t.y - 8 - shot.y) < 16);
        if (shot.hit !== "water") explode(s.terrain, shot.x, shot.y);
        s.boom = { x: shot.x, y: shot.y, r: BLAST };
        settle();
        sfx(shot.hit === "water" ? "splash" : "boom");
      }
      s.shot = null;
      force((n) => n + 1);
      later(() => {
        s.boom = null;
        const [me, ai] = s.tanks;
        if (me.hp <= 0 || ai.hp <= 0) {
          const win = ai.hp <= 0 && me.hp > 0;
          const score = win ? 500 + Math.max(0, me.hp) * 10 + Math.round(level.skill * 500) : Math.max(0, 100 - ai.hp) * 3;
          submit(score);
          setResult({ win, score });
          setTurn(-1);
          busy.current = false;
          return;
        }
        s.wind = Math.round((Math.random() * 2 - 1) * mode.windMax);
        const next = shot.by === 0 ? 1 : 0;
        s.fuel = 60;
        busy.current = false;
        setTurn(next);
        setMsg(next === 0 ? tr("내 차례예요. 바람이 바뀌었어요!") : tr("컴퓨터가 조준하는 중…"));
        force((n) => n + 1);
      }, 450);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [level, mode, submit],
  );

  const fire = useCallback(
    (by: 0 | 1) => {
      if (busy.current) return;
      busy.current = true;
      sfx("shoot");
      const id = gid.current;
      const s = st.current;
      const t = s.tanks[by];
      const foe = s.tanks[1 - by];
      const dir = by === 0 ? 1 : -1;
      const r = simulate(t, t.angle, t.power, s.wind, mode.gravity, s.terrain, dir, [foe, t]);
      const shot: Shot = { path: r.path, i: 0, hit: r.hit, x: r.x, y: r.y, by };
      s.shot = shot;
      if (by === 0) s.trail = r.path;
      let last = performance.now();
      const step = (now: number) => {
        if (id !== gid.current) return;
        const n = Math.max(1, Math.round((now - last) / (1000 / 60)));
        last = now;
        shot.i += n * 2;
        draw();
        if (shot.i < shot.path.length) requestAnimationFrame(step);
        else finishShot(shot);
      };
      requestAnimationFrame(step);
    },
    [draw, finishShot, mode],
  );

  // 컴퓨터 차례
  useEffect(() => {
    if (turn !== 1) return;
    const id = setTimeout(() => {
      const s = st.current;
      const [me, ai] = s.tanks;
      const aim = aiAim(ai, me, s.wind, mode, s.terrain, level.skill);
      ai.angle = Math.max(5, Math.min(85, aim.angle));
      ai.power = aim.power;
      force((n) => n + 1);
      later(() => fire(1), 400);
    }, 700);
    return () => clearTimeout(id);
  }, [turn, fire, mode, level]);

  const me = st.current.tanks[0];
  const adjust = (da: number, dp: number) => {
    if (turn !== 0 || busy.current || !me) return;
    me.angle = Math.max(0, Math.min(90, me.angle + da));
    me.power = Math.max(10, Math.min(100, me.power + dp));
    force((n) => n + 1);
  };
  const move = (dx: number) => {
    const s = st.current;
    if (turn !== 0 || busy.current || !me || s.fuel <= 0) return;
    const nx = Math.max(12, Math.min(W / 2 - 40, me.x + dx));
    const ny = groundY(s.terrain, nx);
    if (ny - me.y < -18) return; // 너무 가파른 언덕은 못 올라가요
    if (mode.terrain === "islands" && ny >= WATER - 2) return;
    sfx("engine");
    s.fuel -= Math.abs(nx - me.x);
    me.x = nx;
    me.y = ny;
    force((n) => n + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!gameKeyOk(e) || turn !== 0 || ((e.key === " " || e.key === "Enter") && (onButton(e) || e.repeat))) return;
      if (SCROLL_KEYS.has(e.key)) e.preventDefault();
      if (e.key === "ArrowLeft") adjust(1, 0);
      else if (e.key === "ArrowRight") adjust(-1, 0);
      else if (e.key === "ArrowUp") adjust(0, 1);
      else if (e.key === "ArrowDown") adjust(0, -1);
      else if (e.key === "a" || e.key === "A") move(-4);
      else if (e.key === "d" || e.key === "D") move(4);
      else if (e.key === " " || e.key === "Enter") fire(0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="stack">
      <div className="tabs" role="group" aria-label={tr("전장 고르기")}>
        {MAPS.map((m) => (
          <button key={m.key} type="button" className={`tab ${modeKey === m.key ? "on" : ""}`} aria-pressed={modeKey === m.key} onClick={() => setModeKey(m.key)}>
            {m.label}
          </button>
        ))}
      </div>
      <div className="tabs" role="group" aria-label={tr("난이도")}>
        {LEVELS.map((l) => (
          <button key={l.key} type="button" className={`tab ${level.key === l.key ? "on" : ""}`} onClick={() => setLevel(l)}>
            {tr("컴퓨터 {0}", l.label)}
          </button>
        ))}
      </div>
      <div className="stats">
        <span className="stat">
          {tr("내 체력")}{" "}<b>{Math.max(0, me?.hp ?? 0)}</b>
        </span>
        <span className="stat">
          {tr("컴퓨터 체력")}{" "}<b>{Math.max(0, st.current.tanks[1]?.hp ?? 0)}</b>
        </span>
        <span className="stat">
          {tr("최고")}{" "}<b>{best ?? "-"}</b>
        </span>
      </div>
      <div className="cg-stage" style={{ aspectRatio: `${W} / ${H}`, maxWidth: 760 }}>
        <canvas ref={canvas} className="cg-canvas" aria-label={tr("{0} 게임 화면", name)} />
        {result && (
          <div className="cg-overlay">
            <Result
              title={result.win ? tr("🎉 승리!") : tr("💥 패배…")}
              onRetry={newGame}
              share={{ text: tr("{0} 컴퓨터({1})를 상대로 {2}! {3}점", name, level.label, result.win ? tr("승리") : tr("도전"), result.score), path: `/${slug}` }}
            >
              <p style={{ margin: 0 }}>{tr("{0}점", result.score.toLocaleString())}</p>
            </Result>
          </div>
        )}
      </div>
      <p className="muted" style={{ margin: 0 }} role="status">
        {msg}
      </p>
      {me && (
        <div className="panel stack" style={{ gap: 10 }}>
          <label className="row" style={{ gap: 8 }}>
            <span style={{ width: 56 }}>{tr("각도 {0}°", me.angle)}</span>
            <input type="range" min={0} max={90} value={me.angle} disabled={turn !== 0} onPointerUp={(e) => e.currentTarget.blur()} onChange={(e) => adjust(Number(e.target.value) - me.angle, 0)} style={{ flex: 1 }} />
          </label>
          <label className="row" style={{ gap: 8 }}>
            <span style={{ width: 56 }}>{tr("힘 {0}", me.power)}</span>
            <input type="range" min={10} max={100} value={me.power} disabled={turn !== 0} onPointerUp={(e) => e.currentTarget.blur()} onChange={(e) => adjust(0, Number(e.target.value) - me.power)} style={{ flex: 1 }} />
          </label>
          <div className="row">
            <button className="btn small" type="button" disabled={turn !== 0} onClick={() => move(-8)}>
              {tr("◀ 이동")}
            </button>
            <button className="btn small" type="button" disabled={turn !== 0} onClick={() => move(8)}>
              {tr("이동 ▶")}
            </button>
            <span className="muted small">{tr("연료 {0}", Math.max(0, Math.round(st.current.fuel)))}</span>
            <button className="btn primary" type="button" disabled={turn !== 0} onClick={() => fire(0)} style={{ marginLeft: "auto" }}>
              {tr("🔥 발사")}
            </button>
          </div>
          <span className="muted small">{tr("키보드: ← → 각도, ↑ ↓ 힘, A·D 이동, 스페이스 발사")}</span>
        </div>
      )}
    </div>
  );
}
