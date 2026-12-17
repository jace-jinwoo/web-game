/**
 * 새로 추가하는 게임의 메타정보 + 설명 글을 한 곳에 모아요.
 * 홈 목록·검색 제목·설명·구조화 데이터·sitemap·llms.txt 가 모두 여기서 자동으로 만들어져요.
 * 실제 게임 동작과 다른 내용을 쓰지 않도록, 게임을 고치면 이 글도 함께 확인해 주세요.
 */
export type Group = "puzzle" | "word" | "arcade" | "board" | "brain" | "quiz" | "snack" | "survival" | "fortress";

export type CatalogEntry = {
  slug: string;
  title: string;
  emoji: string;
  color: string;
  group: Group;
  /** 한 줄 소개 (홈 카드·검색 설명 앞부분) */
  tagline: string;
  /** 게임 화면 위 짧은 조작 안내 */
  howto: string;
  /** 얼마나 다양한 내용이 준비돼 있는지 */
  variety: string;
  /** 검색 결과 제목 (사이트 이름 앞부분) */
  seoTitle: string;
  intro: string;
  steps: string[];
  tips: string[];
  faq: [string, string][];
  controls: { pc: string[]; mobile: string[] };
  background: string[];
  goodFor: string;
  related?: string[];
  /** 퀴즈 예시 문제 (설명 글에 보여 줘요) */
  samples?: [string, string][];
};
