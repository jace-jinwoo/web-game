"use client";

import { useEffect, useRef, useState } from "react";
import ShareButton from "../../../components/ShareButton";
import type { FormEvent } from "react";
import { CHOSEONG_ITEMS, type ChoseongItem } from "./data";
import { isCorrect, toChoseong } from "./logic";
import { pickUnseen } from "../../../lib/seen";
import { mulberry32, shuffleWith } from "../../../lib/rng";
import { dailySeed, getDaily, saveDaily, todayKST } from "../../../lib/daily";
import { sfx } from "../../play/sound";

const ROUNDS = 10;
const SEEN_KEY = "minigames:choseong:seen";

type Phase = "ready" | "play" | "done";
type Mark = "ok" | "skip" | "fail";

export default function Choseong() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [quiz, setQuiz] = useState<ChoseongItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [hintCat, setHintCat] = useState(false);
  const [hintFirst, setHintFirst] = useState(false);
  const [wrong, setWrong] = useState(0);
  const [reveal, setReveal] = useState<null | { ok: boolean; answer: string }>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  /** 오늘의 초성퀴즈: 날짜마다 모두에게 같은 10문제 */
  const [daily, setDaily] = useState(false);
  const [todayDone, setTodayDone] = useState<Record<string, number | string> | null>(null);
  useEffect(() => {
    setTodayDone(getDaily("choseong"));
    if (window.location.hash === "#daily" && !getDaily("choseong")) start(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 오늘의 초성퀴즈를 끝내면 오늘 결과로 저장해요 (하루 한 번)
  useEffect(() => {
    if (phase !== "done" || !daily || getDaily("choseong")) return;
    const result = { score, ok: marks.filter((m) => m === "ok").length };
    saveDaily("choseong", result);
    setTodayDone(result);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (isDaily = false) => {
    setDaily(isDaily);
    setQuiz(
      isDaily
        ? shuffleWith(CHOSEONG_ITEMS, mulberry32(dailySeed(todayKST(), "choseong"))).slice(0, ROUNDS)
        : pickUnseen(CHOSEONG_ITEMS, (it) => it.answer, ROUNDS, SEEN_KEY),
    );
    setIdx(0);
    setScore(0);
    setMarks([]);
    setInput("");
    setHintCat(false);
    setHintFirst(false);
    setWrong(0);
    setReveal(null);
    setPhase("play");
  };

  const item = quiz[idx];

  const finishRound = (mark: Mark, gain: number, answer: string) => {
    setScore((s) => s + gain);
    setMarks((m) => [...m, mark]);
    setReveal({ ok: mark === "ok", answer });
  };

  const next = () => {
    if (idx + 1 >= quiz.length) {
      setPhase("done");
      return;
    }
    setIdx(idx + 1);
    setInput("");
    setHintCat(false);
    setHintFirst(false);
    setWrong(0);
    setReveal(null);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (reveal || !item) return;
    if (isCorrect(item, input)) {
      const gain = Math.max(1, 10 - (hintCat ? 3 : 0) - (hintFirst ? 3 : 0) - wrong * 2);
      finishRound("ok", gain, item.answer);
    } else {
      sfx("bad");
      setWrong((w) => w + 1);
      setShake(true);
      window.setTimeout(() => setShake(false), 300);
      setInput("");
    }
  };

  if (phase === "ready") {
    return (
      <div className="panel stack center">
        <h2 style={{ margin: 0 }}>초성으로 낱말을 맞혀 보세요</h2>
        <p className="muted" style={{ margin: 0 }}>
          ㄱㅇㅈ → 강아지 처럼, 초성만 보고 정답을 입력해요. 총 {ROUNDS}문제, 문제당 최대 10점!
          <br />
          힌트를 쓰거나 틀리면 점수가 줄어요. (문제 {CHOSEONG_ITEMS.length}개 중에서 출제)
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button className="btn primary" onClick={() => start(false)}>
            게임 시작
          </button>
          {todayDone ? (
            <span className="muted">📅 오늘의 초성퀴즈 완료 · {String(todayDone.score)}점</span>
          ) : (
            <button className="btn" onClick={() => start(true)}>
              📅 오늘의 초성퀴즈
            </button>
          )}
        </div>
      </div>
    );
  }

  if (phase === "done") {
    const ok = marks.filter((m) => m === "ok").length;

    return (
      <div className="result">
        <h2>
          🏁 {score}점 / {ROUNDS * 10}점
        </h2>
        <p className="muted">
          {ROUNDS}문제 중 {ok}문제를 맞혔어요.
        </p>
        <div className="cq-marks">
          {marks.map((m, i) => (
            <span key={i} className={m}>
              {m === "ok" ? "O" : m === "skip" ? "–" : "X"}
            </span>
          ))}
        </div>
        <div className="row" style={{ justifyContent: "center" }}>
          <button className="btn primary" onClick={() => start(false)}>
            다시 하기
          </button>
          <ShareButton text={`${daily ? `📅 ${todayKST()} 오늘의 ` : ""}초성퀴즈 ${score}점! (${ROUNDS}문제 중 ${ok}문제 정답) ${marks.map((m) => (m === "ok" ? "⭕" : m === "skip" ? "➖" : "❌")).join("")}`} path={daily ? "/choseong#daily" : "/choseong"} />
        </div>
      </div>
    );
  }

  const cho = toChoseong(item.answer);

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          문제 <b>{idx + 1}</b> / {ROUNDS}
        </span>
        <span className="stat">
          점수 <b>{score}</b>
        </span>
        <span className="stat">
          오답 <b>{wrong}</b>
        </span>
      </div>

      <div className="panel center stack">
        <div className="cq-cho" aria-label={`초성 ${cho}`}>
          {[...cho].map((c, i) => (
            <span key={i}>{hintFirst && i === 0 ? item.answer[0] : c}</span>
          ))}
        </div>
        <div className="muted">{item.answer.length}글자</div>
        {hintCat && (
          <div className="situation" style={{ textAlign: "left" }}>
            <b>[{item.cat}]</b> {item.hint}
          </div>
        )}
      </div>

      {reveal ? (
        <div className="result">
          <h2>{reveal.ok ? "⭕ 정답!" : "❌ 아쉬워요"}</h2>
          <p style={{ fontSize: 22, fontWeight: 800, margin: "0 0 12px" }}>{reveal.answer}</p>
          <button className="btn primary" onClick={next}>
            {idx + 1 >= quiz.length ? "결과 보기" : "다음 문제 →"}
          </button>
        </div>
      ) : (
        <>
          <form className={`row ${shake ? "shake" : ""}`} onSubmit={submit}>
            <input
              ref={inputRef}
              className="field"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="정답 입력"
              autoComplete="off"
              autoFocus
            />
            <button className="btn primary" type="submit">
              확인
            </button>
          </form>
          <div className="row">
            <button className="btn small" disabled={hintCat} onClick={() => setHintCat(true)}>
              💡 분류·뜻 힌트 (-3점)
            </button>
            <button className="btn small" disabled={hintFirst} onClick={() => setHintFirst(true)}>
              🔤 첫 글자 힌트 (-3점)
            </button>
            <button className="btn small" onClick={() => finishRound("skip", 0, item.answer)}>
              ⏭ 포기
            </button>
          </div>
        </>
      )}
    </div>
  );
}
