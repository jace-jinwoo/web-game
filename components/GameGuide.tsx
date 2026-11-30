import Link from "next/link";
import { GAMES } from "../lib/games";
import type { GameMeta } from "../lib/games";
import { GUIDES } from "../lib/seoContent";
import { SITE_NAME, SITE_URL } from "../lib/seo";

/** 게임 화면 아래에 붙는, 검색엔진과 사람이 모두 읽는 설명 글 (서버에서 그려져요) */
export default function GameGuide({ game }: { game: GameMeta }) {
  const g = GUIDES[game.slug];
  if (!g) return null;
  const related = g.related.map((s) => GAMES.find((x) => x.slug === s)).filter(Boolean) as GameMeta[];
  const url = `${SITE_URL}/${game.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: game.title, item: url },
        ],
      },
      {
        "@type": "VideoGame",
        name: game.title,
        url,
        description: g.intro,
        inLanguage: "ko-KR",
        genre: "미니게임",
        gamePlatform: "Web Browser",
        applicationCategory: "Game",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
      },
      {
        "@type": "FAQPage",
        mainEntity: g.faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h2>{game.title} 소개</h2>
      <p>{g.intro}</p>
      <h2>{game.title} 하는 방법</h2>
      <ol>
        {g.steps.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      <h2>{game.title} 공략 팁</h2>
      <ul>
        {g.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <h2>자주 묻는 질문</h2>
      <dl>
        {g.faq.map(([q, a]) => (
          <div key={q}>
          <dt>{q}</dt>
          <dd>{a}</dd>
          </div>
        ))}
      </dl>
      <h2>다른 무료 미니게임도 해보세요</h2>
      <ul className="guide-links">
        {related.map((r) => (
          <li key={r.slug}>
            <Link href={`/${r.slug}`}>
              {r.emoji} {r.title}
            </Link>{" "}
            – {r.tagline}
          </li>
        ))}
        <li>
          <Link href="/">🎮 {SITE_NAME} 전체 게임 보기</Link>
        </li>
      </ul>
    </article>
  );
}
