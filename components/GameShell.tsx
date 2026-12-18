import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { GameMeta } from "../lib/games";
import { GROUPS, GUIDES } from "../lib/seoContent";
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
      <PlayTracker slug={game.slug} />
      <GameGuide game={game} />
    </main>
  );
}
