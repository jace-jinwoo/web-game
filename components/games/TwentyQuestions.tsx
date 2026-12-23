"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, TWENTY_TOTAL, type Category, type Item } from "../../lib/twentyData";
import { pickUnseen } from "../../lib/seen";
import { shuffle } from "../../lib/utils";
import { sfx } from "../../src/play/sound";

const MAX = 20;

type Phase = "pick" | "play" | "won" | "lost";
type Log =
  | { kind: "q"; qid: string; text: string; yes: boolean }
  | { kind: "g"; text: string; yes: false };

export default function TwentyQuestions() {
  const [phase, setPhase] = useState<Phase>("pick");
  const [cat, setCat] = useState<Category | null>(null);
  const [secret, setSecret] = useState<Item | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const used = logs.length;
  const left = MAX - used;

  const begin = (c: Category) => {
    // 최근에 안 나온 정체를 우선으로 뽑아요.
    const [pick] = pickUnseen(c.items, (it) => it.name, 1, `minigames:twenty:seen:${c.key}`);
    setCat(c);
    setSecret(pick);
    setLogs([]);
    setSelected(null);
    setFilter("");
    setPhase("play");
  };

  const reset = () => {
    setPhase("pick");
    setCat(null);
    setSecret(null);
    setLogs([]);
    setSelected(null);
    setFilter("");
  };

  const ask = (qid: string, text: string) => {
    if (phase !== "play" || !secret) return;
    if (logs.some((l) => l.kind === "q" && l.qid === qid)) return;
    const next: Log[] = [...logs, { kind: "q", qid, text, yes: secret.yes.includes(qid) }];
    sfx("pick");
    setLogs(next);
    if (next.length >= MAX) setPhase("lost");
  };

  const submitGuess = () => {
    if (phase !== "play" || !secret || !selected) return;
    const next: Log[] = [...logs, { kind: "g", text: `정답 시도: ${selected}`, yes: false }];
    setLogs(next);
    if (selected === secret.name) {
      setPhase("won");
      return;
    }
    setSelected(null);
    if (next.length >= MAX) setPhase("lost");
  };

  const candidates = useMemo(() => {
    if (!cat) return [];
    const f = filter.trim();
    return [...cat.items]
      .sort((a, b) => a.name.localeCompare(b.name, "ko"))
      .filter((it) => !f || it.name.includes(f));
  }, [cat, filter]);

  if (phase === "pick" || !cat || !secret) {
    return (
      <div className="panel stack center">
        <h2 style={{ margin: 0 }}>어떤 주제의 정체를 추리해 볼까요?</h2>
        <p className="muted" style={{ margin: 0 }}>
          질문과 정답 시도를 합쳐 <b>20번</b> 안에 맞혀야 해요. 정체는 모두 {TWENTY_TOTAL}개가 준비돼 있어요.
        </p>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <button key={c.key} className="cat" onClick={() => begin(c)}>
              <span aria-hidden>{c.emoji}</span>
              {c.name}
              <small className="muted" style={{ display: "block", fontWeight: 500 }}>
                정체 {c.items.length}개
              </small>
            </button>
          ))}
          <button
            className="cat"
            onClick={() => begin(shuffle(CATEGORIES)[0])}
            aria-label="주제를 무작위로 고르기"
          >
            <span aria-hidden>🎲</span>
            랜덤 주제
            <small className="muted" style={{ display: "block", fontWeight: 500 }}>
              뭐가 나올지 몰라요
            </small>
          </button>
        </div>
      </div>
    );
  }

  const asked = new Set(logs.flatMap((l) => (l.kind === "q" ? [l.qid] : [])));
  const playing = phase === "play";

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          주제 <b>{cat.name}</b>
        </span>
        <span className="stat">
          남은 기회 <b>{left}</b> / {MAX}
        </span>
        <span className="stat">
          후보 <b>{cat.items.length}</b>개
        </span>
      </div>
      <div className="meter" aria-hidden>
        <i style={{ width: `${(used / MAX) * 100}%` }} />
      </div>

      {phase === "won" && (
        <div className="result">
          <h2>🎉 정답! 정체는 “{secret.name}”</h2>
          <p className="muted">{used}번 만에 밝혀냈어요.</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={() => begin(cat)}>
              같은 주제로 한 번 더
            </button>
            <button className="btn" onClick={reset}>
              주제 바꾸기
            </button>
          </div>
        </div>
      )}
      {phase === "lost" && (
        <div className="result">
          <h2>😵 아쉬워요! 정체는 “{secret.name}”</h2>
          <p className="muted">
            {logs.length >= MAX ? "20번의 기회를 모두 사용했어요." : `${logs.length}번 만에 포기했어요. 다음엔 끝까지 추리해 봐요!`}
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={() => begin(cat)}>
              같은 주제로 한 번 더
            </button>
            <button className="btn" onClick={reset}>
              주제 바꾸기
            </button>
          </div>
        </div>
      )}

      {playing && (
        <>
          <div className="panel stack">
            <strong>① 질문하기</strong>
            <div className="qbtns">
              {cat.questions.map((q) => (
                <button
                  key={q.id}
                  className="qbtn"
                  disabled={asked.has(q.id)}
                  onClick={() => ask(q.id, q.text)}
                >
                  {q.text}
                </button>
              ))}
            </div>
          </div>

          <div className="panel stack">
            <strong>② 정답 맞히기 (틀리면 기회 1회 차감)</strong>
            <input
              className="field"
              style={{ flex: "0 0 auto", fontSize: 15, padding: "8px 12px" }}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="후보 검색 (예: 고)"
              aria-label="후보 검색"
            />
            <div className="chips">
              {candidates.map((it) => (
                <button
                  key={it.name}
                  className={"chip" + (selected === it.name ? " on" : "")}
                  onClick={() => setSelected(it.name)}
                >
                  {it.name}
                </button>
              ))}
              {candidates.length === 0 && <span className="muted">검색 결과가 없어요.</span>}
            </div>
            <div className="row">
              <button className="btn primary" disabled={!selected} onClick={submitGuess}>
                {selected ? `“${selected}” 제출` : "후보를 선택하세요"}
              </button>
              <button className="btn small" onClick={() => setPhase("lost")}>
                포기하고 정답 보기
              </button>
            </div>
          </div>
        </>
      )}

      {logs.length > 0 && (
        <div className="panel stack">
          <strong>수사 기록</strong>
          <div className="log">
            {[...logs].reverse().map((l, i) => {
              const no = logs.length - i;
              return (
                <div key={no} className="log-item">
                  <span className="no">#{no}</span>
                  <span>{l.text}</span>
                  {l.kind === "q" ? (
                    <span className={"ans " + (l.yes ? "y" : "n")}>{l.yes ? "예" : "아니요"}</span>
                  ) : (
                    <span className={"ans " + (phase === "won" && no === logs.length ? "y" : "n")}>
                      {phase === "won" && no === logs.length ? "정답!" : "오답"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
