import type { Metadata } from "next";
import Link from "next/link";
import { GAMES } from "../../lib/games";
import { SITE_NAME } from "../../lib/seo";

export const metadata: Metadata = {
  title: "사이트 소개",
  description: `${SITE_NAME}는 설치·가입 없이 브라우저에서 바로 즐기는 무료 온라인 미니게임 모음이에요. 운영 방침과 게임 구성을 소개합니다.`,
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <main className="container">
      <article className="guide">
        <h1>{SITE_NAME} 소개</h1>
        <p>
          {SITE_NAME}는 쉬는 시간에 부담 없이 한 판 할 수 있는 무료 온라인 미니게임을 모아 둔 사이트예요. 스도쿠, 오목,
          리버시(오델로), 블록 쌓기, 벽돌깨기, 비행기 슈팅, 초성퀴즈, 낱말 크로스 등 {GAMES.length}가지 게임을 PC와
          스마트폰 브라우저에서 바로 즐길 수 있어요.
        </p>
        <h2>운영 방침</h2>
        <ul>
          <li>모든 게임은 무료이고, 회원가입이나 앱 설치가 필요 없어요.</li>
          <li>최고 기록과 전적은 사용 중인 기기의 브라우저에만 저장돼요. 서버로 보내지 않아요.</li>
          <li>퍼즐과 퀴즈는 열 때마다 새로 구성돼 반복해도 지루하지 않도록 만들어요.</li>
          <li>사이트 운영 비용을 위해 구글 애드센스 광고가 표시될 수 있어요.</li>
        </ul>
        <h2>문의·제안</h2>
        <p>
          오류 제보나 게임 제안은 <a href="https://github.com/jace-jinwoo/web-game/issues">GitHub 이슈</a>로 남겨 주세요.
        </p>
        <h2>게임 목록</h2>
        <ul className="guide-links">
          {GAMES.map((g) => (
            <li key={g.slug}>
              <Link href={`/${g.slug}`}>
                {g.emoji} {g.title}
              </Link>{" "}
              – {g.tagline}
            </li>
          ))}
        </ul>
      </article>
    </main>
  );
}
