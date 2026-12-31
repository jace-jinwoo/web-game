/**
 * 영어·일본어 퀴즈 문제 만들기. 문제를 섞고 채점하는 화면은 한국어와 같은 QuizGame 을 쓰고, 자료만 언어별로 달라요.
 */
import { pick, type Q } from "./build";
import { ENGLISH } from "./sets/words";

type Sets = typeof import("./sets/ja") | typeof import("./sets/en");
const rows = (raw: string) => raw.trim().split("\n").filter(Boolean).map((l) => l.trim().split("|"));
const REGIONS: Record<string, string[] | null> = {
  "capital-asia": ["asia"], "capital-europe": ["europe"], "capital-africa": ["africa"], "capital-americas": ["na", "sa", "oceania"], "capital-world": null,
};

export function buildFrom(id: string, d: Sets): Q[] {
  const { T } = d;
  if (d.TRIVIA[id]) return rows(d.TRIVIA[id]).map(([q, a, w1, w2, w3, x]) => ({ q, a, opts: [a, w1, w2, w3], x }));
  if (id in REGIONS)
    return d.COUNTRIES.filter((c) => !REGIONS[id] || REGIONS[id]!.includes(c[2])).map(([n, cap, r], i) => ({
      q: T.capital(n), a: cap, opts: [cap, ...pick(d.COUNTRIES.filter((c) => c[2] === r).map((c) => c[1]), cap, 3, i * 5 + 3)], x: d.NOTES[n],
    }));
  switch (id) {
    case "capital-reverse":
      return d.COUNTRIES.map(([n, cap, r], i) => ({ q: T.reverse(cap), a: n, opts: [n, ...pick(d.COUNTRIES.filter((c) => c[2] === r).map((c) => c[0]), n, 3, i * 3 + 1)], x: d.NOTES[n] }));
    case "continent-quiz":
      return d.COUNTRIES.map(([n, , r], i) => ({ q: T.continent(n), a: T.continents[r], opts: [T.continents[r], ...pick(Object.values(T.continents), T.continents[r], 3, i)] }));
    case "proverb": {
      const p = rows(d.PROVERBS);
      const sep = d.T.right("a") === "a" ? "" : " ";
      return p.map(([f, b, m], i) => ({ q: T.proverb(f), a: b, opts: [b, ...pick(p.map((x) => x[1]), b, 3, i * 3 + 2)], x: `${f}${sep}${b}: ${m}` }));
    }
    case "antonym": {
      const p = rows(d.ANTONYMS);
      return p.map(([w, o], i) => ({ q: T.antonym(w), a: o, opts: [o, ...pick(p.map((x) => x[1]), o, 3, i * 5 + 1)] }));
    }
    case "spelling":
      return rows(d.SPELLING).map(([ok, ...ng]) => ({ q: T.spelling, a: ok, opts: [ok, ...ng], x: T.right(ok) }));
    case "idiom-meaning":
    case "idiom-word": {
      const p = rows(d.IDIOMS);
      return id === "idiom-meaning"
        ? p.map(([w, m], i) => ({ q: T.idiom(w), a: m, opts: [m, ...pick(p.map((x) => x[1]), m, 3, i * 4 + 1)] }))
        : p.map(([w, m], i) => ({ q: T.idiomWord(m), a: w, opts: [w, ...pick(p.map((x) => x[0]), w, 3, i * 4 + 2)], x: `${w}: ${m}` }));
    }
    case "english-ko":
    case "english-en": {
      const p = ENGLISH.map(([en, ko], i) => [ko.replace(/\(.*\)/, ""), d.MEANING ? d.MEANING[i] : en]);
      return id === "english-ko"
        ? p.map(([k, m], i) => ({ q: T.meaning(k), a: m, opts: [m, ...pick(p.map((x) => x[1]), m, 3, i * 3 + 1)] }))
        : p.map(([k, m], i) => ({ q: T.word(m), a: k, opts: [k, ...pick(p.map((x) => x[0]), k, 3, i * 3 + 2)] }));
    }
  }
  throw new Error(`Unknown quiz set: ${id}`);
}

export async function buildIntlSet(id: string, lang: "en" | "ja"): Promise<Q[]> {
  return buildFrom(id, lang === "en" ? await import("./sets/en") : await import("./sets/ja"));
}
