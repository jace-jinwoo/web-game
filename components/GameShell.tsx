import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { GameMeta } from "../lib/games";
import { href, type Lang } from "../lib/i18n/lang";
import { siteOf } from "../lib/i18n/site";
import { uiTr } from "../lib/i18n/ui";
import { COMPANY, SITE_URL } from "../lib/seo";
import GameAudio from "./GameAudio";
import GameGuide from "./GameGuide";
import PlayTracker from "./PlayTracker";

export default function GameShell({
  game,
  lang = "ko",
  children,
}: {
  game: GameMeta;
  lang?: Lang;
  children: ReactNode;
}) {
  const tr = uiTr(lang);
  const { groups, guides } = siteOf(lang);
  const group = guides[game.slug]?.group;
  return (
    <main
      className="container shell"
      style={{ "--accent": game.color } as CSSProperties}
    >
      <header className="shell-head">
        <nav className="crumbs" aria-label={tr("현재 위치")}>
          <Link href={href(lang, "/")}>{tr("홈")}</Link>
          {group && (
            <>
              {" › "}
              <Link href={href(lang, `/category/${group}`)}>{groups[group].title}</Link>
            </>
          )}
          {" › "}
          <span aria-current="page">{game.title}</span>
        </nav>
        <h1>
          <span aria-hidden>{game.emoji}</span> {game.title}
        </h1>
        <p>{game.howto}</p>
      </header>
      <section className="shell-body" aria-label={tr("{0} 게임 화면", game.title)}>
        {children}
      </section>
      <GameAudio slug={game.slug} group={group} lang={lang} />
      <p className="report-bug muted small">
        {tr("게임이 이상하게 동작하나요?")}{" "}
        <a
          href={`mailto:${COMPANY.email}?subject=${encodeURIComponent(tr("[미니게임 오류 제보] {0}", game.title))}&body=${encodeURIComponent(
            tr("게임: {0}\n주소: {1}\n기기·브라우저: \n어떤 순서로 했을 때 문제가 생겼나요?: \n", game.title, `${SITE_URL}${href(lang, `/${game.slug}`)}`),
          )}`}
        >
          {tr("오류 제보하기")}
        </a>
      </p>
      <PlayTracker slug={game.slug} />
      <GameGuide game={game} lang={lang} />
    </main>
  );
}
