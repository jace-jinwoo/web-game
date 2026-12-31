"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import Result from "../play/Result";
import { Stats, loadWLD, saveWLD, shuffle } from "../board/common";
import { auctionAiTake, auctionScore } from "./logic";
import { sfx } from "../play/sound";

const NAMES = [tr("나"), tr("곰돌이"), tr("여우"), tr("올빼미")];
const RISK = [0, 0.2, 0.8, 0.5];
type P = { cards: number[]; chips: number };

export default function MinusAuction({ slug, name }: { slug: string; name: string }) {
  const [deck, setDeck] = useState<number[]>([]);
  const [pot, setPot] = useState(0);
  const [turn, setTurn] = useState(0);
  const [ps, setPs] = useState<P[]>([]);
  const [log, setLog] = useState("");
  const [wld, setWld] = useState<[number, number, number]>([0, 0, 0]);
  const over = ps.length > 0 && deck.length === 0;

  const restart = () => {
    setDeck(shuffle(Array.from({ length: 33 }, (_, i) => i + 3)).slice(0, 24));
    setPot(0);
    setTurn(0);
    setPs(NAMES.map(() => ({ cards: [], chips: 11 })));
    setLog(tr("가장 낮은 점수가 이겨요. 카드는 마이너스 점수, 칩은 1개당 1점을 깎아 줘요."));
  };
  useEffect(() => {
    restart();
    setWld(loadWLD(slug));
  }, [slug]);

  const act = (take: boolean) => {
    const card = deck[0];
    const np = ps.map((p) => ({ cards: p.cards.slice(), chips: p.chips }));
    sfx(take ? "flip" : "coin");
    if (take) {
      np[turn].cards.push(card);
      np[turn].chips += pot;
      setPs(np);
      setPot(0);
      const nd = deck.slice(1);
      setDeck(nd);
      setLog(tr("{0}: -{1} 카드와 칩 {2}개를 가져갔어요", NAMES[turn], card, pot));
      if (!nd.length) {
        const sc = np.map((p) => auctionScore(p.cards, p.chips));
        const min = Math.min(...sc);
        setWld(saveWLD(slug, sc[0] === min ? (sc.filter((x) => x === min).length > 1 ? 1 : 0) : 2));
      }
      // 가져간 사람이 다음 카드도 먼저 결정
    } else {
      np[turn].chips -= 1;
      setPs(np);
      setPot(pot + 1);
      setLog(tr("{0}: 칩 1개를 내고 넘겼어요", NAMES[turn]));
      setTurn((turn + 1) % 4);
    }
  };
  useEffect(() => {
    if (!ps.length || over || turn === 0) return;
    const id = setTimeout(() => {
      const p = ps[turn];
      act(auctionAiTake(deck[0], pot, p.cards, p.chips, RISK[turn]));
    }, 650);
    return () => clearTimeout(id);
  });
  if (!ps.length) return <div className="game-loading">{tr("카드 섞는 중…")}</div>;
  const scores = ps.map((p) => auctionScore(p.cards, p.chips));

  return (
    <div className="stack">
      <Stats items={[[tr("남은 카드"), deck.length], [tr("전적"), tr("{0}승 {1}무 {2}패", wld[0], wld[1], wld[2])]]} />
      {!over && (
        <div className="panel" style={{ textAlign: "center" }}>
          <div className="big-num" style={{ color: "#e53935" }}>-{deck[0]}</div>
          <div>{tr("위에 쌓인 칩:")}{" "}<b>{tr("{0}개", pot)}</b></div>
          <p className="muted small" role="status" style={{ margin: "6px 0" }}>{log}</p>
          {turn === 0 ? (
            <div className="row" style={{ justifyContent: "center" }}>
              <button className="btn primary" type="button" onClick={() => act(true)}>{tr("가져가기 (칩 {0}개 함께)", pot)}</button>
              <button className="btn" type="button" disabled={ps[0].chips <= 0} onClick={() => act(false)}>{tr("칩 1개 내고 넘기기")}</button>
            </div>
          ) : (
            <b>{tr("{0} 생각 중…", NAMES[turn])}</b>
          )}
        </div>
      )}
      <div style={{ display: "grid", gap: 8 }}>
        {ps.map((p, k) => (
          <div key={k} className="panel small" style={{ outline: turn === k && !over ? "2px solid var(--accent)" : undefined }}>
            <b>{NAMES[k]}</b>{" "}{tr("· 칩 {0}개 · 점수 {1}", k === 0 || over ? p.chips : "?", k === 0 || over ? scores[k] : "?")}
            <div className="row" style={{ gap: 4, marginTop: 4, flexWrap: "wrap" }}>
              {p.cards.slice().sort((a, b) => a - b).map((c) => (
                <span key={c} className="stat" style={{ color: "#e53935" }}>-{c}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="muted small" style={{ margin: 0 }}>{tr("연속된 숫자(예: 21·22·23)는 가장 작은 수만 점수로 쳐요. 카드 33장 중 9장은 빼고 시작해요.")}</p>
      {over && <Result title={scores[0] === Math.min(...scores) ? tr("🎉 1등!") : tr("{0}등", [...scores].sort((a, b) => a - b).indexOf(scores[0]) + 1)} onRetry={restart} share={{ text: tr("{0} {1}점으로 마무리!", name, scores[0]), path: `/${slug}` }}><p style={{ margin: 0 }}>{NAMES.map((n, k) => `${n} ${scores[k]}`).join(" · ")}</p></Result>}
    </div>
  );
}
