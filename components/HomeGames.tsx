"use client";

import Link from "next/link";
import { href, type Lang } from "../lib/i18n/lang";
import { uiTr } from "../lib/i18n/ui";
import { useMemo, useState, type CSSProperties } from "react";

export type HomeGame = { slug: string; title: string; emoji: string; color: string; tagline: string; isNew: boolean };
export type HomeGroup = { key: string; title: string; desc: string; games: HomeGame[] };

/** 홈 게임 목록: 카테고리 칩 + 검색. 모든 카드는 처음부터 HTML 에 들어 있어서(검색 엔진용) 화면에서 숨기기만 해요. */
export default function HomeGames({ groups, lang = "ko" }: { groups: HomeGroup[]; lang?: Lang }) {
  const tr = uiTr(lang);
  const [q, setQ] = useState("");
  const [only, setOnly] = useState<string | null>(null);
  const norm = q.trim().toLowerCase().replace(/\s/g, "");
  const match = useMemo(() => (g: HomeGame) => !norm || `${g.title}${g.tagline}`.toLowerCase().replace(/\s/g, "").includes(norm), [norm]);
  const total = groups.reduce((n, g) => n + g.games.filter(match).length * (!only || only === g.key ? 1 : 0), 0);

  return (
    <div className="home-games">
      <div className="home-filter">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("게임 이름으로 찾기 (예: 수도, 퍼즐, 포격)")} aria-label={tr("게임 검색")} />
        <div className="tabs" role="group" aria-label={tr("카테고리")}>
          <button type="button" className={`tab ${!only ? "on" : ""}`} aria-pressed={!only} onClick={() => setOnly(null)}>
            {tr("전체")}
          </button>
          {groups.map((g) => (
            <button key={g.key} type="button" className={`tab ${only === g.key ? "on" : ""}`} aria-pressed={only === g.key} onClick={() => setOnly(only === g.key ? null : g.key)}>
              {g.title.replace(/( 게임| Games|ゲーム)$/, "")} <small>{g.games.length}</small>
            </button>
          ))}
        </div>
      </div>
      {total === 0 && <p className="muted">{tr("찾는 게임이 없어요. 다른 낱말로 검색해 보세요.")}</p>}
      {groups.map((grp) => {
        const list = grp.games.filter(match);
        const hidden = (only && only !== grp.key) || !list.length;
        return (
          <section key={grp.key} id={grp.key} className="home-group" hidden={hidden} aria-labelledby={`h-${grp.key}`}>
            <h2 id={`h-${grp.key}`}>
              <Link href={href(lang, `/category/${grp.key}`)} className="home-group-link">
                {grp.title} <small className="muted">{grp.games.length} ›</small>
              </Link>
            </h2>
            <p className="muted home-group-desc">{grp.desc}</p>
            <nav className="menu-grid compact" aria-label={tr("{0} 목록", grp.title)}>
              {grp.games.map((g) => (
                <Link key={g.slug} href={href(lang, `/${g.slug}`)} className="menu-card" style={{ "--accent": g.color } as CSSProperties} hidden={!match(g)}>
                  {g.isNew && <span className="menu-no">NEW</span>}
                  <span className="menu-emoji" aria-hidden>
                    {g.emoji}
                  </span>
                  <strong className="menu-title">{g.title}</strong>
                  <span className="menu-desc">{g.tagline}</span>
                </Link>
              ))}
            </nav>
          </section>
        );
      })}
    </div>
  );
}
