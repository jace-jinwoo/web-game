"use client";

import { usePathname } from "next/navigation";
import { LANGS, altPath, href, splitPath, type Lang } from "../lib/i18n/lang";

/**
 * 언어 바꾸기: 한국어 | English | 日本語. 같은 게임의 그 언어 주소로 가고, 그 언어에 없는 게임이면 그 언어의 첫 화면으로 가요.
 * 국가나 브라우저 언어를 보고 자동으로 옮기지 않아요.
 */
export default function LangSwitch({ lang, label, home }: { lang: Lang; label: string; home?: boolean }) {
  const now = splitPath(usePathname() ?? "/").path;
  const path = home ? "/" : now;
  return (
    <nav className="lang-switch" aria-label={label}>
      {LANGS.map((l) =>
        l.key === lang ? (
          <span key={l.key} aria-current="true" lang={l.html}>
            {l.label}
          </span>
        ) : (
          <a key={l.key} href={altPath(l.key, path) ?? href(l.key, "/")} hrefLang={l.html} lang={l.html}>
            {l.label}
          </a>
        ),
      )}
    </nav>
  );
}
