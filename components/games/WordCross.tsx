"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { buildPuzzle, type BuiltEntry, type Puzzle } from "../../lib/crosswords";
import { generatePuzzle, type GenOptions } from "../../lib/crossGen";
import { WORDS } from "../../lib/wordBank";
import { sfx } from "../../src/play/sound";

type Level = { label: string; opt: GenOptions };

const LEVELS: Level[] = [
  { label: "쉬움", opt: { count: 4, span: 5, minLen: 2, maxLen: 3 } },
  { label: "보통", opt: { count: 6, span: 6, minLen: 2, maxLen: 4 } },
  { label: "어려움", opt: { count: 8, span: 7, minLen: 2, maxLen: 4 } },
];

type Filled = Record<string, "a" | "h">;
const key = (r: number, c: number) => `${r},${c}`;

export default function WordCross() {
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);

  // 퍼즐은 브라우저에서만 만들어요. (서버/클라이언트 화면이 어긋나는 것을 막기 위해)
  useEffect(() => {
    setPuzzle(generatePuzzle(WORDS, LEVELS[level].opt));
  }, [level, round]);

  const newPuzzle = () => setRound((x) => x + 1);

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="난이도">
        {LEVELS.map((l, i) => (
          <button
            key={l.label}
            role="tab"
            aria-selected={i === level}
            className={"tab" + (i === level ? " on" : "")}
            onClick={() => {
              setPuzzle(null);
              setLevel(i);
            }}
          >
            {l.label}
          </button>
        ))}
        <button className="tab" onClick={newPuzzle}>
          🔀 새 퍼즐
        </button>
      </div>

      {puzzle ? (
        <Board
          key={`${level}-${round}-${puzzle.entries[0].answer}`}
          puzzle={puzzle}
          hasHarder={level < LEVELS.length - 1}
          onNext={newPuzzle}
          onHarder={() => {
            setPuzzle(null);
            setLevel((l) => Math.min(l + 1, LEVELS.length - 1));
          }}
        />
      ) : (
        <div className="panel center muted">퍼즐을 만드는 중…</div>
      )}
    </div>
  );
}

function Board({
  puzzle: raw,
  hasHarder,
  onNext,
  onHarder,
}: {
  puzzle: Puzzle;
  hasHarder: boolean;
  onNext: () => void;
  onHarder: () => void;
}) {
  const puzzle = useMemo(() => buildPuzzle(raw), [raw]);
  const [filled, setFilled] = useState<Filled>({});
  const [sel, setSel] = useState(0);
  const [guess, setGuess] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [shake, setShake] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const isDone = (e: BuiltEntry, f: Filled = filled) =>
    e.cells.every(({ r, c }) => Boolean(f[key(r, c)]));

  const entry = puzzle.entries[sel];
  const allDone = puzzle.entries.every((e) => isDone(e));
  const selCells = new Set(entry.cells.map(({ r, c }) => key(r, c)));
  const doneCount = puzzle.entries.filter((e) => isDone(e)).length;

  const select = (i: number) => {
    setSel(i);
    setGuess("");
    setMsg(null);
    inputRef.current?.focus();
  };

  const pickCell = (r: number, c: number) => {
    const here = puzzle.entries.filter((e) => e.cells.some((x) => x.r === r && x.c === c));
    if (!here.length) return;
    const pos = here.findIndex((e) => e.idx === sel);
    const next = pos === -1 ? here[0] : here[(pos + 1) % here.length];
    select(next.idx);
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (allDone || isDone(entry)) return;
    const g = guess.replace(/\s/g, "");
    if (!g) return;

    if (g === entry.answer) {
      const next: Filled = { ...filled };
      entry.cells.forEach(({ r, c }) => {
        if (!next[key(r, c)]) next[key(r, c)] = "a";
      });
      setFilled(next);
      sfx("ok");
      setGuess("");
      setMsg({ text: "정답이에요! 🎉", ok: true });
      const n = puzzle.entries.length;
      for (let step = 1; step < n; step++) {
        const i = (sel + step) % n;
        if (!isDone(puzzle.entries[i], next)) {
          setSel(i);
          break;
        }
      }
    } else {
      sfx("bad");
      setMistakes((m) => m + 1);
      setShake((s) => s + 1);
      setMsg({
        text:
          Array.from(g).length !== entry.cells.length
            ? `${entry.cells.length}글자 낱말이에요. 다시 생각해 보세요!`
            : "아쉬워요, 다시 도전해 보세요!",
        ok: false,
      });
    }
  };

  const hint = () => {
    if (isDone(entry)) return;
    const cell = entry.cells.find(({ r, c }) => !filled[key(r, c)]);
    if (!cell) return;
    setFilled((prev) => ({ ...prev, [key(cell.r, cell.c)]: "h" }));
    setHints((h) => h + 1);
    setMsg({ text: "글자 하나를 열어 드렸어요.", ok: true });
  };

  const pattern = entry.cells
    .map(({ r, c }) => (filled[key(r, c)] ? puzzle.letters[r][c] : "○"))
    .join(" ");

  const across = puzzle.entries.filter((e) => e.dir === "across");
  const down = puzzle.entries.filter((e) => e.dir === "down");

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          완성 <b>{doneCount}</b> / {puzzle.entries.length}
        </span>
        <span className="stat">
          실수 <b>{mistakes}</b>
        </span>
        <span className="stat">
          힌트 <b>{hints}</b>
        </span>
      </div>

      <div className="xw-layout">
        <div
          className="xw-grid"
          style={{ gridTemplateColumns: `repeat(${puzzle.cols}, var(--cell))` }}
        >
          {puzzle.letters.flatMap((row, r) =>
            row.map((ch, c) => {
              if (!ch) return <div key={key(r, c)} className="xw-cell void" />;
              const f = filled[key(r, c)];
              const cls =
                "xw-cell" +
                (selCells.has(key(r, c)) ? " sel" : "") +
                (f === "h" ? " hint" : "") +
                (f ? " done" : "");
              const num = puzzle.nums[r][c];
              return (
                <button
                  key={key(r, c)}
                  className={cls}
                  onClick={() => pickCell(r, c)}
                  aria-label={`${r + 1}행 ${c + 1}열`}
                >
                  {num ? <span className="xw-num">{num}</span> : null}
                  {f ? ch : ""}
                </button>
              );
            }),
          )}
        </div>

        <div className="clue-col">
          <ClueList title="가로 힌트" list={across} sel={sel} isDone={isDone} onPick={select} />
          <ClueList title="세로 힌트" list={down} sel={sel} isDone={isDone} onPick={select} />
        </div>
      </div>

      {allDone ? (
        <div className="result">
          <h2>🎊 클리어!</h2>
          <p className="muted">
            실수 {mistakes}번 · 힌트 {hints}번
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn primary" onClick={onNext}>
              다음 퍼즐 →
            </button>
            {hasHarder && (
              <button className="btn" onClick={onHarder}>
                난이도 올리기
              </button>
            )}
          </div>
        </div>
      ) : (
        <form className="panel stack" onSubmit={submit}>
          <div>
            <span className="muted">
              선택한 힌트: {entry.num}번 {entry.dir === "across" ? "가로" : "세로"} ·{" "}
              {entry.cells.length}글자
            </span>
            <div className="pattern">{pattern}</div>
            <div>{entry.clue}</div>
          </div>
          <div className={"row" + (shake ? " shake" : "")} key={shake}>
            <input
              ref={inputRef}
              className="field"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="정답을 입력하세요"
              autoComplete="off"
              disabled={isDone(entry)}
            />
            <button className="btn primary" type="submit" disabled={isDone(entry)}>
              확인
            </button>
            <button className="btn" type="button" onClick={hint} disabled={isDone(entry)}>
              힌트
            </button>
          </div>
          <div className={"toast " + (msg ? (msg.ok ? "ok" : "bad") : "")}>
            {msg?.text ?? (isDone(entry) ? "이미 완성된 낱말이에요. 다른 힌트를 골라 보세요." : "")}
          </div>
        </form>
      )}
    </div>
  );
}

function ClueList({
  title,
  list,
  sel,
  isDone,
  onPick,
}: {
  title: string;
  list: BuiltEntry[];
  sel: number;
  isDone: (e: BuiltEntry) => boolean;
  onPick: (idx: number) => void;
}) {
  return (
    <div className="clue-box">
      <h3>{title}</h3>
      {list.map((e) => (
        <button
          key={e.idx}
          className={"clue" + (e.idx === sel ? " on" : "") + (isDone(e) ? " done" : "")}
          onClick={() => onPick(e.idx)}
        >
          <b>{e.num}</b>
          {e.clue} ({e.cells.length}글자)
        </button>
      ))}
    </div>
  );
}
