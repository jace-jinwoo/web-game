import Link from "next/link";
import type { CSSProperties } from "react";
import { GAMES } from "../lib/games";
import { GROUPS, GUIDES, HOME_FAQ } from "../lib/seoContent";
import { SITE_NAME, SITE_URL } from "../lib/seo";
import AdSlot from "../components/AdSlot";
import TodayPanel from "../components/TodayPanel";

/** 홈 화면 게임 목록 (검색 결과·AI 답변에서 "어떤 게임이 있나"를 바로 읽을 수 있게) */
const listJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: `${SITE_NAME} 무료 온라인 게임 목록`,
  numberOfItems: GAMES.length,
  itemListElement: GAMES.map((g, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: `${SITE_URL}/${g.slug}`,
    name: g.title,
    description: g.tagline,
  })),
};

export default function Home() {
  return (
    <main className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }} />
      <header className="hero">
        <p className="eyebrow">가볍게 한 판</p>
        <h1>미니게임 놀이터</h1>
        <p className="lead">
          설치도 가입도 없이 바로 즐기는 무료 온라인 미니게임 모음이에요. 메뉴를 고르면 게임 화면으로 바로 들어가요.
          한 화면에 게임 하나, 쉬는 시간에 부담 없이 놀아 보세요.
        </p>
      </header>

      <TodayPanel />

      <nav className="menu-grid" aria-label="게임 메뉴">
        {GAMES.map((g, i) => (
          <Link
            key={g.slug}
            href={`/${g.slug}`}
            className="menu-card"
            style={{ "--accent": g.color } as CSSProperties}
          >
            <span className="menu-no">{String(i + 1).padStart(2, "0")}</span>
            <span className="menu-emoji" aria-hidden>
              {g.emoji}
            </span>
            <strong className="menu-title">{g.title}</strong>
            <span className="menu-desc">{g.tagline}</span>
            <span className="menu-variety">✨ {g.variety}</span>
            <span className="menu-go">시작하기 →</span>
          </Link>
        ))}
      </nav>

      <AdSlot id="home-below-menu" />

      <section className="guide" aria-label="미니게임 놀이터 소개">
        <h2>미니게임 놀이터는 어떤 곳인가요?</h2>
        <p>
          미니게임 놀이터는 설치와 회원가입 없이 브라우저에서 바로 즐기는 무료 온라인 게임 모음이에요. 스도쿠, 오목,
          리버시(오델로), 블록 쌓기, 벽돌깨기, 비행기 슈팅, 초성퀴즈, 낱말 크로스처럼 짧게 한 판 하기 좋은 {GAMES.length}가지
          미니게임을 PC와 스마트폰에서 모두 할 수 있어요.
        </p>
        {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((k) => (
          <div key={k} id={k}>
            <h2>{GROUPS[k].title}</h2>
            <p>{GROUPS[k].desc}</p>
            <ul className="guide-links">
              {GAMES.filter((g) => GUIDES[g.slug]?.group === k).map((g) => (
                <li key={g.slug}>
                  <Link href={`/${g.slug}`}>
                    {g.emoji} {g.title}
                  </Link>{" "}
                  – {g.tagline}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <h2>자주 묻는 질문</h2>
        <dl>
          {HOME_FAQ.map(([q, a]) => (
            <div key={q}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: HOME_FAQ.map(([q, a]) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            }),
          }}
        />
      </section>
    </main>
  );
}
