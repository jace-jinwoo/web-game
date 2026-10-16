import { WORDS } from "./wordBank";
import { REPLY_QUESTIONS } from "./replyData";
import { STAGE_COUNT } from "./tetris";
import { TWENTY_TOTAL } from "./twentyData";

export type GameMeta = {
  slug: string;
  title: string;
  emoji: string;
  tagline: string;
  howto: string;
  /** 얼마나 다양한 내용이 준비돼 있는지 보여주는 한 줄 */
  variety: string;
  color: string;
};

export const GAMES: GameMeta[] = [
  {
    slug: "words",
    title: "낱말 크로스",
    emoji: "🔤",
    tagline: "가로·세로 힌트로 낱말 칸을 채우는 어휘력 퍼즐",
    howto: "힌트를 고르고 정답을 입력하면 칸이 채워져요. 겹치는 글자가 다음 단어의 단서가 됩니다.",
    variety: `낱말 ${WORDS.length}개로 매번 새 퍼즐을 만들어요`,
    color: "#ff7a59",
  },
  {
    slug: "reply",
    title: "딱 한마디",
    emoji: "💬",
    tagline: "상황을 읽고 대화 속 빈칸에 꼭 맞는 말을 고르는 문해력 퀴즈",
    howto: "짧은 상황과 대화를 읽고, 빈칸에 들어갈 가장 알맞은 말을 골라 보세요. (총 5문제)",
    variety: `상황 ${REPLY_QUESTIONS.length}개 중 매번 새로운 5문제`,
    color: "#7c9cff",
  },
  {
    slug: "blocks",
    title: "블록 쌓기",
    emoji: "🧱",
    tagline: "떨어지는 블록을 맞춰 한 줄씩 지우는 클래식 퍼즐",
    howto: "방향키로 이동·회전, 스페이스바로 한 번에 내리기. 모바일은 아래 버튼을 쓰세요.",
    variety: `스테이지 ${STAGE_COUNT}개 · 10가지 색상 테마`,
    color: "#38d39f",
  },
  {
    slug: "strike",
    title: "숫자 스트라이크",
    emoji: "⚾",
    tagline: "숨겨진 숫자를 스트라이크·볼 힌트로 추리하는 두뇌 게임",
    howto: "자릿수를 고르면 컴퓨터가 숫자를 정해요. 자리까지 맞으면 S, 숫자만 맞으면 B예요.",
    variety: "숫자 조합 720 ~ 30,240가지",
    color: "#ffd166",
  },
  {
    slug: "twenty",
    title: "스무고개 탐정",
    emoji: "🕵️",
    tagline: "질문과 추리로 20번 안에 정체를 밝혀내는 게임",
    howto: "질문과 정답 시도를 합쳐 20번 안에 비밀 정체를 맞혀 보세요.",
    variety: `정체 ${TWENTY_TOTAL}개 · 주제 4개`,
    color: "#c77dff",
  },
];

export function getGame(slug: string): GameMeta {
  const g = GAMES.find((x) => x.slug === slug);
  if (!g) throw new Error(`Unknown game: ${slug}`);
  return g;
}
