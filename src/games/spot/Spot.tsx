"use client";

import { tr } from "../../../lib/tr";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { DIFF_COUNT, H, HIT_RADIUS, W, hitDiff, makeScene, rightView, type Item, type Scene } from "./logic";
import { sfx } from "../../play/sound";

const MAX_MISS = 5;

export default function Spot() {
  const [scene, setScene] = useState<Scene | null>(null);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [miss, setMiss] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintId, setHintId] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [flash, setFlash] = useState<{ x: number; y: number; key: number } | null>(null);

  const start = () => {
    setScene(makeScene(Math.floor(Math.random() * 2 ** 31)));
    setFound(new Set());
    setMiss(0);
    setHints(0);
    setHintId(null);
    setSeconds(0);
    setFlash(null);
  };

  useEffect(start, []);

  const won = !!scene && found.size === scene.diffs.length;
  const lost = miss >= MAX_MISS && !won;
  const over = won || lost;

  useEffect(() => {
    if (!scene || over) return;
    const t = window.setInterval(() => !document.hidden && setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [scene, over]);

  if (!scene) return <div className="panel center muted">{tr("그림을 그리는 중…")}</div>;

  const click = (e: MouseEvent<SVGSVGElement>) => {
    if (over) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    const id = hitDiff(scene, found, x, y);
    if (id === null) {
      // 이미 찾은 곳을 다시 누른 것은 실수로 세지 않아요
      if (hitDiff(scene, new Set(), x, y) !== null) return;
      sfx("bad");
      setMiss((m) => m + 1);
      setFlash({ x, y, key: Date.now() });
      return;
    }
    sfx("ok");
    setFound(new Set(found).add(id));
    setHintId(null);
  };

  const hint = () => {
    if (over) return;
    const left = scene.diffs.filter((d) => !found.has(d.id));
    if (!left.length) return;
    setHintId(left[Math.floor(Math.random() * left.length)].id);
    setHints((h) => h + 1);
  };

  const item = (id: number) => scene.items.find((i) => i.id === id) as Item;

  const panel = (side: "L" | "R") => (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="sp-svg"
      onClick={click}
      role="img"
      aria-label={side === "L" ? tr("원래 그림") : tr("틀린 곳이 있는 그림")}
    >
      <rect width={W} height={H} rx={14} fill={scene.bg} />
      {scene.items.map((it) => {
        const v = side === "L" ? { glyph: it.glyph, x: it.x, y: it.y, size: it.size, rot: 0 } : rightView(scene, it.id);
        if (!v) return null;
        return (
          <text
            key={it.id}
            x={v.x}
            y={v.y}
            fontSize={v.size}
            textAnchor="middle"
            dominantBaseline="central"
            transform={v.rot ? `rotate(${v.rot} ${v.x} ${v.y})` : undefined}
            style={{ pointerEvents: "none", userSelect: "none" }}
          >
            {v.glyph}
          </text>
        );
      })}
      {[...found, ...(lost ? scene.diffs.map((d) => d.id) : [])].map((id) => (
        <circle
          key={`f${id}`}
          cx={item(id).x}
          cy={item(id).y}
          r={HIT_RADIUS - 4}
          className={found.has(id) ? "sp-found" : "sp-reveal"}
        />
      ))}
      {hintId !== null && !found.has(hintId) && (
        <circle cx={item(hintId).x} cy={item(hintId).y} r={HIT_RADIUS + 8} className="sp-hint" />
      )}
      {flash && <circle key={flash.key} cx={flash.x} cy={flash.y} r={12} className="sp-miss" />}
    </svg>
  );

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          {tr("찾은 곳")}{" "}<b>{found.size}</b> / {DIFF_COUNT}
        </span>
        <span className="stat">
          {tr("실수")}{" "}<b>{miss}</b> / {MAX_MISS}
        </span>
        <span className="stat">
          ⏱ <b>{seconds}</b>{tr("초")}
        </span>
        <span className="stat">
          {tr("힌트")}{" "}<b>{hints}</b>
        </span>
      </div>

      <div className="sp-pair">
        {panel("L")}
        {panel("R")}
      </div>

      {over ? (
        <div className="result">
          <h2>{won ? tr("🎉 모두 찾았어요!") : tr("😭 실수가 너무 많아요")}</h2>
          <p className="muted">
            {won ? tr("{0}초 · 실수 {1}번 · 힌트 {2}번", seconds, miss, hints) : tr("빨간 원이 놓친 곳이에요.")}
          </p>
          <button className="btn primary" onClick={start}>
            {tr("새 그림")}
          </button>
        </div>
      ) : (
        <div className="row">
          <button className="btn small" onClick={hint}>
            {tr("💡 힌트")}
          </button>
          <button className="btn small" onClick={start}>
            {tr("🔄 다른 그림")}
          </button>
          <span className="muted" style={{ fontSize: 14 }}>
            {tr("두 그림에서 다른 곳 {0}군데를 클릭하세요. 사라지거나 바뀌거나 커지거나 기울거나 옮겨진 그림을 찾아보세요.", DIFF_COUNT)}
          </span>
        </div>
      )}
    </div>
  );
}
