import Link from "next/link";
import type { CSSProperties } from "react";
import { href, type Lang } from "../../lib/i18n/lang";
import { siteOf } from "../../lib/i18n/site";
import { uiTr } from "../../lib/i18n/ui";
import { SITE_URL } from "../../lib/seo";
import AdSlot from "../AdSlot";
import HomeGames, { type HomeGroup } from "../HomeGames";
import TodayPanel from "../TodayPanel";

/** NEW 표시는 최근에 추가한 것 중 몇 개에만. 새 게임을 넣을 때 이 목록을 바꿔 주세요. */
const NEW_SLUGS = new Set(["monster-raise", "hero-rpg", "water-bomb"]);

/** '처음이라면' 대표 게임: 규칙이 쉽고 장르가 서로 다른 6개를 직접 골랐어요 (이용 통계로 뽑은 순위가 아니에요) */
const STARTERS = ["alkkagi", "blocks", "snake", "memory", "capital-world", "1to50"];

export default function HomePage({ lang = "ko" }: { lang?: Lang }) {
  const tr = uiTr(lang);
  const { name, games, groups, guides, faq, homeIntro } = siteOf(lang);
  const count = lang === "en" ? games.length : lang === "ja" ? `${games.length}種` : `${games.length}종`;
  const starters = STARTERS.map((s) => games.find((g) => g.slug === s)!);
  /** 홈 화면 게임 목록 (검색 결과·AI 답변에서 "어떤 게임이 있나"를 바로 읽을 수 있게) */
  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: tr("{0} 무료 온라인 게임 목록", name),
    numberOfItems: games.length,
    itemListElement: games.map((g, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}${href(lang, `/${g.slug}`)}`,
      name: g.title,
      description: g.tagline,
    })),
  };
  const homeGroups: HomeGroup[] = (Object.keys(groups) as (keyof typeof groups)[])
    .map((k) => ({
      key: k,
      title: groups[k].title,
      desc: groups[k].desc,
      games: games.filter((g) => guides[g.slug]?.group === k).map((g) => ({ slug: g.slug, title: g.title, emoji: g.emoji, color: g.color, tagline: g.tagline, isNew: NEW_SLUGS.has(g.slug) })),
    }))
    .filter((g) => g.games.length);
  return (
    <main className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }} />
      <header className="hero">
        <h1>{name}</h1>
        <p className="lead">{tr("설치·가입 없이 바로 하는 무료 게임 {0}", count)}</p>
      </header>

      <section className="starters" aria-labelledby="h-starters">
        <h2 id="h-starters">{tr("처음이라면")}</h2>
        <nav aria-label={tr("처음이라면 이 게임")}>
          {starters.map((g) => (
            <Link key={g.slug} href={href(lang, `/${g.slug}`)} className="starter" style={{ "--accent": g.color } as CSSProperties}>
              <span aria-hidden>{g.emoji}</span>
              <strong>{g.title}</strong>
            </Link>
          ))}
        </nav>
      </section>

      <TodayPanel lang={lang} />

      <HomeGames groups={homeGroups} lang={lang} />

      <AdSlot id="home-below-menu" />

      <section className="guide" aria-label={tr("{0} 소개", name)}>
        <h2>{tr("미니게임 놀이터는 어떤 곳인가요?")}</h2>
        <p>
          {lang === "ko"
            ? `미니게임 놀이터는 설치와 회원가입 없이 브라우저에서 바로 게임하기를 할 수 있는 무료게임 사이트예요. 예전 플래시게임처럼 주소만 열면 바로 시작되는 웹게임(HTML5)이라 PC·휴대폰 어디서든 온라인게임을 가볍게 즐길 수 있어요. 뱀 게임·외계인 침공 같은 오락실 게임, 알까기·물풍선 대작전·탱크 포격전 같은 추억의 게임, 체스·장기·체커·사목·만칼라 같은 보드게임, 2048·지뢰찾기·네모로직 퍼즐, 결합·흑과 백·인디언 포커 같은 두뇌 서바이벌 게임, 1 to 50·두더지 잡기 같은 스낵 게임, 세계 수도·사자성어·초성 퀴즈까지 미니게임 ${count}을 PC와 스마트폰에서 모두 할 수 있어요.`
            : homeIntro}
        </p>
        <p>
          <Link href={href(lang, "/about")}>{tr("사이트 소개 자세히 보기")}</Link> · <Link href={href(lang, "/contact")}>{tr("문의하기")}</Link>
        </p>
        <h2>{tr("자주 묻는 질문")}</h2>
        <dl>
          {faq.map(([q, a]) => (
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
              mainEntity: faq.map(([q, a]) => ({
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
