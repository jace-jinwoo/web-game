/** 받침에 따라 조사를 붙여요. josa("서울", "은/는") → "서울은" */
export function josa(word: string, pair: "은/는" | "이/가" | "을/를" | "과/와" | "으로/로"): string {
  const ch = word.trim().slice(-1);
  const code = ch.charCodeAt(0) - 0xac00;
  let hasFinal: boolean;
  if (code >= 0 && code <= 11171) {
    const fin = code % 28;
    hasFinal = fin !== 0;
    if (pair === "으로/로" && fin === 8) hasFinal = false; // ㄹ 받침 + 로
  } else {
    // 영문·숫자: 대략 발음 기준 (자주 쓰는 경우만)
    hasFinal = /[136780lmnLMN]$/.test(ch);
  }
  const [a, b] = pair.split("/");
  return word + (hasFinal ? a : b);
}
