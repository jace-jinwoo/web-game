import Link from "next/link";
import type { CSSProperties } from "react";
import { GAMES } from "../lib/games";
import { GROUPS, GUIDES, HOME_FAQ } from "../lib/seoContent";
import { SITE_NAME, SITE_URL } from "../lib/seo";
import AdSlot from "../components/AdSlot";
import TodayPanel from "../components/TodayPanel";
import HomeGames, { type HomeGroup } from "../components/HomeGames";
import { CATALOG_BY_SLUG } from "../lib/catalog";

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

const HOME_GROUPS: HomeGroup[] = (Object.keys(GROUPS) as (keyof typeof GROUPS)[])
  .map((k) => ({
    key: k,
    title: GROUPS[k].title,
    desc: GROUPS[k].desc,
    games: GAMES.filter((g) => GUIDES[g.slug]?.group === k).map((g) => ({ slug: g.slug, title: g.title, emoji: g.emoji, color: g.color, tagline: g.tagline, isNew: !!CATALOG_BY_SLUG[g.slug] })),
  }))
  .filter((g) => g.games.length);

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

      <HomeGames groups={HOME_GROUPS} />

      <AdSlot id="home-below-menu" />

      <section className="guide" aria-label="미니게임 놀이터 소개">
        <h2>미니게임 놀이터는 어떤 곳인가요?</h2>
        <p>
          미니게임 놀이터는 설치와 회원가입 없이 브라우저에서 바로 즐기는 무료 온라인 게임 모음이에요. 뱀 게임·외계인 침공 같은
          오락실 게임, 탱크 포격전, 체커·사목·만칼라 같은 보드게임, 2048·지뢰 찾기·네모로직 퍼즐, 결합·흑과 백·인디언 포커 같은
          두뇌 서바이벌 게임, 1 to 50·두더지 잡기 같은 스낵 게임, 세계 수도·사자성어·초성 퀴즈까지 {GAMES.length}가지 미니게임을
          PC와 스마트폰에서 모두 할 수 있어요.
        </p>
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
