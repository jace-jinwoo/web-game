import Link from "next/link";
import type { GameMeta } from "../lib/games";
import { href, langInfo, type Lang } from "../lib/i18n/lang";
import { siteOf } from "../lib/i18n/site";
import { uiTr } from "../lib/i18n/ui";
import { AUTHOR, CONTENT_UPDATED, SITE_URL, ogImageFor } from "../lib/seo";
import AdSlot from "./AdSlot";

/** 게임 화면 아래에 붙는, 검색엔진과 사람이 모두 읽는 설명 글 (서버에서 그려져요) */
export default function GameGuide({ game, lang = "ko" }: { game: GameMeta; lang?: Lang }) {
  const tr = uiTr(lang);
  const { name: siteName, games, guides, details, groups } = siteOf(lang);
  const at = (path: string) => `${SITE_URL}${href(lang, path)}`.replace(/\/$/, "");
  const g = guides[game.slug];
  if (!g) return null;
  const d = details[game.slug];
  const related = g.related.map((s) => games.find((x) => x.slug === s)).filter(Boolean) as GameMeta[];
  const sameGenre = games.filter((x) => x.slug !== game.slug && guides[x.slug]?.group === g.group && !g.related.includes(x.slug));
  const url = at(`/${game.slug}`);
  const genre = groups[g.group].title;
  const faq = [...g.faq, ...(d?.faq ?? [])];
  /** AI 답변·추천 스니펫이 그대로 인용하기 좋은 핵심 정보 */
  const facts: [string, string][] = [
    [tr("분류"), genre],
    [tr("콘텐츠"), game.variety],
    [tr("가격"), tr("무료 (회원가입·설치 필요 없음)")],
    [tr("기기"), tr("PC·스마트폰·태블릿 웹 브라우저")],
    [tr("기록 저장"), tr("이용 중인 기기의 브라우저에만 저장")],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: siteName, item: at("/") },
          { "@type": "ListItem", position: 2, name: genre, item: at(`/category/${g.group}`) },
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
        image: ogImageFor(game.slug, lang),
        inLanguage: langInfo(lang).iso,
        genre: [genre, tr("미니게임"), tr("캐주얼 게임")],
        gamePlatform: ["Web Browser", "PC", "Mobile"],
        applicationCategory: "GameApplication",
        operatingSystem: "Any",
        browserRequirements: tr("JavaScript를 지원하는 최신 웹 브라우저"),
        playMode: "SinglePlayer",
        isAccessibleForFree: true,
        dateModified: CONTENT_UPDATED,
        offers: { "@type": "Offer", price: "0", priceCurrency: lang === "ko" ? "KRW" : lang === "ja" ? "JPY" : "USD", availability: "https://schema.org/InStock" },
        author: { "@type": "Person", name: AUTHOR, url: at("/about") },
        creator: { "@type": "Person", name: AUTHOR },
        publisher: { "@id": `${SITE_URL}/#organization` },
        isPartOf: { "@id": `${at("/")}/#website` },
      },
      {
        "@type": "HowTo",
        name: tr("{0} 하는 방법", game.title),
        inLanguage: langInfo(lang).iso,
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
      <h2>{tr("{0} 소개", game.title)}</h2>
      <p>{g.intro}</p>
      {d?.background.map((p) => (
        <p key={p.slice(0, 20)}>{p}</p>
      ))}
      <h2>{tr("{0} 한눈에 보기", game.title)}</h2>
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
          <h2>{tr("{0} 예시 문제", game.title)}</h2>
          <ol>
            {g.samples.map(([q, a]) => (
              <li key={q + a}>
                {q} <span className="muted">{tr("→ 정답: {0}", a)}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      <h2>{tr("{0} 하는 방법", game.title)}</h2>
      <ol>
        {g.steps.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      {d && (
        <>
          <h2>{tr("{0} 조작법", game.title)}</h2>
          <h3>{tr("PC (키보드·마우스)")}</h3>
          <ul>
            {d.controls.pc.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <h3>{tr("스마트폰·태블릿")}</h3>
          <ul>
            {d.controls.mobile.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      )}
      <AdSlot id="guide-middle" />
      <h2>{tr("{0} 공략 팁", game.title)}</h2>
      <ul>
        {[...g.tips, ...(d?.strategy ?? [])].map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {d && (
        <>
          <h2>{tr("이런 분께 추천해요")}</h2>
          <p>{d.goodFor}</p>
        </>
      )}
      <h2>{tr("{0} 자주 묻는 질문", game.title)}</h2>
      <dl>
        {faq.map(([q, a]) => (
          <div key={q}>
            <dt>{q}</dt>
            <dd>{a}</dd>
          </div>
        ))}
      </dl>
      <AdSlot id="guide-end" />
      <h2>{tr("비슷한 무료 미니게임")}</h2>
      <ul className="guide-links">
        {[...related, ...sameGenre].map((r) => (
          <li key={r.slug}>
            <Link href={href(lang, `/${r.slug}`)}>
              {r.emoji} {r.title}
            </Link>{" "}
            – {r.tagline}
          </li>
        ))}
        <li>
          <Link href={href(lang, `/category/${g.group}`)}>{tr("📂 {0} 모두 보기", genre)}</Link>
        </li>
        <li>
          <Link href={href(lang, "/")}>{tr("🎮 {0} 전체 게임 보기", siteName)}</Link>
        </li>
      </ul>
      <p className="muted small">{tr("최종 업데이트: {0}", CONTENT_UPDATED)}</p>
    </article>
  );
}
