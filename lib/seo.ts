import type { Metadata } from "next";
import { getGame } from "./games";
import { GROUPS, GUIDES } from "./seoContent";
import { CATALOG } from "./catalog";

export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "미니게임 놀이터 – 무료 온라인 게임" };

export const SITE_NAME = "미니게임 놀이터";
export const SITE_TITLE = "미니게임 놀이터 – 설치 없는 무료게임·웹게임 90여 종 바로 하기";
export const SITE_DESCRIPTION =
  "무료게임을 설치·로그인 없이 바로 해 보세요. 지뢰찾기·체스·오목·스도쿠·솔리테어 카드게임, 추억의 플래시게임 같은 오락실 게임, 포트리스 스타일 포격전, 알까기·장기 같은 추억의 게임, 상식 퀴즈까지 90여 종 미니게임을 PC·모바일에서 즐길 수 있어요.";

/** 운영 도메인 (Cloudflare). 다른 주소로 바꿀 때만 빌드 환경 변수 NEXT_PUBLIC_SITE_URL 을 쓰세요. */
export const SITE_HOST = "minigame.jshowcase.com";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? `https://${SITE_HOST}`).replace(/\/$/, "");

/** 콘텐츠를 마지막으로 크게 고친 날 (sitemap lastmod, 구조화 데이터 dateModified). 게임·설명을 고치면 같이 바꿔 주세요. */
export const CONTENT_UPDATED = "2026-12-23";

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

/** 일반 페이지(소개·개인정보 등)용 메타데이터. og:url 이 홈으로 잘못 잡히지 않도록 페이지 주소를 직접 넣어요. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: SITE_NAME,
      url: path,
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: `${title} · ${SITE_NAME}`, description, images: [OG_IMAGE.url] },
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
  "테트리스",
  "벽돌깨기",
  "초성퀴즈",
  "틀린그림찾기",
  "스무고개",
  "행맨",
  "메모리 게임",
  "반응속도 테스트",
];

/** 게임별 검색 제목 (검색 결과에서 게임마다 다르게 보이도록 직접 지은 제목) */
export const SEO_TITLES: Record<string, string> = {
  words: "낱말 크로스 – 무료 한글 십자말풀이 퍼즐",
  reply: "딱 한마디 – 상황 속 대화 문해력 퀴즈",
  blocks: "블록 쌓기 – 무료 떨어지는 블록 퍼즐 게임 (999 스테이지)",
  strike: "숫자 스트라이크 – 무료 숫자야구 추리 게임",
  twenty: "스무고개 탐정 – 20번 안에 정체 맞히기 추리 게임",
  sudoku: "스도쿠 – 무료 온라인 스도쿠 게임 하기 (매번 새 퍼즐)",
  memory: "메모리카드 – 같은 그림 짝 맞추기 기억력 게임",
  flood: "색 채우기 – 판 전체를 한 색으로 만드는 퍼즐",
  choseong: "초성퀴즈 – 초성 보고 낱말 맞히기 무료 퀴즈",
  hangman: "행맨 – 한글 자음·모음으로 낱말 맞히기",
  spot: "틀린그림찾기 – 매번 새 그림에서 다른 곳 5군데 찾기",
  reaction: "반응속도 테스트 – 내 반응속도 ms 측정하기",
  shooter: "비행기 슈팅 – 보스·아이템 있는 무료 슈팅 게임",
  breakout: "벽돌깨기 – 무료 온라인 벽돌깨기 게임",
  gomoku: "오목 게임 – 컴퓨터와 두는 무료 온라인 오목 (설치 없음)",
  reversi: "리버시(오델로) – 컴퓨터와 대결하는 무료 보드게임",
};

// 새로 추가한 게임의 검색 제목
for (const c of CATALOG) SEO_TITLES[c.slug] = c.seoTitle;

/** 게임별 공유 카드 이미지 (scripts/make-og.py 로 만든 public/og/<slug>.png) */
export function ogImageFor(slug: string) {
  return `${SITE_URL}/og/${slug}.png`;
}

/** 게임 화면용 메타데이터: 제목·설명·키워드·대표 주소(canonical)·공유 카드를 한 번에 만들어요. */
export function gameMetadata(slug: string): Metadata {
  const g = getGame(slug);
  const group = GUIDES[g.slug] ? GROUPS[GUIDES[g.slug].group].title : "미니게임";
  const description = `${g.tagline}. ${g.variety}. 설치·가입 없이 PC·모바일에서 바로 하는 무료 ${group}, ${SITE_NAME}.`;
  const path = `/${g.slug}`;
  const title = SEO_TITLES[g.slug] ?? `${g.title} 무료 온라인 게임`;
  const image = { url: `/og/${g.slug}.png`, width: 1200, height: 630, alt: `${g.title} – ${g.tagline}` };
  return {
    title,
    description,
    keywords: [g.title, `${g.title} 게임`, `${g.title} 무료`, `${g.title} 온라인`, `${g.title} 하기`, group, ...BASE_KEYWORDS],
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: SITE_NAME,
      url: path,
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${title} · ${SITE_NAME}`, description, images: [image.url] },
  };
}
