import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { CATEGORY_SEO } from "../../../lib/categories";
import type { Group } from "../../../lib/catalog/types";
import { GAMES } from "../../../lib/games";
import { SITE_NAME, SITE_URL, pageMetadata } from "../../../lib/seo";
import { GROUPS, GUIDES } from "../../../lib/seoContent";

export const dynamicParams = false;

const gamesOf = (g: string) => GAMES.filter((x) => GUIDES[x.slug]?.group === g);

export function generateStaticParams() {
  return (Object.keys(GROUPS) as Group[]).filter((g) => gamesOf(g).length).map((group) => ({ group }));
}

export async function generateMetadata({ params }: { params: Promise<{ group: string }> }): Promise<Metadata> {
  const { group } = await params;
  const seo = CATEGORY_SEO[group as Group];
  if (!seo) return {};
  return pageMetadata(`/category/${group}`, seo.seoTitle, seo.description);
}

export default async function CategoryPage({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  const seo = CATEGORY_SEO[group as Group];
  const info = GROUPS[group as Group];
  if (!seo || !info) notFound();
  const list = gamesOf(group);
  const others = (Object.keys(GROUPS) as Group[]).filter((g) => g !== group && gamesOf(g).length);
  const url = `${SITE_URL}/category/${group}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: seo.seoTitle,
        description: seo.description,
        inLanguage: "ko-KR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: list.length,
          itemListElement: list.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/${g.slug}`, name: g.title })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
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
      <nav className="crumbs muted small" aria-label="현재 위치">
        <Link href="/">홈</Link> › {info.title}
      </nav>
      <h1>
        {info.title} <small className="muted">{list.length}가지</small>
      </h1>
      <p className="lead">{seo.intro}</p>
      <nav className="menu-grid compact" aria-label={`${info.title} 목록`}>
        {list.map((g) => (
          <Link key={g.slug} href={`/${g.slug}`} className="menu-card" style={{ "--accent": g.color } as CSSProperties}>
            <span className="menu-emoji" aria-hidden>
              {g.emoji}
            </span>
            <strong className="menu-title">{g.title}</strong>
            <span className="menu-desc">{g.tagline}</span>
          </Link>
        ))}
      </nav>
      <section className="guide">
        <h2>{info.title} 한눈에 보기</h2>
        <ul>
          {list.map((g) => (
            <li key={g.slug}>
              <Link href={`/${g.slug}`}>{g.title}</Link> — {g.howto}
            </li>
          ))}
        </ul>
        <h2>자주 묻는 질문</h2>
        {seo.faq.map(([q, a]) => (
          <details key={q} open>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <h2>다른 장르 둘러보기</h2>
        <p>
          {others.map((g, i) => (
            <span key={g}>
              {i > 0 && " · "}
              <Link href={`/category/${g}`}>{GROUPS[g].title}</Link>
            </span>
          ))}
        </p>
      </section>
    </main>
  );
}
