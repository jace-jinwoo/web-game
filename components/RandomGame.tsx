"use client";

import { useRouter } from "next/navigation";
import { href, MISSING, splitPath, type Lang } from "../lib/i18n/lang";
import { uiTr } from "../lib/i18n/ui";
import { ALL_SLUGS } from "../lib/slugs";

/** 뭘 할지 고민될 때: 아무 게임이나 열어 줘요 */
export default function RandomGame({ lang = "ko" }: { lang?: Lang }) {
  const tr = uiTr(lang);
  const router = useRouter();
  return (
    <button
      type="button"
      className="site-random"
      onClick={() => {
        const here = splitPath(window.location.pathname).path.slice(1);
        const pool = ALL_SLUGS.filter((s) => s !== here && !MISSING[lang].has(s));
        router.push(href(lang, `/${pool[Math.floor(Math.random() * pool.length)]}`));
      }}
      aria-label={tr("아무 게임이나 하기")}
    >
      🎲<span> {tr("아무거나")}</span>
    </button>
  );
}
