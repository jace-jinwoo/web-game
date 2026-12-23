import { WORDS } from "./wordBank";
import { REPLY_QUESTIONS } from "./replyData";
import { STAGE_COUNT } from "./tetris";
import { TWENTY_TOTAL } from "./twentyData";
import { CHOSEONG_ITEMS } from "../src/games/choseong/data";
import { HANGMAN_WORDS } from "../src/games/hangman/data";
import { CATALOG } from "./catalog";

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
  {
    slug: "sudoku",
    title: "스도쿠",
    emoji: "🔢",
    tagline: "가로·세로·3×3 칸에 1~9를 겹치지 않게 채우는 숫자 퍼즐",
    howto: "칸을 누르고 숫자를 고르세요. 같은 줄·세로줄·굵은 네모 안에 같은 숫자가 둘 있으면 안 돼요.",
    variety: "매번 새로 만드는 퍼즐 · 정답은 항상 하나 · 3단계",
    color: "#4dabf7",
  },
  {
    slug: "memory",
    title: "메모리카드",
    emoji: "🃏",
    tagline: "카드를 뒤집어 같은 그림 짝을 찾는 기억력 게임",
    howto: "카드를 두 장씩 뒤집어 같은 그림이면 짝이 맞아요. 적은 시도로 모두 찾아보세요.",
    variety: "그림 20종 · 3단계 · 난이도별 최고 기록 저장",
    color: "#ff8fab",
  },
  {
    slug: "flood",
    title: "색 채우기",
    emoji: "🎨",
    tagline: "왼쪽 위에서 색을 번지게 해 판 전체를 한 색으로 통일하는 퍼즐",
    howto: "아래 색을 누르면 왼쪽 위와 이어진 영역이 그 색으로 바뀌어요. 정해진 횟수 안에 한 색으로 만드세요.",
    variety: "판마다 다른 배치 · 항상 풀 수 있는 횟수 제한 · 3단계",
    color: "#ff6b81",
  },
  {
    slug: "choseong",
    title: "초성퀴즈",
    emoji: "🔠",
    tagline: "초성만 보고 낱말을 맞히는 어휘력 퀴즈",
    howto: "ㄱㅇㅈ → 강아지 처럼 초성을 보고 정답을 입력하세요. 힌트를 쓰면 점수가 깎여요.",
    variety: `낱말 ${CHOSEONG_ITEMS.length}개 중 매번 새로운 10문제`,
    color: "#ffb347",
  },
  {
    slug: "hangman",
    title: "행맨",
    emoji: "🎈",
    tagline: "자음·모음을 하나씩 골라 숨은 낱말을 맞히는 글자 게임",
    howto: "자음과 모음을 골라 보세요. 낱말에 없는 글자를 7번 고르면 풍선이 모두 터져 게임이 끝나요.",
    variety: `낱말 ${HANGMAN_WORDS.length}개 · 분류 힌트 제공`,
    color: "#9d8cff",
  },
  {
    slug: "spot",
    title: "틀린그림찾기",
    emoji: "🔍",
    tagline: "두 그림을 비교해 다른 곳 5군데를 찾아내는 관찰력 게임",
    howto: "왼쪽과 오른쪽 그림에서 다른 곳을 클릭하세요. 실수는 5번까지만 허용돼요.",
    variety: "그림은 매번 새로 생성 · 힌트 제공",
    color: "#2ec4b6",
  },
  {
    slug: "reaction",
    title: "반응속도 테스트",
    emoji: "⚡",
    tagline: "화면이 초록색으로 바뀌는 순간 누르는 순발력 테스트",
    howto: "빨간 화면에서 기다리다가 초록색이 되면 최대한 빨리 누르세요. 5번 측정해 평균을 내요.",
    variety: "5회 평균 · 내 최고 기록 저장",
    color: "#3ddc97",
  },
  {
    slug: "shooter",
    title: "비행기 슈팅",
    emoji: "🚀",
    tagline: "쏟아지는 적을 피하고 격추하며 웨이브를 넘기는 아케이드 슈팅",
    howto: "마우스·터치·방향키로 이동하세요. 총알은 자동 발사예요. ⭐로 화력 강화, 5웨이브마다 보스!",
    variety: "무한 웨이브 · 적 4종 · 보스전 · 아이템",
    color: "#6c8cff",
  },
  {
    slug: "breakout",
    title: "벽돌깨기",
    emoji: "🧱",
    tagline: "패들로 공을 튕겨 벽돌을 모두 깨는 클래식 아케이드",
    howto: "마우스·터치·방향키로 패들을 움직이고, 화면을 누르거나 스페이스바로 공을 발사하세요.",
    variety: "레벨마다 달라지는 벽돌 배치 · 단단한 벽돌 · 점점 빨라져요",
    color: "#ff9f43",
  },
  {
    slug: "gomoku",
    title: "오목",
    emoji: "⚫",
    tagline: "컴퓨터와 겨루는 15×15 오목",
    howto: "가로·세로·대각선으로 돌 5개를 먼저 이으면 이겨요. 내가 흑, 컴퓨터가 백이에요.",
    variety: "선공·후공 선택 · 컴퓨터가 막고 공격해요",
    color: "#c9a66b",
  },
  {
    slug: "reversi",
    title: "리버시 (오델로)",
    emoji: "⚪",
    tagline: "상대 돌을 끼워 뒤집으며 판을 차지하는 8×8 전략 게임",
    howto: "점이 찍힌 칸에 돌을 두면 사이에 낀 상대 돌이 뒤집혀요. 마지막에 돌이 많은 쪽이 이겨요.",
    variety: "컴퓨터 난이도 3단계",
    color: "#38b6a8",
  },
]; 

// 새로 추가한 게임들 (lib/catalog)
GAMES.push(
  ...CATALOG.map((c) => ({ slug: c.slug, title: c.title, emoji: c.emoji, tagline: c.tagline, howto: c.howto, variety: c.variety, color: c.color })),
);

export function getGame(slug: string): GameMeta {
  const g = GAMES.find((x) => x.slug === slug);
  if (!g) throw new Error(`Unknown game: ${slug}`);
  return g;
}
