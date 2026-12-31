"use client";

import { gameLang, tr, trk } from "../../lib/tr";
import { useEffect, useMemo, useState } from "react";
import Result from "../play/Result";
import { sfx } from "../play/sound";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "../board/common";
import { JKO, JNAME, K, P, SETUPS, jBestMove, jCheck, jDo, jInit, jLegal, jScore, type Bd, type JM } from "./janggi";

const CFG: Record<LevelKey, [number, number]> = { easy: [1, 300], normal: [3, 700], hard: [5, 1500] };
const MAXPLY = 200;
type St = { b: Bd; turn: 1 | -1; ply: number; last: JM | null };

/** 말에 새기는 짧은 이름: 한국어 한 글자, 일본어 한자, 영어 세 글자 */
const piece = (ko: string) => trk("j", ko);

export default function Janggi({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [setup, setSetup] = useState<string>(SETUPS[0].key);
  const [st, setSt] = useState<St>(() => ({ b: jInit("HEEH", "HEEH"), turn: 1, ply: 0, last: null }));
  const [hist, setHist] = useState<St[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const legal = useMemo(() => jLegal(st.b, st.turn), [st]);
  const check = useMemo(() => jCheck(st.b, st.turn), [st]);
  const [ms, as] = jScore(st.b);
  // 외통이면 끝, 너무 길어지면 남은 말 점수로 승부를 가려요
  const end = check && !legal.length ? (st.turn === 1 ? "lose" : "win") : st.ply >= MAXPLY ? (ms > as ? "win" : "lose") : null;

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  useEffect(() => {
    if (end) setWld(saveWLD(slug, end === "win" ? 0 : 2));
  }, [end, slug]);

  const play = (m: JM | null) => {
    if (m) sfx(st.b[m.t] ? "hit" : "place");
    setHist((h) => [...h, st]);
    setSt({ b: m ? jDo(st.b, m) : st.b, turn: st.turn === 1 ? -1 : 1, ply: st.ply + 1, last: m });
    setSel(null);
  };
  useEffect(() => {
    if (end || st.turn !== -1) return;
    const id = setTimeout(() => {
      const [d, t] = CFG[level];
      play(jBestMove(st.b, -1, d, t, new Set(hist.slice(-12).filter((h) => h.turn === 1).map((h) => h.b.join()))));
    }, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, end, level]);

  const tap = (i: number) => {
    if (end || st.turn !== 1) return;
    const m = sel === null ? undefined : legal.find((x) => x.f === sel && x.t === i);
    if (m) return play(m);
    if (st.b[i] > 0) {
      setSel(i);
      sfx("pick");
    } else setSel(null);
  };
  const reset = (s = setup) => {
    setSetup(s);
    setSt({ b: jInit(s, SETUPS[Math.floor(Math.random() * SETUPS.length)].key), turn: 1, ply: 0, last: null });
    setHist([]);
    setSel(null);
  };
  const undo = () => {
    if (st.turn !== 1 || hist.length < 2 || end) return;
    setSt(hist[hist.length - 2]);
    setHist(hist.slice(0, -2));
    setSel(null);
  };
  const goals = new Set(sel === null ? [] : legal.filter((m) => m.f === sel).map((m) => m.t));

  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(); }} />
      <Stats items={[[tr("초(나)"), ms], [tr("한(컴퓨터)"), as], [tr("수"), `${st.ply}/${MAXPLY}`], [tr("전적"), tr("{0}승 {1}패", wld[0], wld[2])]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>
        {end ? "" : st.turn === 1 ? (check ? tr("⚠️ 장군! 궁을 지키세요") : st.last === null && st.ply > 0 ? tr("컴퓨터가 한 수 쉬었어요. 내 차례예요") : tr("내 차례 (초록) — 말을 고르고 갈 자리를 누르세요")) : check ? tr("장군! 컴퓨터가 막는 중…") : tr("컴퓨터 생각 중…")}
      </p>
      <div style={{ position: "relative", width: "100%", maxWidth: 480, margin: "0 auto", background: "#e8b96a", borderRadius: 10, boxShadow: "0 4px 0 #a9752f" }}>
        <svg viewBox="0 0 90 100" style={{ display: "block", width: "100%" }} aria-hidden>
          <g stroke="#6b4415" strokeWidth={0.45} fill="none">
            {Array.from({ length: 10 }, (_, r) => <path key={`r${r}`} d={`M5 ${5 + r * 10} H85`} />)}
            {Array.from({ length: 9 }, (_, c) => <path key={`c${c}`} d={`M${5 + c * 10} 5 V95`} />)}
            <path d="M35 5 L55 25 M55 5 L35 25 M35 75 L55 95 M55 75 L35 95" />
          </g>
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gridTemplateRows: "repeat(10, 1fr)" }}>
          {Array.from(st.b, (v, i) => {
            const p = Math.abs(v);
            const size = p === K ? "96%" : p === P || p === 2 ? "68%" : "84%";
            const lit = st.last && (st.last.f === i || st.last.t === i);
            return (
              <button key={i} type="button" onClick={() => tap(i)} aria-label={tr("{0}줄 {1}칸 {2}{3}", Math.floor(i / 9) + 1, (i % 9) + 1, v ? `${v > 0 ? tr("내") : tr("상대")} ${v < 0 && p === P ? tr("병") : JNAME[p]}` : tr("빈자리"), goals.has(i) ? tr(", 이동 가능") : "")} style={{ position: "relative", padding: 0, border: "none", background: lit ? "rgba(255,255,255,.28)" : "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                {v !== 0 && (
                  <span style={{ width: size, aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff3d6", color: v > 0 ? "#1b7a3d" : "#c62828", border: `2px solid ${sel === i ? "#ff6f00" : "#8d5a1d"}`, boxShadow: sel === i ? "0 0 0 3px rgba(255,111,0,.5)" : "0 2px 0 rgba(0,0,0,.35)", borderRadius: "30%", fontWeight: 900, fontSize: gameLang() === "en" ? "clamp(9px,2.8vw,14px)" : p === K ? "clamp(15px,4.8vw,25px)" : p === P || p === 2 ? "clamp(11px,3.4vw,17px)" : "clamp(13px,4.2vw,21px)" }}>
                    {v < 0 && p === P ? piece("병") : piece(JKO[p])}
                  </span>
                )}
                {goals.has(i) && <span style={{ position: "absolute", width: v ? "92%" : "30%", aspectRatio: "1", borderRadius: "50%", background: v ? "transparent" : "rgba(27,122,61,.75)", border: v ? "3px solid #ff3d00" : "none", boxSizing: "border-box" }} />}
              </button>
            );
          })}
        </div>
      </div>
      {end ? (
        <Result title={end === "win" ? tr("🎉 승리!") : tr("😢 패배")} onRetry={() => reset()} share={{ text: tr("{0} 전적 {1}승 {2}패", name, wld[0], wld[2]), path: `/${slug}` }}>
          <p style={{ margin: 0 }}>{st.ply >= MAXPLY ? tr("{0}수가 지나 점수로 승부를 냈어요 ({1} : {2})", MAXPLY, ms, as) : end === "win" ? tr("외통! 상대 궁이 갈 곳이 없어요") : tr("외통! 궁이 갈 곳이 없어요")}</p>
        </Result>
      ) : (
        <div className="row" style={{ justifyContent: "center" }}>
          <button type="button" className="btn small" onClick={undo} disabled={st.turn !== 1 || hist.length < 2}>{tr("↩ 무르기")}</button>
          <button type="button" className="btn small" onClick={() => play(null)} disabled={st.turn !== 1 || check}>{tr("한 수 쉬기")}</button>
          <button type="button" className="btn small" onClick={() => reset()}>{tr("새 판")}</button>
        </div>
      )}
      <div className="tabs" role="group" aria-label={tr("상차림 고르기")} style={{ marginBottom: 0 }}>
        {SETUPS.map((s) => (
          <button key={s.key} type="button" className={`tab ${setup === s.key ? "on" : ""}`} aria-pressed={setup === s.key} onClick={() => reset(s.key)}>{s.label}</button>
        ))}
      </div>
      <details className="panel small">
        <summary>{tr("말 움직임")}</summary>
        <p style={{ margin: "6px 0 0" }}>{tr("차 — 곧게 몇 칸이든 · 포 — 말 하나를 뛰어넘어 곧게(포는 넘거나 잡지 못함) · 마 — 한 칸 곧게 + 한 칸 대각선 · 상 — 한 칸 곧게 + 두 칸 대각선 · 졸·병 — 앞이나 옆으로 한 칸 · 궁·사 — 궁성 안에서 선을 따라 한 칸. 궁성의 대각선은 차·포·졸도 쓸 수 있어요. 마와 상은 가는 길이 막히면 못 가요.")}</p>
      </details>
    </div>
  );
}
