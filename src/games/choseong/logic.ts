import { CHOSEONG_ITEMS, type ChoseongItem } from "./data";

const CHO = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

/** 한글 음절의 초성 하나. 한글이 아니면 그대로 돌려줘요. */
export function choseongOf(ch: string): string {
  const code = ch.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return ch;
  return CHO[Math.floor(code / 588)];
}

export const toChoseong = (word: string) => [...word].map(choseongOf).join("");

/** 정답이거나, 같은 분류에서 초성이 똑같은 다른 낱말이면 맞는 것으로 쳐요. */
export function isCorrect(item: ChoseongItem, guess: string): boolean {
  const g = guess.replace(/\s/g, "");
  if (!g) return false;
  if (g === item.answer) return true;
  const cho = toChoseong(item.answer);
  return CHOSEONG_ITEMS.some((w) => w.answer === g && w.cat === item.cat && toChoseong(g) === cho);
}
