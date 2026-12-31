/**
 * 게임 안 문구 번역. 코드에는 한국어 문장을 그대로 두고, 영어·일본어는 언어 파일(lib/i18n/game.*.ts)에서 같은 문장을 찾아 바꿔요.
 * - tr("남은 칸 {0}개", n) 처럼 값이 들어갈 자리는 {0}, {1} 로 적어요.
 * - 한국어이거나 번역이 없으면 한국어 문장이 그대로 나와요.
 * - 언어 파일은 게임을 불러오기 직전에 한 번 채워요(components/GameLoader.tsx). 서버·테스트에서는 늘 한국어예요.
 */
import { one } from "./i18n/lang";

type Arg = string | number | boolean | null | undefined;
let dict: Record<string, string> | null = null;

export function setDict(d: Record<string, string> | null) {
  dict = d;
}
export function tr(ko: string, ...args: Arg[]): string {
  let s = ko;
  if (dict && ko) {
    const v = dict[ko];
    if (v !== undefined) s = v;
    else if (typeof window !== "undefined") ((window as unknown as { __noTr?: Set<string> }).__noTr ??= new Set()).add(ko);
  }
  if (!args.length) return s;
  const out = s.replace(/\{(\d)\}/g, (_, i) => { const a = args[Number(i)]; return a === null || a === undefined || typeof a === "boolean" ? "" : String(a); });
  return words?.lang === "en" ? one(out) : out;
}

export type Lang = "ko" | "en" | "ja";
/** 언어마다 아예 다른 낱말을 쓰는 게임의 자료 (행맨·산성비 타자). 한국어는 게임 안의 자료를 그대로 써요. */
export type WordPack = { lang: Lang; hangman: { cat: string; word: string }[]; keys: string[][]; typing: string[] };
let words: WordPack | null = null;
export const setWords = (w: WordPack | null) => void (words = w);
export const wordPack = () => words;
export const gameLang = (): Lang => words?.lang ?? "ko";
/** 뜻이 헷갈릴 수 있는 낱말(예: 스무고개의 '말')은 앞에 구분표를 붙여 찾아요 */
export const trk = (tag: string, ko: string) => dict?.[`${tag}:${ko}`] ?? ko;
