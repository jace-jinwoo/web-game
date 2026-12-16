import type { Metadata } from "next";
import { getGame } from "./games";
import { GROUPS, GUIDES } from "./seoContent";

export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "미니게임 놀이터 – 무료 온라인 게임" };

export const SITE_NAME = "미니게임 놀이터";
export const SITE_TITLE = "미니게임 놀이터 – 무료 온라인 게임";
export const SITE_DESCRIPTION =
  "설치·가입 없이 바로 즐기는 무료 온라인 미니게임 16종. 스도쿠, 오목, 리버시, 블록 쌓기, 벽돌깨기, 초성퀴즈 등을 PC·모바일에서 즐겨 보세요.";

/** 운영 도메인 (Vercel). 다른 주소로 바꿀 때만 Vercel 환경 변수 NEXT_PUBLIC_SITE_URL 을 쓰세요. */
export const SITE_HOST = "minigame.jshowcase.com";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? `https://${SITE_HOST}`).replace(/\/$/, "");

/** 콘텐츠를 마지막으로 크게 고친 날 (sitemap lastmod, 구조화 데이터 dateModified). 게임·설명을 고치면 같이 바꿔 주세요. */
export const CONTENT_UPDATED = "2026-12-15";

/**
 * 운영(프로덕션) 배포인지 여부. Vercel은 빌드 때 VERCEL_ENV(production / preview / development)를 넣어 줘요.
 * 미리보기 주소가 검색에 색인돼 중복 페이지가 되는 걸 막는 데 써요.
 */
export const IS_PRODUCTION = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;

/** IndexNow 키 (public/<키>.txt 와 같아야 해요). 네이버·Bing 등에 새 주소를 바로 알릴 때 써요. */
export const INDEXNOW_KEY = "2a4c684dcacc51947704f81042803d4f";

/** 사이트 운영 주체 (구조화 데이터 publisher, E-E-A-T 신호) */
export const PUBLISHER = {
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  sameAs: ["https://github.com/jace-jinwoo/web-game"],
};

/**
 * 검색엔진 소유 확인 코드. 네이버 서치어드바이저·빙 웹마스터 도구에서 받은 값을
 * Vercel 환경 변수 NEXT_PUBLIC_NAVER_VERIFICATION / NEXT_PUBLIC_BING_VERIFICATION 에 넣으면 메타 태그가 생겨요.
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
  "미니게임",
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

/** 게임 화면용 메타데이터: 제목·설명·키워드·대표 주소(canonical)·공유 카드를 한 번에 만들어요. */
export function gameMetadata(slug: string): Metadata {
  const g = getGame(slug);
  const group = GUIDES[g.slug] ? GROUPS[GUIDES[g.slug].group].title : "미니게임";
  const description = `${g.tagline}. ${g.variety}. 설치·가입 없이 PC·모바일에서 바로 하는 무료 ${group}, ${SITE_NAME}.`;
  const path = `/${g.slug}`;
  const title = `${g.title} 무료 온라인 게임 – 설치 없이 바로 하기`;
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
      title: `${g.title} · ${SITE_NAME}`,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: `${g.title} · ${SITE_NAME}`, description, images: [OG_IMAGE.url] },
  };
}
