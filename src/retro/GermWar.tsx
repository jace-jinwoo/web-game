"use client";

import { useEffect, useState } from "react";
import Result from "../play/Result";
import { sfx } from "../play/sound";
import { LevelTabs, Stats, loadWLD, saveWLD, type LevelKey } from "../board/common";
import { GN, germApply, germBest, germInit, germMoves } from "./germ";

const DEPTH: Record<LevelKey, number> = { easy: 1, normal: 2, hard: 3 };

export default function GermWar({ slug, name }: { slug: string; name: string }) {
  const [level, setLevel] = useState<LevelKey>("normal");
  const [b, setB] = useState<number[]>(germInit);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [sel, setSel] = useState<number | null>(null);
  const [last, setLast] = useState(-1);
  const [msg, setMsg] = useState("");
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const me = b.filter((v) => v === 1).length;
  const ai = b.filter((v) => v === 2).length;
  const my = germMoves(b, 1);
  const its = germMoves(b, 2);
  const over = !me || !ai || (!my.length && !its.length);

  useEffect(() => setWld(loadWLD(slug)), [slug]);
  useEffect(() => {
    if (over) setWld(saveWLD(slug, me > ai ? 0 : me === ai ? 1 : 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);
  useEffect(() => {
    if (over) return;
    // 둘 곳이 없으면 차례를 넘겨요
    if (turn === 1 && !my.length) {
      setMsg("둘 곳이 없어 차례를 넘겼어요");
      setTurn(2);
      return;
    }
    if (turn !== 2) return;
    if (!its.length) {
      setMsg("컴퓨터가 둘 곳이 없어 내 차례예요");
      setTurn(1);
      return;
    }
    const id = setTimeout(() => {
      const m = level === "easy" && Math.random() < 0.35 ? its[Math.floor(Math.random() * its.length)] : germBest(b, 2, DEPTH[level]);
      setB(germApply(b, m, 2));
      setLast(m.to);
      setMsg("");
      sfx("pop");
      setTurn(1);
    }, 500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, b, over, level]);

  const tap = (i: number) => {
    if (over || turn !== 1) return;
    if (b[i] === 1) {
      sfx("pick");
      return setSel(i);
    }
    const m = sel === null ? undefined : my.find((x) => x.from === sel && x.to === i);
    if (!m) return setSel(null);
    setB(germApply(b, m, 1));
    setLast(i);
    setSel(null);
    setMsg("");
    sfx("pop");
    setTurn(2);
  };
  const reset = () => {
    setB(germInit());
    setTurn(1);
    setSel(null);
    setLast(-1);
    setMsg("");
  };
  return (
    <div className="stack">
      <LevelTabs value={level} onChange={(k) => { setLevel(k); reset(); }} />
      <Stats items={[["나 🟢", me], ["컴퓨터 🟣", ai], ["전적", `${wld[0]}승 ${wld[1]}무 ${wld[2]}패`]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>{over ? "" : msg || (turn === 1 ? "내 세균을 고르고 갈 칸을 누르세요. 한 칸 = 복제, 두 칸 = 점프" : "컴퓨터 생각 중…")}</p>
      <div className="board-grid" style={{ gridTemplateColumns: `repeat(${GN}, 1fr)`, maxWidth: 440, gap: 3 }}>
        {b.map((v, i) => {
          const m = sel === null ? undefined : my.find((x) => x.from === sel && x.to === i);
          return (
            <button key={i} type="button" className="cell-btn" onClick={() => tap(i)} aria-label={`${Math.floor(i / GN) + 1}행 ${(i % GN) + 1}열 ${v === 1 ? "내 세균" : v === 2 ? "컴퓨터 세균" : m ? (m.jump ? "점프 가능" : "복제 가능") : "빈칸"}`} style={{ background: m ? (m.jump ? "rgba(255,213,79,.35)" : "rgba(102,187,106,.4)") : undefined, outline: last === i ? "2px solid var(--accent)" : undefined, padding: 0 }}>
              {v > 0 && (
                <span style={{ width: "74%", aspectRatio: "1", borderRadius: "46% 54% 50% 50%", background: v === 1 ? "radial-gradient(circle at 35% 30%, #b9f6ca, #2e7d32)" : "radial-gradient(circle at 35% 30%, #e1bee7, #6a1b9a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "clamp(9px,2.6vw,14px)", color: "#fff", boxShadow: sel === i ? "0 0 0 4px #ffb300" : undefined }}>
                  {v === 1 ? "• ᴗ •" : "ò_ó"}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {over && <Result title={me > ai ? "🎉 승리!" : me === ai ? "🤝 무승부" : "😢 패배"} onRetry={reset} share={{ text: `${name} ${me}:${ai}! 전적 ${wld[0]}승 ${wld[1]}무 ${wld[2]}패`, path: `/${slug}` }}><p style={{ margin: 0 }}>{me} : {ai}</p></Result>}
    </div>
  );
}
