import type { Metadata } from "next";
import Link from "next/link";
import SiteLayout, { rootMetadata } from "../components/SiteLayout";
import { SITE_NAME } from "../lib/seo";
import { GAMES } from "../lib/games";

export const metadata: Metadata = {
  ...rootMetadata("ko"),
  alternates: undefined,
  title: `페이지를 찾을 수 없어요 - ${SITE_NAME}`,
  description: "주소가 바뀌었거나 없는 페이지예요. 전체 게임 목록에서 다른 게임을 골라 보세요.",
  robots: { index: false, follow: true },
};

/** 404: 막다른 길이 되지 않도록 인기 게임과 메뉴로 안내해요. */
export default function NotFound() {
  const picks = ["minesweeper", "chess", "gomoku", "sudoku", "solitaire", "tank-fortress", "capital-world", "1to50"]
    .map((s) => GAMES.find((g) => g.slug === s))
    .filter((g) => g !== undefined);
  return (
    <SiteLayout lang="ko" lost ads={false}>
    <main className="container center stack" style={{ paddingTop: 80 }}>
      <h1>페이지를 찾을 수 없어요 🔍</h1>
      <p className="muted">주소가 바뀌었거나 없는 게임이에요. 아래 게임은 어떠세요?</p>
      <ul className="guide-links" style={{ listStyle: "none", padding: 0 }}>
        {picks.map((g) => (
          <li key={g.slug}>
            <Link href={`/${g.slug}`}>
              {g.emoji} {g.title}
            </Link>
          </li>
        ))}
      </ul>
      <div>
        <Link href="/" className="btn primary">
          전체 게임 보기
        </Link>
      </div>
    </main>
    </SiteLayout>
  );
}
