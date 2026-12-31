"use client";

import { tr } from "../../lib/tr";
import { useEffect, useMemo, useState } from "react";
import Result from "../play/Result";
import { bestMove, chessInit, apply, inCheck, legalMoves, status, type CMove, type CState } from "./chess";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "./common";
import { sfx } from "../play/sound";

const DEPTH: Record<LevelKey, [number, number]> = { easy: [1, 160], normal: [2, 30], hard: [3, 0] };
// 글꼴 기호 + 텍스트 표시 선택자(이모지로 바뀌지 않게)
const GLYPH: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const NAME: Record<string, string> = { k: tr("킹"), q: tr("퀸"), r: tr("룩"), b: tr("비숍"), n: tr("나이트"), p: tr("폰") };
const FILES = "abcdefgh";
const sqName = (i: number) => `${FILES[i % 8]}${8 - Math.floor(i / 8)}`;
const END: Record<string, string> = { stale: tr("스테일메이트 (무승부)"), draw50: tr("50수 규칙 (무승부)"), material: tr("기물 부족 (무승부)") };

export default function Chess({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [st, setSt] = useState<CState>(chessInit);
  const [hist, setHist] = useState<CState[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [last, setLast] = useState<CMove | null>(null);
  const [promo, setPromo] = useState<CMove[] | null>(null);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const [log, setLog] = useState<string[]>([]);
  const moves = useMemo(() => legalMoves(st), [st]);
  const end = useMemo(() => status(st), [st]);
  const result = end === "mate" ? (st.turn === "b" ? "win" : "lose") : end ? "draw" : null;

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  useEffect(() => {
    if (result) setWld(saveWLD(slug, result === "win" ? 0 : result === "draw" ? 1 : 2));
  }, [result, slug]);

  const play = (m: CMove) => {
    const p = st.b[m.from];
    const note = `${NAME[p.toLowerCase()]} ${sqName(m.from)}→${sqName(m.to)}${st.b[m.to] || m.ep ? " ✕" : ""}${m.castle ? tr(" (캐슬링)") : ""}${m.promo ? tr(" (퀸 승격)").replace(tr("퀸"), NAME[m.promo.toLowerCase()]) : ""}`;
    sfx(st.b[m.to] || m.ep ? "hit" : "place");
    setHist((h) => [...h, st]);
    setSt(apply(st, m));
    setLast(m);
    setSel(null);
    setPromo(null);
    setLog((l) => [`${st.turn === "w" ? tr("나") : tr("컴퓨터")}: ${note}`, ...l].slice(0, 6));
  };

  // 컴퓨터(흑) 차례: 화면을 먼저 그린 뒤 계산해요
  useEffect(() => {
    if (st.turn !== "b" || end) return;
    const id = setTimeout(() => {
      const [d, noise] = DEPTH[level];
      const m = bestMove(st, d, noise);
      if (m) play(m);
    }, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, end, level]);

  const tap = (i: number) => {
    if (st.turn !== "w" || end) return;
    if (sel !== null) {
      const cands = moves.filter((m) => m.from === sel && m.to === i);
      if (cands.length > 1) return setPromo(cands); // 승격할 말 고르기
      if (cands.length === 1) return play(cands[0]);
    }
    setSel(st.b[i] && st.b[i] === st.b[i].toUpperCase() && moves.some((m) => m.from === i) ? i : null);
  };
  const undo = () => {
    // 내 수와 컴퓨터 수를 함께 무르기
    if (st.turn !== "w" || hist.length < 2) return;
    setSt(hist[hist.length - 2]);
    setHist(hist.slice(0, -2));
    setSel(null);
    setPromo(null);
    setLast(null);
    setLog((l) => l.slice(2));
  };
  const reset = () => {
    setSt(chessInit());
    setHist([]);
    setSel(null);
    setPromo(null);
    setLast(null);
    setLog([]);
  };
  const targets = new Set(sel === null ? [] : moves.filter((m) => m.from === sel).map((m) => m.to));
  const check = !end && inCheck(st);
  const material = (side: "w" | "b") => st.b.filter((p) => p && (side === "w" ? p === p.toUpperCase() : p === p.toLowerCase())).length;

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(); }} />
      <Stats items={[[tr("내 말"), material("w")], [tr("상대 말"), material("b")], [tr("전적"), tr("{0}승 {1}무 {2}패", wld[0], wld[1], wld[2])]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>
        {end ? "" : st.turn === "w" ? (check ? tr("⚠️ 체크! 킹을 지켜야 해요") : tr("내 차례 (흰색) — 말을 고르고 갈 칸을 누르세요")) : tr("컴퓨터 생각 중…")}
      </p>
      <div className="chess-board" role="grid" aria-label={tr("체스판")}>
        {st.b.map((p, i) => {
          const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
          const hi = last && (last.from === i || last.to === i);
          const kingInCheck = check && p === (st.turn === "w" ? "K" : "k");
          return (
            <button
              key={i}
              type="button"
              className={`chess-sq ${dark ? "dark" : "light"}${sel === i ? " sel" : ""}${hi ? " last" : ""}${kingInCheck ? " check" : ""}`}
              onClick={() => tap(i)}
              aria-label={`${sqName(i)} ${p ? `${p === p.toUpperCase() ? tr("내") : tr("상대")} ${NAME[p.toLowerCase()]}` : tr("빈칸")}${targets.has(i) ? tr(", 이동 가능") : ""}`}
            >
              {p && <span className={`chess-pc ${p === p.toUpperCase() ? "w" : "b"}`}>{GLYPH[p.toLowerCase()]}{"\uFE0E"}</span>}
              {targets.has(i) && <span className={p ? "chess-cap" : "chess-dot"} aria-hidden />}
              {i % 8 === 0 && <span className="chess-rank" aria-hidden>{8 - Math.floor(i / 8)}</span>}
              {i >= 56 && <span className="chess-file" aria-hidden>{FILES[i % 8]}</span>}
            </button>
          );
        })}
      </div>
      {promo && (
        <div className="row" style={{ justifyContent: "center" }} role="dialog" aria-label={tr("승격할 말 고르기")}>
          <span>{tr("승격:")}</span>
          {promo.map((m) => (
            <button key={m.promo} type="button" className="btn" onClick={() => play(m)}>
              {GLYPH[m.promo!.toLowerCase()]} {NAME[m.promo!.toLowerCase()]}
            </button>
          ))}
        </div>
      )}
      <div className="row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn small" onClick={undo} disabled={st.turn !== "w" || hist.length < 2 || !!end}>
          {tr("↩ 한 수 무르기")}
        </button>
        <button type="button" className="btn small" onClick={reset}>
          {tr("새 게임")}
        </button>
      </div>
      {log.length > 0 && (
        <ul className="panel small" style={{ margin: 0, paddingLeft: 24 }}>
          {log.map((l, k) => (
            <li key={k} style={{ opacity: k ? 0.7 : 1 }}>{l}</li>
          ))}
        </ul>
      )}
      {result && (
        <Result
          title={result === "win" ? tr("🎉 체크메이트! 승리") : result === "lose" ? tr("😢 체크메이트… 패배") : `🤝 ${END[end!]}`}
          onRetry={reset}
          share={{ text: tr("{0} 컴퓨터({1})와 대결 — 전적 {2}승 {3}무 {4}패", name, { easy: tr("쉬움"), normal: tr("보통"), hard: tr("어려움") }[level], wld[0], wld[1], wld[2]), path: `/${slug}` }}
        />
      )}
    </div>
  );
}
