import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { GameMeta } from "../lib/games";
import { COMPANY, SITE_URL } from "../lib/seo";
import { GROUPS, GUIDES } from "../lib/seoContent";
import GameAudio from "./GameAudio";
import GameGuide from "./GameGuide";
import PlayTracker from "./PlayTracker";

export default function GameShell({
  game,
  children,
}: {
  game: GameMeta;
  children: ReactNode;
}) {
  const group = GUIDES[game.slug]?.group;
  return (
    <main
      className="container shell"
      style={{ "--accent": game.color } as CSSProperties}
    >
      <header className="shell-head">
        <nav className="crumbs" aria-label="현재 위치">
          <Link href="/">홈</Link>
          {group && (
            <>
              {" › "}
              <Link href={`/category/${group}`}>{GROUPS[group].title}</Link>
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
      <section className="shell-body" aria-label={`${game.title} 게임 화면`}>
        {children}
      </section>
      <GameAudio slug={game.slug} group={group} />
      <p className="report-bug muted small">
        게임이 이상하게 동작하나요?{" "}
        <a
          href={`mailto:${COMPANY.email}?subject=${encodeURIComponent(`[미니게임 오류 제보] ${game.title}`)}&body=${encodeURIComponent(
            `게임: ${game.title}\n주소: ${SITE_URL}/${game.slug}\n기기·브라우저: \n어떤 순서로 했을 때 문제가 생겼나요?: \n`,
          )}`}
        >
          오류 제보하기
        </a>
      </p>
      <PlayTracker slug={game.slug} />
      <GameGuide game={game} />
    </main>
  );
}
