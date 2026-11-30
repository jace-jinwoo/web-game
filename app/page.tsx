import Link from "next/link";
import type { CSSProperties } from "react";
import { GAMES } from "../lib/games";

export default function Home() {
  return (
    <main className="container">
      <header className="hero">
        <p className="eyebrow">가볍게 한 판</p>
        <h1>미니게임 놀이터</h1>
        <p className="lead">
          설치도 가입도 없이 바로 즐기는 무료 온라인 미니게임 모음이에요. 메뉴를 고르면 게임 화면으로 바로 들어가요.
          한 화면에 게임 하나, 쉬는 시간에 부담 없이 놀아 보세요.
        </p>
      </header>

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
    </main>
  );
}
