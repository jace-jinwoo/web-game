import type { Metadata } from "next";
import { getGame } from "./games";

export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "미니게임 놀이터 – 무료 온라인 게임" };

export const SITE_NAME = "미니게임 놀이터";
export const SITE_TITLE = "미니게임 놀이터 – 무료 온라인 게임 모음 | 설치 없이 바로 하는 웹 미니게임";
export const SITE_DESCRIPTION =
  "미니게임 놀이터는 설치·가입 없이 바로 즐기는 무료 온라인 게임 모음이에요. 스도쿠, 오목, 리버시, 테트리스, 벽돌깨기, 초성퀴즈, 메모리카드, 스무고개 등 16가지 미니게임을 PC와 모바일에서 놀아 보세요.";

/** 사이트 주소. 도메인을 연결하면 Netlify 환경 변수 NEXT_PUBLIC_SITE_URL 로 바꿔 주세요. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://stellular-pothos-6d79c8.netlify.app").replace(/\/$/, "");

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
  const description = `${g.tagline} 설치·가입 없이 바로 즐기는 무료 온라인 미니게임, ${SITE_NAME}.`;
  const path = `/${g.slug}`;
  const title = `${g.title} 무료 온라인 게임`;
  return {
    title,
    description,
    keywords: [g.title, `${g.title} 게임`, `${g.title} 무료`, ...BASE_KEYWORDS],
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
