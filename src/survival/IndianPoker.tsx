"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { Stats, shuffle } from "../board/common";
import { indianAiBet } from "./logic";
import { sfx } from "../play/sound";

const deck = () => shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
const START = 20;

export default function IndianPoker({ slug, name }: { slug: string; name: string }) {
  const [cards, setCards] = useState<number[]>([]);
  const [chips, setChips] = useState<[number, number]>([START, START]);
  const [mine, setMine] = useState(0);
  const [ai, setAi] = useState(0);
  const [aiBet, setAiBet] = useState(0);
  const [phase, setPhase] = useState<"bet" | "show" | "end">("bet");
  const [msg, setMsg] = useState("");
  const [round, setRound] = useState(0);
  const { best, submit } = useBest(`minigames:${slug}:best`, "max");

  const deal = (d: number[], ch: [number, number], r: number) => {
    let dd = d;
    if (dd.length < 2) dd = deck();
    const [m, a, ...rest] = dd;
    setCards(rest);
    setMine(m);
    setAi(a);
    // 참가비 1개씩
    const c: [number, number] = [ch[0] - 1, ch[1] - 1];
    setChips(c);
    // 내가 가진 칩보다 많이 걸면 따라갈 수 없으니, 서로 낼 수 있는 만큼만 걸어요
    setAiBet(Math.min(indianAiBet(m, c[1], 0.18), c[0]));
    if (r > 1) sfx("flip");
    setRound(r);
    setPhase("bet");
    setMsg("");
  };
  const restart = () => deal(deck(), [START, START], 1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(restart, []);

  const settle = (fold: boolean) => {
    const pot = 2 + aiBet * 2;
    let c: [number, number] = [...chips] as [number, number];
    let m = "";
    if (fold) {
      // 기권: 낸 참가비만 잃어요. 단, 10을 들고 기권하면 10개 벌칙
      const penalty = mine === 10 ? Math.min(c[0], 10) : 0;
      c = [c[0] - penalty, c[1] + 2 + penalty];
      m = tr("기권했어요. 내 카드는 {0}{1}", mine, penalty ? tr(" — 10을 들고 기권해서 벌칙 10개!") : "");
    } else {
      c = [c[0] - aiBet, c[1] - aiBet];
      if (mine > ai) {
        c[0] += pot;
        m = tr("내 {0} > 컴퓨터 {1} — 칩 {2}개 획득!", mine, ai, pot);
      } else if (mine < ai) {
        c[1] += pot;
        m = tr("내 {0} < 컴퓨터 {1} — 칩 {2}개를 잃었어요", mine, ai, pot);
      } else {
        c = [c[0] + pot / 2, c[1] + pot / 2];
        m = tr("둘 다 {0} — 무승부, 칩을 나눠요", mine);
      }
    }
    sfx(c[0] > chips[0] ? "coin" : "bad");
    setChips(c);
    setMsg(m);
    if (c[0] <= 0 || c[1] <= 0 || round >= 15) {
      setPhase("end");
      submit(c[0]);
    } else setPhase("show");
  };

  return (
    <div className="stack">
      <Stats items={[[tr("라운드"), `${round}/15`], [tr("내 칩"), chips[0]], [tr("컴퓨터 칩"), chips[1]], [tr("최고"), best ?? "-"]]} />
      <div className="row" style={{ justifyContent: "center", gap: 24 }}>
        <div className="stack" style={{ alignItems: "center", gap: 4 }}>
          <span className="muted small">{tr("컴퓨터 카드 (보여요)")}</span>
          <span style={{ width: 80, height: 112, borderRadius: 10, background: "#fff", color: "#c62828", fontSize: 44, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #999" }}>{ai}</span>
        </div>
        <div className="stack" style={{ alignItems: "center", gap: 4 }}>
          <span className="muted small">{tr("내 카드 (이마에 붙임)")}</span>
          <span style={{ width: 80, height: 112, borderRadius: 10, background: phase === "bet" ? "repeating-linear-gradient(45deg,#1e88e5,#1e88e5 6px,#1565c0 6px,#1565c0 12px)" : "#fff", color: "#1565c0", fontSize: 44, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #999" }}>{phase === "bet" ? "?" : mine}</span>
        </div>
      </div>
      {phase === "bet" && (
        <>
          <p role="status" style={{ margin: 0, textAlign: "center" }}>
            {tr("컴퓨터가 내 카드를 보고")}{" "}<b>{aiBet ? tr("칩 {0}개를 걸었어요", aiBet) : tr("추가로 걸지 않았어요")}</b>{tr(". 따라갈까요?")}
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" type="button" onClick={() => settle(false)} disabled={chips[0] < aiBet}>{tr("따라가기 (칩 {0})", aiBet)}</button>
            <button className="btn" type="button" onClick={() => settle(true)}>{tr("기권")}</button>
          </div>
          <p className="muted small" style={{ margin: 0, textAlign: "center" }}>{tr("컴퓨터가 많이 걸면 내 카드가 낮다는 뜻일 수도, 허세일 수도 있어요. 남은 카드 {0}장.", cards.length)}</p>
        </>
      )}
      {phase === "show" && (
        <>
          <p role="status" style={{ margin: 0, textAlign: "center" }}>{msg}</p>
          <button className="btn primary" type="button" onClick={() => deal(cards, chips, round + 1)} autoFocus>{tr("다음 라운드")}</button>
        </>
      )}
      {phase === "end" && <Result title={chips[0] > chips[1] ? tr("🎉 승리!") : chips[0] === chips[1] ? tr("🤝 무승부") : tr("😢 패배")} onRetry={restart} share={{ text: tr("{0} 칩 {1}개로 마무리!", name, chips[0]), path: `/${slug}` }}><p style={{ margin: 0 }}>{msg}<br />{tr("내 칩 {0} : 컴퓨터 {1}", chips[0], chips[1])}</p></Result>}
    </div>
  );
}
