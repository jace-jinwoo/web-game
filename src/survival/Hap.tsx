"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { Stats } from "../board/common";
import { allHaps, makeHapBoard, type Tile } from "./logic";
import { sfx } from "../play/sound";

const SHAPES = ["●", "▲", "■"];
const COLORS = ["#e53935", "#1e88e5", "#fdd835"];
const BGS = ["#ffffff", "#9e9e9e", "#212121"];
const ROUNDS = 5;

export default function Hap({ slug, name }: { slug: string; name: string }) {
  const [round, setRound] = useState(1);
  const [board, setBoard] = useState<Tile[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [sel, setSel] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("");
  const [left, setLeft] = useState(60);
  const [over, setOver] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const { best, submit } = useBest(`minigames:${slug}:best`, "max");
  const answers = allHaps(board);

  const newRound = () => {
    setBoard(makeHapBoard(2, 6));
    setFound([]);
    setSel([]);
    setLeft(60);
  };
  const restart = () => {
    setRound(1);
    setScore(0);
    setOver(false);
    setMsg(tr("같은 속성은 셋 다 같거나, 셋 다 달라야 '합'이에요"));
    newRound();
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(restart, []);
  useEffect(() => {
    if (over) return;
    timer.current = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [over, round]);
  useEffect(() => {
    if (left <= 0 && !over) next(tr("⏰ 시간 끝! 남은 합: {0}개", answers.filter((a) => !found.includes(a)).length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const next = (m: string, add = 0) => {
    setMsg(m);
    if (round >= ROUNDS) {
      setOver(true);
      submit(score + add);
    } else {
      setRound((r) => r + 1);
      newRound();
    }
  };
  const tap = (i: number) => {
    if (over) return;
    const s = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
    if (s.length < 3) return setSel(s);
    const key = s.slice().sort((a, b) => a - b).join("");
    setSel([]);
    if (found.includes(key)) return setMsg(tr("이미 외친 합이에요 (-1점)")), setScore((x) => x - 1);
    if (answers.includes(key)) {
      sfx("ok");
      setFound([...found, key]);
      setScore((x) => x + 1);
      setMsg(tr("합! +1점 ({0}개 찾음)", found.length + 1));
    } else {
      sfx("bad");
      setScore((x) => x - 1);
      setMsg(tr("합이 아니에요 (-1점)"));
    }
  };
  const gyeol = () => {
    sfx(found.length === answers.length ? "power" : "bad");
    if (found.length === answers.length) {
      setScore((x) => x + 3);
      next(tr("결! 정답이에요 +3점"), 3);
    } else {
      setScore((x) => x - 1);
      setMsg(tr("아직 합이 남아 있어요 (-1점)"));
    }
  };
  if (!board.length) return <div className="game-loading">{tr("그림 섞는 중…")}</div>;

  return (
    <div className="stack">
      <Stats items={[[tr("라운드"), `${round}/${ROUNDS}`], [tr("점수"), score], ["⏱️", tr("{0}초", Math.max(0, left))], [tr("최고"), best ?? "-"]]} />
      <p className="muted" role="status" style={{ margin: 0 }}>{msg}</p>
      <div className="board-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", maxWidth: 330, gap: 8 }}>
        {board.map((t, i) => (
          <button key={i} type="button" className={`cell-btn ${sel.includes(i) ? "hi" : ""}`} onClick={() => tap(i)} aria-label={tr("{0}번 그림", i + 1)} style={{ background: BGS[t[2]], color: COLORS[t[1]], fontSize: 44, position: "relative", outline: sel.includes(i) ? "4px solid #ff9800" : undefined }}>
            {SHAPES[t[0]]}
            <span style={{ position: "absolute", top: 4, left: 8, fontSize: 12, color: t[2] === 2 ? "#fff" : "#333" }}>{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn primary" onClick={gyeol} disabled={over}>{tr("결! (더 없음)")}</button>
        <span className="muted small">{tr("찾은 합:")}{" "}{found.map((f) => f.split("").map((d) => Number(d) + 1).join("-")).join(", ") || tr("없음")}</span>
      </div>
      {over && <Result title={tr("🧠 게임 종료")} onRetry={restart} share={{ text: tr("{0} {1}라운드 {2}점!", name, ROUNDS, score), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}점", score)}</p></Result>}
    </div>
  );
}
