import { GAMES } from "../../lib/games";
import { GROUPS, GUIDES } from "../../lib/seoContent";
import { CONTENT_UPDATED, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../../lib/seo";

/** RSS 피드 (네이버 서치어드바이저 RSS 제출용). 게임 목록에서 자동으로 만들어요. */
export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const date = new Date(`${CONTENT_UPDATED}T09:00:00+09:00`).toUTCString();
  const items = GAMES.map((g) => {
    const guide = GUIDES[g.slug];
    const url = `${SITE_URL}/${g.slug}`;
    return [
      "    <item>",
      `      <title>${esc(`${g.title} – 무료 온라인 게임`)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      guide ? `      <category>${esc(GROUPS[guide.group].title)}</category>` : "",
      `      <description>${esc(`${g.tagline}. ${g.variety}. ${guide?.intro ?? ""}`.trim())}</description>`,
      `      <pubDate>${date}</pubDate>`,
      "    </item>",
    ]
      .filter(Boolean)
      .join("\n");
  }).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${esc(SITE_DESCRIPTION)}</description>
    <language>ko</language>
    <lastBuildDate>${date}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
