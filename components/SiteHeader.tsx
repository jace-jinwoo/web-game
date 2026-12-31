import Link from "next/link";
import { href, type Lang } from "../lib/i18n/lang";
import { siteOf } from "../lib/i18n/site";
import { uiTr } from "../lib/i18n/ui";
import LangSwitch from "./LangSwitch";
import RandomGame from "./RandomGame";

/** 모든 페이지 위쪽 공통 메뉴: 로고(홈) · 장르 · 무작위 게임 · 내 기록 */
export default function SiteHeader({ lang = "ko", lost }: { lang?: Lang; lost?: boolean }) {
  const tr = uiTr(lang);
  const { name, nav } = siteOf(lang);
  return (
    <header className="site-header">
      <LangSwitch lang={lang} label={tr("언어")} home={lost} />
      <div className="site-header-inner">
        <Link href={href(lang, "/")} className="site-logo" aria-label={tr("{0} 홈", name)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/favicon.svg" alt="" width={28} height={28} />
          <span>{name}</span>
        </Link>
        <nav className="site-nav" aria-label={tr("장르")}>
          {nav.map((c) => (
            <Link key={c.key} href={href(lang, `/category/${c.key}`)}>
              {c.short}
            </Link>
          ))}
        </nav>
        <div className="site-actions">
          <RandomGame lang={lang} />
          <Link href={href(lang, "/my")} className="site-my" aria-label={tr("내 기록")}>
            📊<span> {tr("내 기록")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
