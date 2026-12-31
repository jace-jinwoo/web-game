import type { MetadataRoute } from "next";
import { LANGS, href, type Lang } from "../lib/i18n/lang";
import { siteOf } from "../lib/i18n/site";
import { CONTENT_UPDATED, SITE_URL, hreflang } from "../lib/seo";

/** 게임 목록(lib/games.ts)에서 자동으로 만드는 사이트맵. 게임을 추가하면 저절로 들어가요. */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(CONTENT_UPDATED);
  const at = (p: string) => (p === "/" ? SITE_URL : `${SITE_URL}${p}`);
  /** 같은 화면의 언어별 주소를 서로 연결해요 (번역이 없는 언어는 빠져요) */
  const page = (l: Lang, path: string, changeFrequency: "weekly" | "monthly" | "yearly", priority: number) => {
    const alt = hreflang(path);
    return {
      url: at(href(l, path)),
      lastModified,
      changeFrequency,
      priority,
      ...(alt ? { alternates: { languages: Object.fromEntries(Object.entries(alt).map(([k, v]) => [k, at(v)])) } } : {}),
    };
  };
  return LANGS.flatMap(({ key: l }) => {
    const { games, groups, guides } = siteOf(l);
    return [
      page(l, "/", "weekly", 1),
      ...games.map((g) => page(l, `/${g.slug}`, "monthly", 0.8)),
      ...Object.keys(groups).filter((k) => games.some((g) => guides[g.slug]?.group === k)).map((k) => page(l, `/category/${k}`, "weekly", 0.9)),
      page(l, "/about", "monthly", 0.5),
      page(l, "/contact", "yearly", 0.3),
      page(l, "/terms", "yearly", 0.3),
      page(l, "/privacy", "yearly", 0.3),
    ];
  });
}
