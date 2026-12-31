"use client";

import { tr } from "../../lib/tr";
import { useCallback, useEffect, useMemo, useState } from "react";
import { pickUnseen } from "../../lib/seen";
import { useBest } from "../../lib/useBest";
import { gameKeyOk, onButton, shuffle } from "../../lib/utils";
import Result from "../play/Result";
import type { Q } from "./build";
import { sfx } from "../play/sound";

type Props = { slug: string; recordKey?: string; seenKey?: string; name: string; load: () => Promise<Q[]>; perRound?: number };

/** 모든 퀴즈가 함께 쓰는 4지선다 화면 (한 판 10문제) */
export default function QuizGame({ slug, recordKey = slug, seenKey = recordKey, name, load, perRound = 10 }: Props) {
  const [bank, setBank] = useState<Q[] | null>(null);
  const [round, setRound] = useState<{ q: Q; opts: string[] }[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<{ q: Q; picked: string; ok: boolean }[]>([]);
  const { best, submit } = useBest(`minigames:${recordKey}:best`, "max");
  const [newBest, setNewBest] = useState(false);

  const start = useCallback(
    (b: Q[]) => {
      const n = Math.min(perRound, b.length);
      const chosen = pickUnseen(b, (it) => it.q + it.a, n, `minigames:${seenKey}:seen`);
      setRound(chosen.map((q) => ({ q, opts: shuffle(q.opts) })));
      setIdx(0);
      setPicked(null);
      setAnswers([]);
      setNewBest(false);
    },
    [perRound, seenKey],
  );

  useEffect(() => {
    let alive = true;
    load().then((b) => {
      if (!alive) return;
      setBank(b);
      start(b);
    });
    return () => {
      alive = false;
    };
  }, [load, start]);

  const done = round.length > 0 && answers.length === round.length && picked === null;
  const cur = round[idx];
  const score = answers.filter((a) => a.ok).length;

  const choose = useCallback(
    (opt: string) => {
      if (!cur || picked !== null) return;
      sfx(opt === cur.q.a ? "ok" : "bad");
      setPicked(opt);
      setAnswers((a) => [...a, { q: cur.q, picked: opt, ok: opt === cur.q.a }]);
    },
    [cur, picked],
  );

  const next = useCallback(() => {
    if (picked === null) return;
    if (idx + 1 >= round.length) {
      setPicked(null);
      setNewBest(submit(answers.filter((a) => a.ok).length));
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  }, [picked, idx, round.length, submit, answers]);

  // 키보드: 1~4로 고르고 Enter 로 다음
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || !gameKeyOk(e)) return;
      if (picked === null && cur && /^[1-4]$/.test(e.key)) {
        const o = cur.opts[Number(e.key) - 1];
        if (o) choose(o);
      } else if (picked !== null && (e.key === "Enter" || e.key === " ") && !onButton(e)) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked, cur, choose, next]);

  const grade = useMemo(() => {
    const r = score / Math.max(1, round.length);
    return r === 1 ? tr("🏆 만점!") : r >= 0.8 ? tr("🎉 아주 잘했어요!") : r >= 0.5 ? tr("👍 좋아요!") : tr("📚 한 번 더 도전!");
  }, [score, round.length]);

  if (!bank || !cur) return <div className="game-loading">{tr("문제를 불러오는 중…")}</div>;

  if (done) {
    const wrong = answers.filter((a) => !a.ok);
    return (
      <div className="stack">
        <Result
          title={grade}
          onRetry={() => start(bank)}
          retryLabel={tr("새 문제로 다시")}
          share={{ text: tr("{0} {1}문제 중 {2}문제 정답! {3}", name, round.length, score, answers.map((a) => (a.ok ? "⭕" : "❌")).join("")), path: `/${slug}` }}
        >
          <p className="big-num" style={{ margin: 0 }}>
            {score} / {round.length}
          </p>
          <p className="muted" style={{ margin: 0 }}>
            {tr("{0} · 문제 은행 {1}개 중 매번 새로 골라요", newBest ? tr("최고 기록을 새로 세웠어요!") : best !== null ? tr("최고 기록 {0}문제", best) : "", bank.length)}
          </p>
        </Result>
        {wrong.length > 0 && (
          <div className="stack">
            <h3 style={{ margin: 0 }}>{tr("틀린 문제 다시 보기")}</h3>
            {wrong.map((w) => (
              <div key={w.q.q + w.q.a} className="panel stack" style={{ gap: 6 }}>
                <strong>{w.q.q}</strong>
                <span>
                  {tr("❌ 내 답:")}{" "}<span className="muted">{w.picked}</span>
                </span>
                <span>{tr("⭕ 정답: {0}", w.q.a)}</span>
                {w.q.x && <span className="muted small">{w.q.x}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const isOk = picked !== null && picked === cur.q.a;
  return (
    <div className="stack quiz">
      <div className="stats">
        <span className="stat">
          {tr("문제")}{" "}<b>{idx + 1}</b> / {round.length}
        </span>
        <span className="stat">
          {tr("맞힌 수")}{" "}<b>{score}</b>
        </span>
        <span className="stat">
          {tr("최고")}{" "}<b>{best ?? "-"}</b>
        </span>
      </div>
      <div className="quiz-bar" aria-hidden>
        <i style={{ width: `${((idx + (picked ? 1 : 0)) / round.length) * 100}%` }} />
      </div>
      <p className="quiz-q">{cur.q.q}</p>
      <div className="quiz-opts" role="group" aria-label={tr("보기")}>
        {cur.opts.map((o, i) => {
          const cls = picked === null ? "" : o === cur.q.a ? " ok" : o === picked ? " ng" : "";
          return (
            <button key={o} type="button" className={`quiz-opt${cls}`} onClick={() => choose(o)} disabled={picked !== null}>
              <span className="muted">{i + 1}.</span> {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="panel stack" style={{ gap: 8 }} role="status">
          <strong>{isOk ? tr("⭕ 정답이에요!") : tr("❌ 아쉬워요. 정답은 '{0}'", cur.q.a)}</strong>
          {cur.q.x && <span className="muted">{cur.q.x}</span>}
          <div>
            <button className="btn primary" type="button" onClick={next} autoFocus>
              {idx + 1 >= round.length ? tr("결과 보기") : tr("다음 문제 →")}
            </button>
          </div>
        </div>
      )}
      <p className="muted small" style={{ margin: 0 }}>
        {tr("숫자 키 1~4로 고르고 Enter 로 다음 문제로 넘어갈 수 있어요.")}
      </p>
    </div>
  );
}
