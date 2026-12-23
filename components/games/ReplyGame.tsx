"use client";

import { useState } from "react";
import ShareButton from "../ShareButton";
import type { ReactNode } from "react";
import { BLANK, REPLY_QUESTIONS, type ReplyQuestion } from "../../lib/replyData";
import { shuffle } from "../../lib/utils";
import { pickUnseen } from "../../lib/seen";
import { sfx } from "../../src/play/sound";

const ROUND = 5;
const LABELS = ["A", "B", "C", "D"];

type Opt = { text: string; correct: boolean };
type PlayQ = { q: ReplyQuestion; opts: Opt[] };

export default function ReplyGame() {
  const [phase, setPhase] = useState<"start" | "play" | "end">("start");
  const [deck, setDeck] = useState<PlayQ[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  /** 문제마다 고른 답 (결과 화면에서 틀린 문제를 다시 보여 줘요) */
  const [answers, setAnswers] = useState<{ q: ReplyQuestion; picked: string; ok: boolean }[]>([]);

  const start = () => {
    // 최근에 안 본 문제를 우선으로 뽑아요. (모두 보면 처음부터 다시 섞어요)
    const next = pickUnseen(REPLY_QUESTIONS, (q) => q.id, ROUND, "minigames:reply:seen").map(
      (q) => ({
        q,
        opts: shuffle(q.options.map((text, i) => ({ text, correct: i === 0 }))),
      }),
    );
    setDeck(next);
    setIdx(0);
    setPicked(null);
    setScore(0);
    setAnswers([]);
    setPhase("play");
  };

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = deck[idx].opts[i].correct;
    sfx(ok ? "ok" : "bad");
    if (ok) setScore((s) => s + 1);
    setAnswers((a) => [...a, { q: deck[idx].q, picked: deck[idx].opts[i].text, ok }]);
  };

  const next = () => {
    if (idx + 1 >= deck.length) {
      setPhase("end");
    } else {
      setIdx(idx + 1);
      setPicked(null);
    }
  };

  if (phase === "start") {
    return (
      <div className="panel stack center">
        <h2 style={{ margin: 0 }}>말 한마디의 온도를 맞혀 보세요</h2>
        <p className="muted" style={{ margin: 0 }}>
          상황과 대화의 흐름을 읽고, 빈칸에 가장 잘 어울리는 말을 고르는 문해력 퀴즈예요.
          <br />
          총 {REPLY_QUESTIONS.length}개의 상황 중 매번 새로운 5문제가 나와요.
        </p>
        <div>
          <button className="btn primary" onClick={start}>
            시작하기
          </button>
        </div>
      </div>
    );
  }

  if (phase === "end") {
    const title =
      score === ROUND ? "공감 만렙! 🏆" : score >= 3 ? "센스 있는 대화꾼 👍" : "조금만 더 곰곰이 읽어요 📖";
    return (
      <div className="result">
        <h2>{title}</h2>
        <p className="muted">
          {ROUND}문제 중 {score}문제 정답
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button className="btn primary" onClick={start}>
            다시 도전
          </button>
          <ShareButton text={`딱 한마디 문해력 퀴즈 ${ROUND}문제 중 ${score}문제 정답! ${title}`} path="/reply" />
        </div>
        {answers.some((a) => !a.ok) && (
          <div className="stack" style={{ textAlign: "left", marginTop: 16 }}>
            <h3 style={{ margin: 0 }}>틀린 문제 다시 보기</h3>
            {answers
              .filter((a) => !a.ok)
              .map((a) => (
                <div key={a.q.id} className="panel stack" style={{ gap: 6 }}>
                  <div className="muted" style={{ fontSize: 14 }}>📍 {a.q.situation}</div>
                  <div>
                    ❌ 내 답: <span className="muted">{a.picked}</span>
                  </div>
                  <div>⭕ 정답: {a.q.options[0]}</div>
                  <div className="muted" style={{ fontSize: 14 }}>{a.q.explain}</div>
                </div>
              ))}
          </div>
        )}
      </div>
    );
  }

  const cur = deck[idx];
  const answered = picked !== null;
  const pickedOpt = answered ? cur.opts[picked] : null;
  const correctOpt = cur.opts.find((o) => o.correct);

  const renderText = (text: string): ReactNode => {
    if (!text.includes(BLANK)) return text;
    const [before, after] = text.split(BLANK);
    return (
      <>
        {before}
        {pickedOpt ? (
          <span className={"fill " + (pickedOpt.correct ? "ok" : "bad")}>{pickedOpt.text}</span>
        ) : (
          <span className="gap">　　　　　　</span>
        )}
        {after}
      </>
    );
  };

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          문제 <b>{idx + 1}</b> / {deck.length}
        </span>
        <span className="stat">
          점수 <b>{score}</b>
        </span>
      </div>

      <div className="situation">📍 {cur.q.situation}</div>

      <div className="chat">
        {cur.q.lines.map((ln, i) => {
          const isBlank = ln.text.includes(BLANK);
          return (
            <div key={i} className={"msg " + (isBlank ? "me" : "other")}>
              <span className="who">{ln.who}</span>
              <div className="bubble">{renderText(ln.text)}</div>
            </div>
          );
        })}
      </div>

      <div className="options" role="group" aria-label="보기">
        {cur.opts.map((o, i) => {
          let cls = "opt";
          if (answered) {
            if (o.correct) cls += " correct";
            else if (i === picked) cls += " wrong";
          }
          return (
            <button key={i} className={cls} disabled={answered} onClick={() => choose(i)}>
              <span className="tag">{LABELS[i]}</span>
              <span>{o.text}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="explain stack">
          <strong className={pickedOpt?.correct ? "toast ok" : "toast bad"}>
            {pickedOpt?.correct ? "정답이에요! ✅" : "아쉬워요 ❌"}
          </strong>
          {!pickedOpt?.correct && correctOpt && (
            <div>
              <span className="muted">알맞은 말: </span>
              {correctOpt.text}
            </div>
          )}
          <div className="muted">{cur.q.explain}</div>
          <div>
            <button className="btn primary" onClick={next}>
              {idx + 1 >= deck.length ? "결과 보기" : "다음 문제 →"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
