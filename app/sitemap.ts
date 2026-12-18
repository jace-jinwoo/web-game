import type { MetadataRoute } from "next";
import { GAMES } from "../lib/games";
import { GROUPS, GUIDES } from "../lib/seoContent";
import { CONTENT_UPDATED, SITE_URL } from "../lib/seo";

/** 게임 목록(lib/games.ts)에서 자동으로 만드는 사이트맵. 게임을 추가하면 저절로 들어가요. */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(CONTENT_UPDATED);
  return [
    { url: SITE_URL, lastModified, changeFrequency: "weekly", priority: 1 },
    ...GAMES.map((g) => ({
      url: `${SITE_URL}/${g.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...Object.keys(GROUPS)
      .filter((k) => GAMES.some((g) => GUIDES[g.slug]?.group === k))
      .map((k) => ({ url: `${SITE_URL}/category/${k}`, lastModified, changeFrequency: "weekly" as const, priority: 0.9 })),
    { url: `${SITE_URL}/about`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}
