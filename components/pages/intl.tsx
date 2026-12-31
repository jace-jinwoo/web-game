/** 영어(app/en)·일본어(app/ja) 주소들이 함께 쓰는 화면과 메타데이터 */
import type { Metadata } from "next";
import { langInfo, type IntlLang } from "../../lib/i18n/lang";
import { siteOf } from "../../lib/i18n/site";
import { uiTr } from "../../lib/i18n/ui";
import { hreflang } from "../../lib/seo";
import type { Group } from "../../lib/catalog/types";
import { topicsFor } from "../../src/quiz/slugs";
import en from "../../lib/i18n/game.en";
import ja from "../../lib/i18n/game.ja";
import GameShell from "../GameShell";
import IntlGame from "../IntlGame";
import MyRecords, { type Names } from "../MyRecords";
import { docOf, type DocKey } from "./DocPage";

function meta(lang: IntlLang, path: string, title: string, description: string, image: string, alt: string): Metadata {
  const url = `/${lang}${path}`;
  const full = `${title}${title.includes(" - ") ? (lang === "ja" ? "、" : ", ") : " - "}${siteOf(lang).name}`;
  const img = { url: image, width: 1200, height: 630, alt };
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: url, languages: hreflang(path) },
    openGraph: { type: "website", locale: langInfo(lang).og, siteName: siteOf(lang).name, url, title: full, description, images: [img] },
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
  };
}
export const docMeta = (lang: IntlLang, key: DocKey) => {
  const d = docOf(lang, key);
  return meta(lang, `/${key}`, d.title, d.description, `/og/${lang}.png`, siteOf(lang).title);
};
export const categoryMeta = (lang: IntlLang, group: string) => {
  const c = siteOf(lang).categories[group as Group];
  return c ? meta(lang, `/category/${group}`, c.seoTitle, c.description, `/og/${lang}.png`, c.seoTitle) : {};
};
export const slugs = (lang: IntlLang) => siteOf(lang).games.map((g) => ({ slug: g.slug }));
export function gameMeta(lang: IntlLang, slug: string): Metadata {
  const s = siteOf(lang);
  const g = s.games.find((x) => x.slug === slug);
  if (!g) return {};
  // 퀴즈는 하는 방법이 모두 같아서, 퀴즈마다 다른 소개 글의 첫 문장을 써요
  const how = s.guides[slug].group === "quiz" ? s.guides[slug].intro.split(lang === "ja" ? /(?<=。)/ : /(?<=[.!?])\s/)[0] : g.howto;
  const end = lang === "ja" ? "インストール不要、無料ですぐ遊べます。" : "Play free in your browser, no download.";
  const desc = lang === "ja" ? `${g.tagline}。${how}${end}` : `${g.tagline}${/[.!?]$/.test(g.tagline) ? "" : "."} ${how} ${end}`;
  return {
    ...meta(lang, `/${slug}`, `${g.title} - ${s.search[slug]}`, desc, `/og/${lang}/${slug}.png`, `${g.title} – ${g.tagline}`),
    keywords: [g.title, s.search[slug], s.groups[s.guides[slug].group].title, ...s.keywords.split(", ")],
  };
}
export function GamePage({ lang, slug }: { lang: IntlLang; slug: string }) {
  const g = siteOf(lang).games.find((x) => x.slug === slug)!;
  return (
    <GameShell game={g} lang={lang}>
      <IntlGame slug={slug} name={g.title} />
    </GameShell>
  );
}
export const myMeta = (lang: IntlLang): Metadata => ({
  title: uiTr(lang)("내 기록"),
  description: siteOf(lang).description,
  alternates: { canonical: `/${lang}/my` },
  robots: { index: false, follow: true },
});
export function MyPage({ lang }: { lang: IntlLang }) {
  const dict = lang === "en" ? en : ja;
  const { games } = siteOf(lang);
  const names: Names = {
    games: Object.fromEntries(games.map((g) => [g.slug, `${g.emoji} ${g.title}`])),
    topics: Object.fromEntries(games.flatMap((g) => topicsFor(g.slug, lang)?.map(([id, t]) => [id, dict[t] ?? t]) ?? [])),
  };
  return (
    <main className="container">
      <h1>📊 {uiTr(lang)("내 기록")}</h1>
      <MyRecords lang={lang} names={names} />
    </main>
  );
}
