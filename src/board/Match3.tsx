"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { Stats } from "./common";
import { collapse, findMatches, hasMove, makeGems } from "./logic";
import { sfx } from "../play/sound";

const W = 8;
const H = 8;
const KINDS = 6;
const GEMS = ["💎", "🍎", "🍋", "🍀", "🍇", "🔷"];
const MOVES = 25;

export default function Match3({ slug, name }: { slug: string; name: string }) {
  const [g, setG] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(MOVES);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<Set<number>>(new Set());
  const [combo, setCombo] = useState(0);
  const { best, submit } = useBest(`minigames:${slug}:best`, "max");
  const over = left <= 0 && !busy;

  const reset = () => {
    setG(makeGems(W, H, KINDS));
    setScore(0);
    setLeft(MOVES);
    setSel(null);
  };
  useEffect(reset, []);
  useEffect(() => {
    if (over) submit(score);
  }, [over, score, submit]);

  const resolve = (board: number[], chain: number, acc: number) => {
    const m = findMatches(board, W, H);
    if (!m.size) {
      setBusy(false);
      setCombo(0);
      setScore(acc);
      if (!hasMove(board, W, H)) setG(makeGems(W, H, KINDS));
      return;
    }
    setFlash(m);
    sfx(chain > 1 ? "power" : "clear");
    setCombo(chain);
    const gained = m.size * 10 * chain;
    setScore(acc + gained);
    setTimeout(() => {
      const cleared = board.map((v, i) => (m.has(i) ? -1 : v));
      const next = collapse(cleared, W, H, KINDS);
      setFlash(new Set());
      setG(next);
      setTimeout(() => resolve(next, chain + 1, acc + gained), 180);
    }, 260);
  };
  const tap = (i: number) => {
    if (busy || over) return;
    if (sel === null) return setSel(i);
    const adj = (Math.abs(sel - i) === 1 && Math.floor(sel / W) === Math.floor(i / W)) || Math.abs(sel - i) === W;
    if (!adj) return setSel(i === sel ? null : i);
    const t = g.slice();
    [t[sel], t[i]] = [t[i], t[sel]];
    setSel(null);
    if (!findMatches(t, W, H).size) return sfx("bad"); // 맞춰지지 않으면 되돌려요
    setG(t);
    setLeft((l) => l - 1);
    setBusy(true);
    setTimeout(() => resolve(t, 1, score), 120);
  };
  if (!g.length) return <div className="game-loading">{tr("보석 놓는 중…")}</div>;

  return (
    <div className="stack">
      <Stats items={[[tr("점수"), score.toLocaleString()], [tr("남은 이동"), left], [tr("최고"), (best ?? 0).toLocaleString()]]} />
      <p className="muted small" role="status" style={{ margin: 0 }}>{combo > 1 ? tr("🔥 {0}연쇄!", combo) : tr("이웃한 두 보석을 차례로 눌러 자리를 바꿔요. 같은 그림 3개 이상이 줄 서면 터져요.")}</p>
      <div className="board-grid" style={{ gridTemplateColumns: `repeat(${W}, 1fr)`, maxWidth: 440, gap: 3 }}>
        {g.map((v, i) => (
          <button key={i} type="button" className={`cell-btn ${sel === i ? "hi" : ""}`} onClick={() => tap(i)} aria-label={tr("{0}행 {1}열", Math.floor(i / W) + 1, (i % W) + 1)} style={{ transform: flash.has(i) ? "scale(0.3)" : undefined, transition: "transform .2s", fontSize: "clamp(18px,5.4vw,30px)" }}>
            {v >= 0 ? GEMS[v] : ""}
          </button>
        ))}
      </div>
      {over && <Result title={tr("이동 횟수를 다 썼어요")} onRetry={reset} share={{ text: tr("{0} {1}번 이동으로 {2}점!", name, MOVES, score.toLocaleString()), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}점", score.toLocaleString())}</p></Result>}
    </div>
  );
}
