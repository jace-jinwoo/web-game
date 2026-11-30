import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { GameMeta } from "../lib/games";
import GameGuide from "./GameGuide";

export default function GameShell({
  game,
  children,
}: {
  game: GameMeta;
  children: ReactNode;
}) {
  return (
    <main
      className="container shell"
      style={{ "--accent": game.color } as CSSProperties}
    >
      <header className="shell-head">
        <Link href="/" className="back">
          ← 메뉴로
        </Link>
        <h1>
          <span aria-hidden>{game.emoji}</span> {game.title}
        </h1>
        <p>{game.howto}</p>
      </header>
      <section className="shell-body">{children}</section>
      <GameGuide game={game} />
    </main>
  );
}
