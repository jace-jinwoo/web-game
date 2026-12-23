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
    games: GAMES.filter((g) => GUIDES[g.slug]?.group === k).map((g) => ({ slug: g.slug, title: g.title, emoji: g.emoji, color: g.color, tagline: g.tagline, isNew: CATALOG_BY_SLUG[g.slug]?.group === "retro" && g.slug !== "tank-fortress" })),
  }))
  .filter((g) => g.games.length);

export default function Home() {
  return (
    <main className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }} />
      <header className="hero">
        <p className="eyebrow">설치·로그인 없는 무료게임</p>
        <h1>미니게임 놀이터</h1>
        <p className="lead">
          무료게임을 설치도 가입도 없이 바로 해 보세요. 지뢰찾기·체스·오목·스도쿠부터 알까기·몬스터 키우기 같은 추억의 게임,
          오락실 게임, 카드게임, 상식 퀴즈까지 {GAMES.length}가지 웹게임을 PC와 휴대폰에서 바로 즐길 수 있어요.
        </p>
      </header>

      <TodayPanel />

      <HomeGames groups={HOME_GROUPS} />

      <AdSlot id="home-below-menu" />

      <section className="guide" aria-label="미니게임 놀이터 소개">
        <h2>미니게임 놀이터는 어떤 곳인가요?</h2>
        <p>
          미니게임 놀이터는 설치와 회원가입 없이 브라우저에서 바로 게임하기를 할 수 있는 무료게임 사이트예요. 예전 플래시게임처럼
          주소만 열면 바로 시작되는 웹게임(HTML5)이라 PC·휴대폰 어디서든 온라인게임을 가볍게 즐길 수 있어요. 뱀 게임·외계인 침공 같은
          오락실 게임, 알까기·물풍선 대작전·탱크 포격전 같은 추억의 게임, 체스·장기·체커·사목·만칼라 같은 보드게임, 2048·지뢰찾기·네모로직 퍼즐, 결합·흑과 백·인디언 포커 같은
          두뇌 서바이벌 게임, 1 to 50·두더지 잡기 같은 스낵 게임, 세계 수도·사자성어·초성 퀴즈까지 {GAMES.length}가지 미니게임을
          PC와 스마트폰에서 모두 할 수 있어요.
        </p>
        <p>
          <Link href="/about">사이트 소개 자세히 보기</Link> · <Link href="/contact">문의하기</Link>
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
