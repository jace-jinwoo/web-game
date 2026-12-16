import type { MetadataRoute } from "next";
import { IS_PRODUCTION, SITE_URL } from "../lib/seo";

/**
 * 검색엔진과 AI 검색·답변 서비스 크롤러를 모두 허용해요.
 * (명시해 두면 사이트 정책이 분명해지고, 나중에 특정 봇만 막을 때도 고치기 쉬워요.)
 */
const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Google-Extended", // Gemini·AI 개요 학습/활용
  "Bingbot", // Bing·Copilot
  "Yeti", // 네이버
  "Daum", // 다음(카카오)
  "GPTBot", // OpenAI
  "OAI-SearchBot", // ChatGPT 검색
  "ChatGPT-User",
  "ClaudeBot", // Anthropic
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
  "DuckAssistBot",
];

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (!IS_PRODUCTION) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [
      { userAgent: AI_AND_SEARCH_BOTS, allow: "/" },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
