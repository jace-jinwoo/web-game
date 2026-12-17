import Link from "next/link";
import { GAMES } from "../lib/games";
import type { GameMeta } from "../lib/games";
import { DETAILS } from "../lib/gameDetails";
import { GROUPS, GUIDES } from "../lib/seoContent";
import { AUTHOR, CONTENT_UPDATED, SITE_NAME, SITE_URL, ogImageFor } from "../lib/seo";
import AdSlot from "./AdSlot";

/** 게임 화면 아래에 붙는, 검색엔진과 사람이 모두 읽는 설명 글 (서버에서 그려져요) */
export default function GameGuide({ game }: { game: GameMeta }) {
  const g = GUIDES[game.slug];
  if (!g) return null;
  const d = DETAILS[game.slug];
  const related = g.related.map((s) => GAMES.find((x) => x.slug === s)).filter(Boolean) as GameMeta[];
  const sameGenre = GAMES.filter((x) => x.slug !== game.slug && GUIDES[x.slug]?.group === g.group && !g.related.includes(x.slug));
  const url = `${SITE_URL}/${game.slug}`;
  const genre = GROUPS[g.group].title;
  const faq = [...g.faq, ...(d?.faq ?? [])];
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
          { "@type": "ListItem", position: 2, name: genre, item: `${SITE_URL}/category/${g.group}` },
          { "@type": "ListItem", position: 3, name: game.title, item: url },
        ],
      },
      {
        "@type": ["VideoGame", "WebApplication"],
        "@id": `${url}#game`,
        name: game.title,
        url,
        description: g.intro,
        abstract: game.tagline,
        image: ogImageFor(game.slug),
        inLanguage: "ko-KR",
        genre: [genre, "미니게임", "캐주얼 게임"],
        gamePlatform: ["Web Browser", "PC", "Mobile"],
        applicationCategory: "GameApplication",
        operatingSystem: "Any",
        browserRequirements: "JavaScript를 지원하는 최신 웹 브라우저",
        playMode: "SinglePlayer",
        isAccessibleForFree: true,
        dateModified: CONTENT_UPDATED,
        offers: { "@type": "Offer", price: "0", priceCurrency: "KRW", availability: "https://schema.org/InStock" },
        author: { "@type": "Person", name: AUTHOR, url: `${SITE_URL}/about` },
        creator: { "@type": "Person", name: AUTHOR },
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
        mainEntity: faq.map(([q, a]) => ({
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
      {d?.background.map((p) => (
        <p key={p.slice(0, 20)}>{p}</p>
      ))}
      <h2>{game.title} 한눈에 보기</h2>
      <dl>
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {g.samples && g.samples.length > 0 && (
        <>
          <h2>{game.title} 예시 문제</h2>
          <ol>
            {g.samples.map(([q, a]) => (
              <li key={q + a}>
                {q} <span className="muted">→ 정답: {a}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      <h2>{game.title} 하는 방법</h2>
      <ol>
        {g.steps.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      {d && (
        <>
          <h2>{game.title} 조작법</h2>
          <h3>PC (키보드·마우스)</h3>
          <ul>
            {d.controls.pc.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <h3>스마트폰·태블릿</h3>
          <ul>
            {d.controls.mobile.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      )}
      <AdSlot id="guide-middle" />
      <h2>{game.title} 공략 팁</h2>
      <ul>
        {[...g.tips, ...(d?.strategy ?? [])].map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {d && (
        <>
          <h2>이런 분께 추천해요</h2>
          <p>{d.goodFor}</p>
        </>
      )}
      <h2>{game.title} 자주 묻는 질문</h2>
      <dl>
        {faq.map(([q, a]) => (
          <div key={q}>
            <dt>{q}</dt>
            <dd>{a}</dd>
          </div>
        ))}
      </dl>
      <AdSlot id="guide-end" />
      <h2>비슷한 무료 미니게임</h2>
      <ul className="guide-links">
        {[...related, ...sameGenre].map((r) => (
          <li key={r.slug}>
            <Link href={`/${r.slug}`}>
              {r.emoji} {r.title}
            </Link>{" "}
            – {r.tagline}
          </li>
        ))}
        <li>
          <Link href={`/category/${g.group}`}>📂 {genre} 모두 보기</Link>
        </li>
        <li>
          <Link href="/">🎮 {SITE_NAME} 전체 게임 보기</Link>
        </li>
      </ul>
      <p className="muted small">최종 업데이트: {CONTENT_UPDATED}</p>
    </article>
  );
}
