import Link from "next/link";
import { GAMES } from "../lib/games";
import type { GameMeta } from "../lib/games";
import { GROUPS, GUIDES } from "../lib/seoContent";
import { CONTENT_UPDATED, OG_IMAGE, SITE_NAME, SITE_URL } from "../lib/seo";

/** 게임 화면 아래에 붙는, 검색엔진과 사람이 모두 읽는 설명 글 (서버에서 그려져요) */
export default function GameGuide({ game }: { game: GameMeta }) {
  const g = GUIDES[game.slug];
  if (!g) return null;
  const related = g.related.map((s) => GAMES.find((x) => x.slug === s)).filter(Boolean) as GameMeta[];
  const url = `${SITE_URL}/${game.slug}`;
  const genre = GROUPS[g.group].title;
  /** AI 답변·추천 스니펫이 그대로 인용하기 좋은 핵심 정보 */
  const facts: [string, string][] = [
    ["분류", genre],
    ["콘텐츠", game.variety],
    ["가격", "무료 (회원가입·설치 필요 없음)"],
    ["기기", "PC·스마트폰·태블릿 웹 브라우저"],
    ["기록 저장", "이용 중인 기기의 브라우저에만 저장"],
  ];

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
        "@id": `${url}#game`,
        name: game.title,
        url,
        description: g.intro,
        abstract: game.tagline,
        image: `${SITE_URL}${OG_IMAGE.url}`,
        inLanguage: "ko-KR",
        genre: [genre, "미니게임", "캐주얼 게임"],
        gamePlatform: ["Web Browser", "PC", "Mobile"],
        applicationCategory: "GameApplication",
        operatingSystem: "Any",
        playMode: "SinglePlayer",
        isAccessibleForFree: true,
        dateModified: CONTENT_UPDATED,
        offers: { "@type": "Offer", price: "0", priceCurrency: "KRW", availability: "https://schema.org/InStock" },
        publisher: { "@id": `${SITE_URL}/#organization` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "HowTo",
        name: `${game.title} 하는 방법`,
        inLanguage: "ko-KR",
        step: g.steps.map((t, i) => ({ "@type": "HowToStep", position: i + 1, text: t })),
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
      <h2>{game.title} 한눈에 보기</h2>
      <dl>
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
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
