import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import type { Group } from "../../lib/catalog/types";
import { CATEGORY_GUIDES } from "../../lib/categoryGuides";
import { href, langInfo, type Lang } from "../../lib/i18n/lang";
import { siteOf } from "../../lib/i18n/site";
import { uiTr } from "../../lib/i18n/ui";
import { SITE_URL } from "../../lib/seo";

/** 게임이 하나라도 있는 분류 */
export const groupKeys = (lang: Lang) => {
  const { games, groups, guides } = siteOf(lang);
  return (Object.keys(groups) as Group[]).filter((g) => games.some((x) => guides[x.slug]?.group === g));
};

/** 글 속 [이름](slug) 을 그 언어의 게임 주소로 연결해요 */
const withLinks = (text: string, lang: Lang): ReactNode[] =>
  text.split(/(\[[^\]]+\]\([\w-]+\))/).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([\w-]+)\)$/);
    return m ? <Link key={i} href={href(lang, `/${m[2]}`)}>{m[1]}</Link> : part;
  });

export default function CategoryPage({ group, lang = "ko" }: { group: string; lang?: Lang }) {
  const tr = uiTr(lang);
  const { name, games, groups, guides, categories } = siteOf(lang);
  const seo = categories[group as Group];
  const info = groups[group as Group];
  if (!seo || !info) notFound();
  const list = games.filter((x) => guides[x.slug]?.group === group);
  const others = groupKeys(lang).filter((g) => g !== group);
  const url = `${SITE_URL}${href(lang, `/category/${group}`)}`;
  const home = `${SITE_URL}${href(lang, "/")}`.replace(/\/$/, "");
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: seo.seoTitle,
        description: seo.description,
        inLanguage: langInfo(lang).iso,
        isPartOf: { "@id": `${home}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: list.length,
          itemListElement: list.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${href(lang, `/${g.slug}`)}`, name: g.title })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name, item: home },
          { "@type": "ListItem", position: 2, name: info.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: seo.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };

  return (
    <main className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="crumbs muted small" aria-label={tr("현재 위치")}>
        <Link href={href(lang, "/")}>{tr("홈")}</Link> › {info.title}
      </nav>
      <h1>
        {info.title} <small className="muted">{tr("{0}가지", list.length)}</small>
      </h1>
      <p className="lead">{seo.intro}</p>
      <nav className="menu-grid compact" aria-label={tr("{0} 목록", info.title)}>
        {list.map((g) => (
          <Link key={g.slug} href={href(lang, `/${g.slug}`)} className="menu-card" style={{ "--accent": g.color } as CSSProperties}>
            <span className="menu-emoji" aria-hidden>
              {g.emoji}
            </span>
            <strong className="menu-title">{g.title}</strong>
            <span className="menu-desc">{g.tagline}</span>
          </Link>
        ))}
      </nav>
      <section className="guide">
        <h2>{tr("{0} 한눈에 보기", info.title)}</h2>
        <ul>
          {list.map((g) => (
            <li key={g.slug}>
              <Link href={href(lang, `/${g.slug}`)}>{g.title}</Link> — {g.howto}
            </li>
          ))}
        </ul>
        {CATEGORY_GUIDES[lang]?.[group as Group]?.map(({ h, body }) => {
          const items = body.filter((b) => b.startsWith("- "));
          const at = body.findIndex((b) => b.startsWith("- "));
          const para = (b: string) => <p key={b}>{withLinks(b, lang)}</p>;
          return (
            <section key={h}>
              <h2>{h}</h2>
              {body.slice(0, at < 0 ? undefined : at).map(para)}
              {items.length > 0 && (
                <ul>
                  {items.map((b) => (
                    <li key={b}>{withLinks(b.slice(2), lang)}</li>
                  ))}
                </ul>
              )}
              {at >= 0 && body.slice(at + items.length).map(para)}
            </section>
          );
        })}
        <h2>{tr("자주 묻는 질문")}</h2>
        {seo.faq.map(([q, a]) => (
          <details key={q} open>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <h2>{tr("다른 장르 둘러보기")}</h2>
        <p>
          {others.map((g, i) => (
            <span key={g}>
              {i > 0 && " · "}
              <Link href={href(lang, `/category/${g}`)}>{groups[g].title}</Link>
            </span>
          ))}
        </p>
      </section>
    </main>
  );
}
