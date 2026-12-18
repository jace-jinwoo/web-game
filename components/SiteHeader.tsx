import Link from "next/link";
import { CATEGORY_NAV } from "../lib/categories";
import { SITE_NAME } from "../lib/seo";
import RandomGame from "./RandomGame";

/** 모든 페이지 위쪽 공통 메뉴: 로고(홈) · 장르 · 무작위 게임 · 내 기록 */
export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-logo" aria-label={`${SITE_NAME} 홈`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/favicon.svg" alt="" width={28} height={28} />
          <span>{SITE_NAME}</span>
        </Link>
        <nav className="site-nav" aria-label="장르">
          {CATEGORY_NAV.map((c) => (
            <Link key={c.key} href={`/category/${c.key}`}>
              {c.short}
            </Link>
          ))}
        </nav>
        <div className="site-actions">
          <RandomGame />
          <Link href="/my" className="site-my" aria-label="내 기록">
            📊<span> 내 기록</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
