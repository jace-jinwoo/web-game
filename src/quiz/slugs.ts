/** 퀴즈 엔진으로 도는 게임 (브라우저 번들에 데이터가 섞이지 않도록 이름만 따로 둬요) */
export const QUIZ_SLUGS = new Set([
  "capital-world", "idiom-meaning", "proverb", "antonym", "spelling", "english-ko",
  "general-quiz", "science-quiz", "korean-history", "world-history", "nonsense-quiz", "korea-geo", "emoji-quiz",
]);

/** 한 퀴즈 안에서 고르는 주제: [문제 묶음 이름(build.ts 의 SETS), 보여 줄 이름]. 첫 번째가 기본 주제예요. */
export const QUIZ_TOPICS: Record<string, [string, string][]> = {
  "capital-world": [
    ["capital-world", "전 세계"], ["capital-asia", "아시아"], ["capital-europe", "유럽"], ["capital-africa", "아프리카"], ["capital-americas", "아메리카·오세아니아"],
    ["capital-reverse", "수도→나라"], ["continent-quiz", "어느 대륙?"], ["choseong-country", "나라 초성"], ["choseong-capital", "수도 초성"],
  ],
  "idiom-meaning": [["idiom-meaning", "뜻 맞히기"], ["idiom-word", "성어 맞히기"], ["choseong-idiom", "초성 힌트"]],
  proverb: [["proverb", "빈칸 채우기"], ["choseong-proverb", "초성 힌트"]],
  spelling: [["spelling", "맞춤법"], ["loanword", "외래어 표기"]],
  "english-ko": [["english-ko", "영어→한국어"], ["english-en", "한국어→영어"]],
  "general-quiz": [["general-quiz", "종합"], ["food-quiz", "음식"], ["sports-quiz", "스포츠"], ["it-quiz", "컴퓨터·IT"]],
  "science-quiz": [["science-quiz", "종합"], ["animal-quiz", "동물"], ["space-quiz", "우주"], ["body-quiz", "우리 몸"]],
};

/** 영어·일본어에 없는 주제: 초성 힌트는 한글로만 풀 수 있어요 */
export const topicsFor = (slug: string, lang: string) => {
  const t = QUIZ_TOPICS[slug];
  if (lang === "ko" || !t) return t;
  const left = t.filter(([id]) => !id.startsWith("choseong") && !(id === "loanword"));
  return left.length > 1 ? left : undefined;
};
