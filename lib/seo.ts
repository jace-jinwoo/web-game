import type { Metadata } from "next";
import { GAMES, getGame } from "./games";
import { GROUPS, GUIDES } from "./seoContent";
import { CATALOG } from "./catalog";
import { LANGS, altPath, type Lang } from "./i18n/lang";

export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "미니게임 놀이터 – 무료 온라인 게임" };

export const SITE_NAME = "미니게임 놀이터";
/** 게임 수는 여기 한 곳에서 세어 제목·설명·본문이 늘 같아요 */
export const GAME_COUNT = `${GAMES.length}종`;
export const SITE_TITLE = `${SITE_NAME} - 설치 없이 바로 하는 무료 웹게임 ${GAME_COUNT}`;
export const SITE_DESCRIPTION = `${SITE_NAME}는 설치와 가입 없이 브라우저에서 바로 하는 무료 웹게임 ${GAME_COUNT}을 모은 곳이에요. 지뢰찾기, 오목, 알까기부터 상식 퀴즈까지 PC와 휴대폰에서 즐길 수 있어요.`;

/** 페이지 제목에 사이트 이름 붙이기: '이름 - 검색어, 미니게임 놀이터' / 검색어가 없으면 '이름 - 미니게임 놀이터' */
export const withSite = (title: string) => `${title}${title.includes(" - ") ? ", " : " - "}${SITE_NAME}`;

/** 운영 도메인 (Cloudflare). 다른 주소로 바꿀 때만 빌드 환경 변수 NEXT_PUBLIC_SITE_URL 을 쓰세요. */
export const SITE_HOST = "minigame.jshowcase.com";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? `https://${SITE_HOST}`).replace(/\/$/, "");

/** 콘텐츠를 마지막으로 크게 고친 날 (sitemap lastmod, 구조화 데이터 dateModified). 게임·설명을 고치면 같이 바꿔 주세요. */
export const CONTENT_UPDATED = "2026-12-31";

/** 운영 배포인지 여부. 검색 노출을 막아야 하는 시험 빌드에서만 NEXT_PUBLIC_NOINDEX=1 로 빌드해요. */
export const IS_PRODUCTION = process.env.NEXT_PUBLIC_NOINDEX !== "1";

/** IndexNow 키 (public/<키>.txt 와 같아야 해요). 네이버·Bing 등에 새 주소를 바로 알릴 때 써요. */
export const INDEXNOW_KEY = "2a4c684dcacc51947704f81042803d4f";

/** 공개 문의 이메일 (빌드 환경 변수 NEXT_PUBLIC_CONTACT_EMAIL 로 바꿀 수 있어요) */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "your.jmarketer@gmail.com";

/** Cloudflare Web Analytics 토큰 (쿠키 없는 방문 통계). 공개용 값이라 코드에 둬도 돼요. 비어 있으면 넣지 않아요. */
export const CF_BEACON_TOKEN = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN ?? "";
/** 운영 정책 시행일 */
export const POLICY_DATE = "2026-12-18";
/** 개인정보처리방침 시행일 (약관과 따로 관리) */
export const PRIVACY_DATE = "2026-12-30";

/** 사이트를 만든 사람 (소개 글·필자·제작자 표기) */
export const AUTHOR = "Jace";

/** 법적 운영 주체 (푸터 사업자 정보·저작권·약관·개인정보처리방침·구조화 데이터 Organization) */
export const COMPANY = {
  name: "히든히어",
  /** 대표자명: 사업자 정보·법적 고지 영역에만 표기 (본문 제작자 표기는 AUTHOR) */
  ceo: "박진우",
  bizNo: "510-07-15090",
  phone: "010-5217-8664",
  email: CONTACT_EMAIL,
  copyright: "© 2026 히든히어. All rights reserved.",
};

/** 사이트 운영 주체 (구조화 데이터 publisher, E-E-A-T 신호) */
export const PUBLISHER = {
  name: COMPANY.name,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
};

/**
 * 검색엔진 소유 확인 코드. 네이버 서치어드바이저·빙 웹마스터 도구에서 받은 값을
 * 빌드 환경 변수 NEXT_PUBLIC_NAVER_VERIFICATION / NEXT_PUBLIC_BING_VERIFICATION 에 넣으면 메타 태그가 생겨요.
 */
export const EXTRA_VERIFICATION: Record<string, string> = Object.fromEntries(
  [
    ["naver-site-verification", process.env.NEXT_PUBLIC_NAVER_VERIFICATION],
    ["msvalidate.01", process.env.NEXT_PUBLIC_BING_VERIFICATION],
  ].filter((e): e is [string, string] => Boolean(e[1])),
);

/** 같은 화면의 다른 언어 주소 (hreflang). 번역이 없는 언어는 빼고, 한국어만 있으면 아예 넣지 않아요. 그 밖의 언어 이용자(x-default)는 영어로 안내해요 */
export function hreflang(path: string): Record<string, string> | undefined {
  const all = LANGS.map((l) => [l.html, altPath(l.key, path)] as const).filter((e): e is readonly [string, string] => e[1] !== null);
  if (all.length < 2) return undefined;
  const map = Object.fromEntries(all);
  return { ...map, "x-default": map.en ?? map.ko };
}

/** 일반 페이지(소개·개인정보 등)용 메타데이터. og:url 이 홈으로 잘못 잡히지 않도록 페이지 주소를 직접 넣어요. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title: { absolute: withSite(title) },
    description,
    alternates: { canonical: path, languages: hreflang(path) },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: SITE_NAME,
      url: path,
      title: withSite(title),
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: withSite(title), description, images: [OG_IMAGE.url] },
  };
}

/** 검색어로 노려볼 공통 키워드 */
export const BASE_KEYWORDS = [
  "무료게임",
  "무료 게임 사이트",
  "게임하기",
  "게임 사이트",
  "온라인게임",
  "플래시게임",
  "고전게임",
  "카드게임",
  "미니게임",
  "미니게임 사이트",
  "미니게임 사이트 추천",
  "무료 미니게임",
  "웹게임 사이트",
  "놀이터",
  "미니게임 놀이터",
  "온라인 게임",
  "무료 게임",
  "웹 게임",
  "웹게임",
  "브라우저 게임",
  "설치 없는 게임",
  "심심할 때 하는 게임",
  "간단한 게임",
  "모바일 게임",
];

export const SITE_KEYWORDS = [
  ...BASE_KEYWORDS,
  "스도쿠",
  "오목",
  "오델로",
  "리버시",
  "벽돌깨기",
  "초성퀴즈",
  "틀린그림찾기",
  "스무고개",
  "행맨",
  "메모리 게임",
  "반응속도 테스트",
];

/**
 * 게임별 검색어: 사람들이 검색창에 칠 만한 말 (게임마다 다르게).
 * 제목은 '게임 이름 - 검색어, 미니게임 놀이터' 순서로 만들어요. 다른 게임·방송의 상표를 빌린 표현은 쓰지 않아요.
 */
export const SEARCH_WORDS: Record<string, string> = {
  words: "가로세로 낱말 퍼즐 무료 십자말풀이",
  reply: "대화로 푸는 문해력 퀴즈",
  blocks: "줄을 채워 지우는 낙하 블록 퍼즐",
  strike: "혼자 하는 숫자야구 게임",
  twenty: "20번 질문으로 맞히는 온라인 스무고개",
  sudoku: "무료 스도쿠 하기, 쉬움부터 어려움까지",
  memory: "같은 그림 찾기 기억력 게임",
  flood: "한 색으로 물들이는 컬러 퍼즐",
  choseong: "초성 보고 단어 맞히기 게임",
  hangman: "한글 단어 맞히기 게임",
  spot: "다른 그림 찾기 무료 게임",
  reaction: "내 반응속도 측정 (ms)",
  shooter: "보스전 있는 비행기 게임",
  breakout: "무료 벽돌깨기 게임 하기",
  gomoku: "컴퓨터와 두는 무료 온라인 오목",
  reversi: "컴퓨터와 두는 돌 뒤집기 보드게임",
};
// 카탈로그 게임의 검색어는 lib/catalog/*.ts 의 seoTitle 에 있어요
for (const c of CATALOG) SEARCH_WORDS[c.slug] = c.seoTitle;

/** 화면 이름에 상표가 들어간 게임은 검색 제목에서 이 이름을 써요 */
const META_NAME: Record<string, string> = { game31: "31 게임", "connect-four": "사목" };

/** 게임별 공유 카드 이미지 (scripts/make-og.py 로 만든 public/og/<slug>.png) */
export function ogImageFor(slug: string, lang: Lang = "ko") {
  return `${SITE_URL}/og/${lang === "ko" ? "" : `${lang}/`}${slug}.png`;
}

/** 문장 끝에 마침표가 없으면 붙여요 */
const sentence = (t: string) => (/[.!?)]$/.test(t) ? t : `${t}.`);

/** 게임 화면용 메타데이터: 제목·설명·키워드·대표 주소(canonical)·공유 카드를 한 번에 만들어요. */
export function gameMetadata(slug: string): Metadata {
  const g = getGame(slug);
  const group = GUIDES[g.slug] ? GROUPS[GUIDES[g.slug].group].title : "미니게임";
  // 퀴즈는 하는 방법이 모두 같아서, 퀴즈마다 다른 소개 글의 첫 문장을 써요
  const how = GUIDES[g.slug]?.group === "quiz" ? GUIDES[g.slug].intro.split(/(?<=[.!?])\s/)[0] : g.howto;
  const description = `${sentence(g.tagline)} ${sentence(how)} 설치 없이 무료로 바로 해 보세요.`;
  const path = `/${g.slug}`;
  const name = META_NAME[g.slug] ?? g.title;
  const title = withSite(`${name} - ${SEARCH_WORDS[g.slug]}`);
  const image = { url: `/og/${g.slug}.png`, width: 1200, height: 630, alt: `${g.title} – ${g.tagline}` };
  return {
    title: { absolute: title },
    description,
    keywords: [name, `${name} 게임`, `${name} 무료`, `${name} 온라인`, `${name} 하기`, group, ...BASE_KEYWORDS],
    alternates: { canonical: path, languages: hreflang(path) },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
