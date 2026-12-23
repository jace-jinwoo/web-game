"use client";

import { useState } from "react";
import Result from "../play/Result";
import { Stats, saveWLD } from "../board/common";
import { oddEvenAiBet } from "./logic";
import { sfx } from "../play/sound";

export default function OddEven({ slug, name }: { slug: string; name: string }) {
  const [m, setM] = useState<[number, number]>([10, 10]);
  const [role, setRole] = useState<"hide" | "guess">("guess");
  const [aiHand, setAiHand] = useState(() => 1 + Math.floor(Math.random() * 10));
  const [aiBet, setAiBet] = useState(0);
  const [hide, setHide] = useState(1);
  const [bet, setBet] = useState(1);
  const [log, setLog] = useState<string[]>([]);
  const [round, setRound] = useState(1);
  const [wld, setWld] = useState<[number, number, number] | null>(null);
  const over = m[0] <= 0 || m[1] <= 0 || round > 20;

  const finish = (nm: [number, number], text: string) => {
    sfx(nm[0] > m[0] ? "coin" : "bad");
    setM(nm);
    setLog((l) => [text, ...l].slice(0, 8));
    const r = round + 1;
    setRound(r);
    if (nm[0] <= 0 || nm[1] <= 0 || r > 20) setWld(saveWLD(slug, nm[0] > nm[1] ? 0 : nm[0] === nm[1] ? 1 : 2));
    const next = role === "guess" ? "hide" : "guess";
    setRole(next);
    if (next === "guess") setAiHand(1 + Math.floor(Math.random() * Math.max(1, nm[1])));
    else setAiBet(oddEvenAiBet(nm[1], nm[0]));
    setBet(1);
    setHide(1);
  };
  const guess = (odd: boolean) => {
    const real = aiHand % 2 === 1;
    const b = Math.min(bet, m[0], m[1]);
    const win = odd === real;
    finish(win ? [m[0] + b, m[1] - b] : [m[0] - b, m[1] + b], `컴퓨터 손 ${aiHand}개(${real ? "홀" : "짝"}) — 내가 ${odd ? "홀" : "짝"}에 ${b}개 → ${win ? "맞힘 +" : "틀림 -"}${b}`);
  };
  const doHide = () => {
    // 컴퓨터는 무작위로 맞혀요 (사람처럼 직감에 맡겨요)
    const aiOdd = Math.random() < 0.5;
    const real = hide % 2 === 1;
    const b = Math.min(aiBet, m[0], m[1]);
    const aiWin = aiOdd === real;
    finish(aiWin ? [m[0] - b, m[1] + b] : [m[0] + b, m[1] - b], `내 손 ${hide}개(${real ? "홀" : "짝"}) — 컴퓨터가 ${aiOdd ? "홀" : "짝"}에 ${b}개 → ${aiWin ? "컴퓨터가 맞힘 -" : "컴퓨터가 틀림 +"}${b}`);
  };
  const reset = () => {
    setM([10, 10]);
    setRole("guess");
    setAiHand(1 + Math.floor(Math.random() * 10));
    setRound(1);
    setLog([]);
    setWld(null);
  };
  const maxBet = Math.min(m[0], m[1]);

  return (
    <div className="stack">
      <Stats items={[["라운드", `${Math.min(round, 20)}/20`], ["내 구슬", m[0]], ["컴퓨터 구슬", m[1]]]} />
      {!over && role === "guess" && (
        <div className="panel stack" style={{ alignItems: "center" }}>
          <p style={{ margin: 0 }}>컴퓨터가 구슬을 손에 쥐었어요 ✊ 홀일까요, 짝일까요?</p>
          <label className="row">걸 구슬 <input type="range" min={1} max={maxBet} value={Math.min(bet, maxBet)} onChange={(e) => setBet(Number(e.target.value))} /> <b>{Math.min(bet, maxBet)}개</b></label>
          <div className="row">
            <button className="btn primary" type="button" onClick={() => guess(true)}>홀</button>
            <button className="btn primary" type="button" onClick={() => guess(false)}>짝</button>
          </div>
        </div>
      )}
      {!over && role === "hide" && (
        <div className="panel stack" style={{ alignItems: "center" }}>
          <p style={{ margin: 0 }}>내가 숨길 차례예요. 컴퓨터는 <b>{Math.min(aiBet, maxBet)}개</b>를 걸었어요.</p>
          <label className="row">손에 쥘 구슬 <input type="range" min={1} max={Math.max(1, m[0])} value={Math.min(hide, m[0])} onChange={(e) => setHide(Number(e.target.value))} /> <b>{hide}개</b></label>
          <div style={{ fontSize: 28 }}>{"🔵".repeat(Math.min(hide, 20))}</div>
          <button className="btn primary" type="button" onClick={doHide}>쥐었다! (컴퓨터가 맞혀요)</button>
        </div>
      )}
      <ul className="panel small" style={{ margin: 0, paddingLeft: 24, minHeight: 40 }}>
        {log.map((l, i) => (
          <li key={i} style={{ opacity: i ? 0.7 : 1 }}>{l}</li>
        ))}
      </ul>
      {over && wld && <Result title={m[0] > m[1] ? "🎉 구슬을 더 많이 모았어요!" : m[0] === m[1] ? "🤝 무승부" : "😢 구슬을 잃었어요"} onRetry={reset} share={{ text: `${name} 구슬 ${m[0]}개로 마무리! 전적 ${wld[0]}승 ${wld[1]}무 ${wld[2]}패`, path: `/${slug}` }}><p style={{ margin: 0 }}>{m[0]} : {m[1]}</p></Result>}
    </div>
  );
}
