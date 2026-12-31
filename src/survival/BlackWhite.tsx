"use client";

import { tr } from "../../lib/tr";
import { useState } from "react";
import Result from "../play/Result";
import { Stats, saveWLD } from "../board/common";
import { bwAiPick, tileColor } from "./logic";
import { sfx } from "../play/sound";

const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8];
type Log = { r: number; me: number; ai: number; res: string };

export default function BlackWhite({ slug, name }: { slug: string; name: string }) {
  const [mine, setMine] = useState(ALL);
  const [ai, setAi] = useState(ALL);
  const [myUsed, setMyUsed] = useState<number[]>([]);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const [aiFirst, setAiFirst] = useState(false);
  const [aiShown, setAiShown] = useState<number | null>(null); // 컴퓨터가 먼저 낸 타일(색만 공개)
  const [log, setLog] = useState<Log[]>([]);
  const [wld, setWld] = useState<[number, number, number] | null>(null);
  const round = log.length + 1;
  const done = log.length === 9 || score[0] >= 5 || score[1] >= 5;

  // 컴퓨터가 선이면 먼저 고르고 색만 공개
  const aiLead = (aiTiles: number[], myLeft: number[], sc: [number, number]) => {
    const t = bwAiPick(aiTiles, myLeft, null, sc[0] - sc[1]);
    setAiShown(t);
  };
  const play = (t: number) => {
    if (done) return;
    const myLeft = ALL.filter((x) => !myUsed.includes(x));
    const aiT = aiShown ?? bwAiPick(ai, myLeft.filter((x) => x !== t), tileColor(t), score[0] - score[1]);
    const res = t > aiT ? tr("승") : t < aiT ? tr("패") : tr("무");
    const sc: [number, number] = [score[0] + (res === tr("승") ? 1 : 0), score[1] + (res === tr("패") ? 1 : 0)];
    const nm = mine.filter((x) => x !== t);
    const na = ai.filter((x) => x !== aiT);
    sfx(res === tr("승") ? "ok" : res === tr("패") ? "bad" : "place");
    setMine(nm);
    setAi(na);
    setMyUsed([...myUsed, t]);
    setScore(sc);
    const nl = [...log, { r: round, me: t, ai: aiT, res }];
    setLog(nl);
    setAiShown(null);
    // 이긴 쪽이 다음 라운드 선 (비기면 그대로)
    const nextAiFirst = res === tr("패") ? true : res === tr("승") ? false : aiFirst;
    setAiFirst(nextAiFirst);
    const end = nl.length === 9 || sc[0] >= 5 || sc[1] >= 5;
    if (end) setWld(saveWLD(slug, sc[0] > sc[1] ? 0 : sc[0] === sc[1] ? 1 : 2));
    else if (nextAiFirst) aiLead(na, nm.length ? ALL.filter((x) => ![...myUsed, t].includes(x)) : [], sc);
  };
  const reset = () => {
    setMine(ALL);
    setAi(ALL);
    setMyUsed([]);
    setScore([0, 0]);
    setLog([]);
    setAiShown(null);
    setAiFirst(false);
    setWld(null);
  };
  const chip = (n: number | null, hide = false) => (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 38, height: 38, borderRadius: 8, background: n === null ? "transparent" : tileColor(n) === "black" ? "#212121" : "#fafafa", color: n !== null && tileColor(n) === "black" ? "#fff" : "#212121", border: "1px solid #888", fontWeight: 900 }}>
      {n === null ? "" : hide ? "?" : n}
    </span>
  );

  return (
    <div className="stack">
      <Stats items={[[tr("라운드"), `${Math.min(round, 9)}/9`], [tr("나"), score[0]], [tr("컴퓨터"), score[1]]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>
        {done ? "" : aiShown !== null ? <>{tr("컴퓨터가 먼저 냈어요:")} {chip(aiShown, true)} ({tileColor(aiShown) === "black" ? tr("검정 = 0·2·4·6·8 중 하나") : tr("흰색 = 1·3·5·7 중 하나")})</> : tr("내가 먼저 내요. 컴퓨터는 내 타일의 색만 볼 수 있어요.")}
      </p>
      <div className="row" style={{ justifyContent: "center", flexWrap: "wrap" }}>
        {ALL.map((n) => (
          <button key={n} type="button" className="btn" disabled={!mine.includes(n) || done} onClick={() => play(n)} style={{ width: 48, height: 48, padding: 0, fontSize: 20, fontWeight: 900, background: tileColor(n) === "black" ? "#212121" : "#fafafa", color: tileColor(n) === "black" ? "#fff" : "#212121", opacity: mine.includes(n) ? 1 : 0.2 }} aria-label={tr("{0} 타일 내기", n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="panel small">
        <b>{tr("컴퓨터 남은 타일 색:")}</b>{" "}{tr("검정 {0}개 · 흰색 {1}개", ai.filter((x) => x % 2 === 0).length, ai.filter((x) => x % 2 === 1).length)}
        <ol style={{ margin: "8px 0 0", paddingLeft: 20 }}>
          {log.map((l) => (
            <li key={l.r}>
              {tr("나")} {chip(l.me)} vs {tr("컴퓨터")} {chip(l.ai, !done)} →{" "}<b>{l.res}</b>
            </li>
          ))}
        </ol>
        {!done && <p className="muted" style={{ margin: "6px 0 0" }}>{tr("컴퓨터 타일 숫자는 게임이 끝나야 공개돼요.")}</p>}
      </div>
      {done && wld && <Result title={score[0] > score[1] ? tr("🎉 승리!") : score[0] === score[1] ? tr("🤝 무승부") : tr("😢 패배")} onRetry={reset} share={{ text: tr("{0} {1}:{2}! 전적 {3}승 {4}무 {5}패", name, score[0], score[1], wld[0], wld[1], wld[2]), path: `/${slug}` }}><p style={{ margin: 0 }}>{score[0]} : {score[1]}</p></Result>}
    </div>
  );
}
