"use client";

import { tr } from "../../lib/tr";
import { useState } from "react";
import ShareButton from "../ShareButton";
import type { FormEvent } from "react";
import { shuffle } from "../../lib/utils";
import { sfx } from "../../src/play/sound";

type Phase = "setup" | "play" | "won" | "lost";
type Guess = { guess: string; strike: number; ball: number };

const DIGIT_OPTIONS = [3, 4, 5];

/** 서로 다른 숫자 n개를 순서대로 뽑는 경우의 수 (10Pn) */
const combos = (n: number) => Array.from({ length: n }, (_, i) => 10 - i).reduce((a, b) => a * b, 1);

export default function NumberStrike() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [digits, setDigits] = useState(3);
  const [secret, setSecret] = useState("");
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [input, setInput] = useState("");
  const [err, setErr] = useState("");
  const [out, setOut] = useState<Record<string, boolean>>({});

  const maxTries = digits * 2 + 4;

  const start = () => {
    const pool = shuffle(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    setSecret(pool.slice(0, digits).join(""));
    setGuesses([]);
    setInput("");
    setErr("");
    setOut({});
    setPhase("play");
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (phase !== "play") return;
    if (input.length !== digits) {
      setErr(tr("{0}자리 숫자를 입력해 주세요.", digits));
      return;
    }
    if (new Set(input.split("")).size !== digits) {
      setErr(tr("서로 다른 숫자만 사용할 수 있어요."));
      return;
    }

    let strike = 0;
    let ball = 0;
    input.split("").forEach((d, i) => {
      if (secret[i] === d) strike += 1;
      else if (secret.includes(d)) ball += 1;
    });

    const next = [...guesses, { guess: input, strike, ball }];
    sfx(strike ? "ok" : ball ? "place" : "bad");
    setGuesses(next);
    setInput("");
    setErr("");

    if (strike === digits) setPhase("won");
    else if (next.length >= maxTries) setPhase("lost");
  };

  if (phase === "setup") {
    return (
      <div className="panel stack center">
        <h2 style={{ margin: 0 }}>{tr("몇 자리 숫자를 맞혀 볼까요?")}</h2>
        <div>
          <div className="seg" role="radiogroup" aria-label={tr("자릿수")}>
            {DIGIT_OPTIONS.map((n) => (
              <button
                key={n}
                role="radio"
                aria-checked={n === digits}
                className={n === digits ? "on" : ""}
                onClick={() => setDigits(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <p className="muted" style={{ margin: 0 }}>
          {tr("0~9 중 서로 다른 숫자 {0}개가 숨겨져요. 가능한 조합은 무려 {1}가지! 기회는 {2}번이에요.", digits, combos(digits).toLocaleString(), maxTries)}
          <br />
          {tr("자리까지 맞으면")}{" "}<b>{tr("스트라이크(S)")}</b>{tr(", 숫자만 맞으면")}{" "}<b>{tr("볼(B)")}</b>{tr(", 하나도 없으면")}{" "}<b>{tr("아웃")}</b>{tr("이에요.")}
        </p>
        <div>
          <button className="btn primary" onClick={start}>
            {tr("게임 시작")}
          </button>
        </div>
      </div>
    );
  }

  const playing = phase === "play";

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          {tr("{0}자리", digits)}
        </span>
        <span className="stat">
          {tr("시도")}{" "}<b>{guesses.length}</b> / {maxTries}
        </span>
      </div>

      {playing && (
        <form className="panel stack" onSubmit={submit}>
          <div className="row">
            <input
              className="field"
              value={input}
              onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, digits))}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={digits}
              placeholder={tr("{0}자리 숫자", digits)}
              autoComplete="off"
              autoFocus
              style={{ letterSpacing: "0.3em" }}
            />
            <button className="btn primary" type="submit">
              {tr("던지기 ⚾")}
            </button>
          </div>
          <div className="toast bad">{err}</div>
          <div>
            <div className="muted" style={{ marginBottom: 6 }}>
              {tr("메모장 · 아닌 것 같은 숫자를 눌러 지워 두세요")}
            </div>
            <div className="memo">
              {Array.from({ length: 10 }, (_, i) => String(i)).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={out[d] ? "out" : ""}
                  onClick={() => setOut((o) => ({ ...o, [d]: !o[d] }))}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </form>
      )}

      {phase === "won" && (
        <div className="result">
          <h2>{tr("🎉 홈런! 정답 {0}", secret)}</h2>
          <p className="muted">{tr("{0}번 만에 맞혔어요.", guesses.length)}</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={() => setPhase("setup")}>
              {tr("다시 하기")}
            </button>
            <ShareButton text={tr("숫자 스트라이크 {0}자리를 {1}번 만에 맞혔어요! ⚾", digits, guesses.length)} path="/strike" />
          </div>
        </div>
      )}

      {phase === "lost" && (
        <div className="result">
          <h2>{tr("😭 아쉬워요! 정답은 {0}", secret)}</h2>
          <p className="muted">{tr("기회를 모두 사용했어요.")}</p>
          <button className="btn primary" onClick={() => setPhase("setup")}>
            {tr("다시 도전")}
          </button>
        </div>
      )}

      <div className="history">
        {[...guesses].reverse().map((g, i) => {
          const no = guesses.length - i;
          return (
            <div key={no} className="guess-row">
              <span className="no">#{no}</span>
              <span className="num">{g.guess}</span>
              {g.strike === 0 && g.ball === 0 ? (
                <span className="badge o">OUT</span>
              ) : (
                <>
                  {g.strike > 0 && <span className="badge s">{g.strike}S</span>}
                  {g.ball > 0 && <span className="badge b">{g.ball}B</span>}
                </>
              )}
            </div>
          );
        })}
      </div>

      {playing && guesses.length > 0 && (
        <div>
          <button className="btn small" onClick={() => setPhase("lost")}>
            {tr("포기하고 정답 보기")}
          </button>
        </div>
      )}
    </div>
  );
}
