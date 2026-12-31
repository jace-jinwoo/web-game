/**
 * 퀴즈 데이터를 4지선다 문제로 만들어요. 서버(설명 글의 예시 문제)와 브라우저(게임)에서 함께 써요.
 */
import { josa } from "../../lib/josa";
import { CAPITAL_NOTES, COUNTRIES, REGION_NAME, type Region } from "./sets/countries";
import { ANTONYMS, ENGLISH, IDIOMS, LOANWORDS, PROVERBS, SPELLING } from "./sets/words";
import * as TR from "./sets/trivia";
import { EMOJI } from "./sets/emoji";

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
/** 한글 글자를 초성으로 바꿔요 (띄어쓰기·기호는 그대로) */
export function choseong(s: string) {
  return [...s].map((ch) => {
    const c = ch.charCodeAt(0) - 0xac00;
    return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch;
  }).join("");
}

export type Q = { q: string; a: string; opts: string[]; x?: string };

/** 정답과 겹치지 않는 오답을 pool 에서 n개 골라요 (항상 같은 결과가 나오도록 문제마다 고정된 순서로) */
export function pick(pool: string[], answer: string, n: number, seed: number): string[] {
  const uniq = [...new Set(pool.filter((p) => p !== answer))];
  const out: string[] = [];
  for (let k = 0; k < uniq.length && out.length < n; k++) {
    const v = uniq[(seed + k * 7) % uniq.length];
    if (!out.includes(v)) out.push(v);
  }
  for (const v of uniq) if (out.length < n && !out.includes(v)) out.push(v);
  return out;
}

const fromT = (rows: TR.T[]): Q[] => rows.map(([q, a, w1, w2, w3, x]) => ({ q, a, opts: [a, w1, w2, w3], x }));

function capitals(regions: Region[] | null): Q[] {
  const list = COUNTRIES.filter((c) => !regions || regions.includes(c[2]));
  return list.map(([name, cap, region], i) => {
    const pool = COUNTRIES.filter((c) => c[2] === region).map((c) => c[1]);
    return { q: `${name}의 수도는?`, a: cap, opts: [cap, ...pick(pool, cap, 3, i * 5 + 3)], x: CAPITAL_NOTES[name] };
  });
}

export const SETS: Record<string, () => Q[]> = {
  "capital-asia": () => capitals(["asia"]),
  "capital-europe": () => capitals(["europe"]),
  "capital-africa": () => capitals(["africa"]),
  "capital-americas": () => capitals(["na", "sa", "oceania"]),
  "capital-world": () => capitals(null),
  "capital-reverse": () =>
    COUNTRIES.map(([name, cap, region], i) => {
      const pool = COUNTRIES.filter((c) => c[2] === region).map((c) => c[0]);
      return { q: `수도가 '${cap}'인 나라는?`, a: name, opts: [name, ...pick(pool, name, 3, i * 3 + 1)], x: CAPITAL_NOTES[name] };
    }),
  "continent-quiz": () =>
    COUNTRIES.map(([name, , region], i) => {
      const a = REGION_NAME[region];
      return { q: `${josa(name, "은/는")} 어느 대륙에 있을까요?`, a, opts: [a, ...pick(Object.values(REGION_NAME), a, 3, i)] };
    }),
  "idiom-meaning": () =>
    IDIOMS.map(([w, m], i) => ({ q: `'${w}'의 뜻은?`, a: m, opts: [m, ...pick(IDIOMS.map((x) => x[1]), m, 3, i * 4 + 1)] })),
  "idiom-word": () =>
    IDIOMS.map(([w, m], i) => ({ q: `"${m}"${m.endsWith("음") || m.endsWith("함") ? "을" : "을(를)"} 뜻하는 사자성어는?`, a: w, opts: [w, ...pick(IDIOMS.map((x) => x[0]), w, 3, i * 4 + 2)], x: `${w}: ${m}` })),
  proverb: () =>
    PROVERBS.map(([front, back, mean], i) => ({
      q: `"${front} ______" 빈칸에 들어갈 말은?`,
      a: back,
      opts: [back, ...pick(PROVERBS.map((x) => x[1]), back, 3, i * 3 + 2)],
      x: `${front} ${back}: ${mean}`,
    })),
  antonym: () =>
    ANTONYMS.map(([w, o], i) => {
      const sameKind = ANTONYMS.filter((x) => x[1].endsWith("다") === o.endsWith("다")).map((x) => x[1]);
      return { q: `'${w}'의 반대말은?`, a: o, opts: [o, ...pick(sameKind, o, 3, i * 5 + 1)] };
    }),
  spelling: () => SPELLING.map(([ok, ng]) => ({ q: "맞춤법이 바른 것은?", a: ok, opts: [ok, ...ng], x: `바른 표기: ${ok}` })),
  loanword: () => LOANWORDS.map(([ok, ng]) => ({ q: "외래어 표기가 바른 것은?", a: ok, opts: [ok, ...ng], x: `바른 표기: ${ok}` })),
  "english-ko": () =>
    ENGLISH.map(([en, ko], i) => ({ q: `'${en}'의 뜻은?`, a: ko, opts: [ko, ...pick(ENGLISH.map((x) => x[1]), ko, 3, i * 3 + 1)] })),
  "english-en": () =>
    ENGLISH.map(([en, ko], i) => ({ q: `'${ko}'${/[a-z]$/i.test(ko) ? "을(를)" : josa(ko, "을/를").slice(ko.length)} 영어로 하면?`, a: en, opts: [en, ...pick(ENGLISH.map((x) => x[0]), en, 3, i * 3 + 2)] })),
  "general-quiz": () => fromT(TR.GENERAL),
  "science-quiz": () => fromT(TR.SCIENCE),
  "korean-history": () => fromT(TR.KOREAN_HISTORY),
  "world-history": () => fromT(TR.WORLD_HISTORY),
  "animal-quiz": () => fromT(TR.ANIMALS),
  "space-quiz": () => fromT(TR.SPACE),
  "body-quiz": () => fromT(TR.BODY),
  "nonsense-quiz": () => fromT(TR.NONSENSE),
  "korea-geo": () => fromT(TR.KOREA_GEO),
  "it-quiz": () => fromT(TR.IT),
  "food-quiz": () => fromT(TR.FOOD),
  "sports-quiz": () => fromT(TR.SPORTS),
  "choseong-idiom": () =>
    IDIOMS.map(([w, m], i) => ({ q: `초성 '${choseong(w)}' — 뜻: ${m}`, a: w, opts: [w, ...pick(IDIOMS.filter((x) => x[0].length === w.length).map((x) => x[0]), w, 3, i * 5 + 2)], x: `${w}: ${m}` })),
  "choseong-proverb": () =>
    PROVERBS.map(([front, back, mean], i) => ({ q: `"${front} ${choseong(back)}"`, a: back, opts: [back, ...pick(PROVERBS.map((x) => x[1]), back, 3, i * 3 + 1)], x: `${front} ${back}: ${mean}` })),
  "choseong-country": () =>
    COUNTRIES.map(([name, , region], i) => {
      const pool = COUNTRIES.filter((c) => c[2] === region && choseong(c[0]) !== choseong(name)).map((c) => c[0]);
      return { q: `초성 '${choseong(name)}' — ${REGION_NAME[region]}의 나라는?`, a: name, opts: [name, ...pick(pool, name, 3, i * 7 + 2)] };
    }),
  "choseong-capital": () =>
    COUNTRIES.map(([name, cap, region], i) => {
      const pool = COUNTRIES.filter((c) => c[2] === region && choseong(c[1]) !== choseong(cap)).map((c) => c[1]);
      return { q: `초성 '${choseong(cap)}' — ${REGION_NAME[region]}의 어느 수도일까요?`, a: cap, opts: [cap, ...pick(pool, cap, 3, i * 5 + 4)], x: `${name}의 수도예요.` };
    }),
  "emoji-quiz": () => EMOJI.map(([e, a, w1, w2, w3, x]) => ({ q: `${e} 이모지가 나타내는 것은?`, a, opts: [a, w1, w2, w3], x })),
};

export function buildSet(id: string): Q[] {
  const f = SETS[id];
  if (!f) throw new Error(`Unknown quiz set: ${id}`);
  return f();
}
