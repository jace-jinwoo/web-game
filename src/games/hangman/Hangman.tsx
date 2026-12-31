"use client";

import { tr, wordPack } from "../../../lib/tr";
import { useEffect, useState } from "react";
import { HANGMAN_WORDS, type HangmanWord } from "./data";
import { CONSONANTS, MAX_WRONG, VOWELS, decompose as decomposeKo } from "./logic";
import { pickUnseen } from "../../../lib/seen";
import { sfx } from "../../play/sound";

/** 영어·일본어는 언어 파일의 낱말과 자판을 써요. 일본어의 탁점·반탁점·작은 글자는 기본 글자로 맞혀요(が → か). */
const pack = wordPack();
const ITEMS = pack?.hangman ?? HANGMAN_WORDS;
const ROWS = pack?.keys ?? [CONSONANTS, VOWELS];
const SEEN_KEY = `minigames:hangman:seen${pack ? `-${pack.lang}` : ""}`;
const SMALL = "ぁぃぅぇぉっゃゅょ";
const LARGE = "あいうえおつやゆよ";
const decompose = (ch: string): string[] | null => {
  if (!pack) return decomposeKo(ch);
  if (pack.lang === "en") return [ch.toUpperCase()];
  const base = ch.normalize("NFD")[0];
  return [SMALL.includes(base) ? LARGE[SMALL.indexOf(base)] : base];
};
const syllableShown = (ch: string, guessed: ReadonlySet<string>) => (decompose(ch) ?? ["?"]).every((p) => guessed.has(p));
const lettersOf = (word: string) => new Set([...word].flatMap((ch) => decompose(ch) ?? []));

const BALLOONS = [[40, 62, "#ff6b81"], [72, 40, "#ffd166"], [104, 30, "#38d39f"], [136, 40, "#7c9cff"], [168, 62, "#c77dff"], [88, 74, "#ff9f43"], [122, 74, "#4dd0e1"]] as const;

/** 풍선을 잡고 떠 있는 아기곰: 틀릴 때마다 풍선이 하나씩 터지고, 모두 터지면 땅으로 내려와요 */
function Figure({ wrong }: { wrong: number }) {
  const left = BALLOONS.length - wrong;
  const down = left <= 0 ? 34 : 0;
  return (
    <svg viewBox="0 0 208 220" className="hm-figure" role="img" aria-label={tr("남은 풍선 {0}개", left)}>
      <path d="M0 205 H208" stroke="var(--muted)" strokeWidth={4} strokeLinecap="round" />
      {BALLOONS.map(([x, y, c], i) =>
        i < wrong ? (
          <text key={i} x={x} y={y} fontSize={18} textAnchor="middle" dominantBaseline="central" opacity={0.5}>
            💥
          </text>
        ) : (
          <g key={i}>
            <path d={`M${x} ${y + 18} L104 142`} stroke="var(--muted)" strokeWidth={1.5} />
            <ellipse cx={x} cy={y} rx={15} ry={18} fill={c} />
          </g>
        ),
      )}
      <text x={104} y={156 + down} fontSize={40} textAnchor="middle" dominantBaseline="central">
        🐻
      </text>
    </svg>
  );
}

export default function Hangman() {
  const [item, setItem] = useState<HangmanWord | null>(null);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [wins, setWins] = useState(0);
  const [plays, setPlays] = useState(0);

  const next = () => {
    setItem(pickUnseen(ITEMS, (w) => w.word, 1, SEEN_KEY)[0]);
    setGuessed(new Set());
  };

  useEffect(next, []);

  if (!item) return <div className="panel center muted">{tr("낱말을 고르는 중…")}</div>;

  const needed = lettersOf(item.word);
  const wrong = [...guessed].filter((g) => !needed.has(g));
  const won = [...item.word].every((ch) => syllableShown(ch, guessed));
  const lost = wrong.length >= MAX_WRONG;
  const over = won || lost;

  const guess = (j: string) => {
    if (over || guessed.has(j)) return;
    const g = new Set(guessed).add(j);
    setGuessed(g);
    sfx(needed.has(j) ? "ok" : "pop");
    const nowWrong = [...g].filter((x) => !needed.has(x)).length;
    const nowWon = [...item.word].every((ch) => syllableShown(ch, g));
    if (nowWon) {
      setWins((w) => w + 1);
      setPlays((p) => p + 1);
    } else if (nowWrong >= MAX_WRONG) setPlays((p) => p + 1);
  };

  const key = (j: string) => {
    const used = guessed.has(j);
    const hit = used && needed.has(j);
    return (
      <button key={j} className={`hm-key${used ? (hit ? " hit" : " miss") : ""}`} disabled={used || over} onClick={() => guess(j)}>
        {j}
      </button>
    );
  };

  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">
          {tr("분류")}{" "}<b>{item.cat}</b>
        </span>
        <span className="stat">
          {tr("남은 기회")}{" "}<b>{MAX_WRONG - wrong.length}</b> / {MAX_WRONG}
        </span>
        <span className="stat">
          {tr("전적")}{" "}<b>{wins}</b>{tr("승 {0}패", plays - wins)}
        </span>
      </div>

      <div className="panel hm-stage">
        <Figure wrong={wrong.length} />
        <div className="hm-word" aria-label={tr("낱말 맞히기 판")}>
          {[...item.word].map((ch, i) => {
            const shown = syllableShown(ch, guessed) || lost;
            const parts = decompose(ch) ?? [];
            return (
              <span key={i} className={`hm-ch${shown ? " on" : ""}${lost && !syllableShown(ch, guessed) ? " reveal" : ""}`}>
                {shown ? ch : <small>{parts.filter((p) => guessed.has(p)).join("") || " "}</small>}
              </span>
            );
          })}
        </div>
      </div>

      {over ? (
        <div className="result">
          <h2>{won ? tr("🎉 맞혔어요!") : tr("😭 아쉬워요")}</h2>
          <p style={{ fontSize: 22, fontWeight: 800, margin: "0 0 12px" }}>{tr("정답: {0}", item.word)}</p>
          <button className="btn primary" onClick={next}>
            {tr("다음 낱말")}
          </button>
        </div>
      ) : (
        <div className="stack">
          {ROWS.map((row, i) => (
            <div key={i} className="hm-keys">{row.map(key)}</div>
          ))}
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            {tr("자음과 모음을 하나씩 골라 보세요. 글자가 낱말에 들어 있으면 해당하는 칸이 채워지고(쌍자음·겹모음은 기본 글자 둘로 나눠 세요), 없으면 풍선이 하나씩 터져요.")}
          </p>
        </div>
      )}
    </div>
  );
}
