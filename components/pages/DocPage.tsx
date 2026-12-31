import Link from "next/link";
import type { ReactNode } from "react";
import { DOCS } from "../../lib/i18n/docs";
import { href, type IntlLang } from "../../lib/i18n/lang";
import { siteOf } from "../../lib/i18n/site";
import { COMPANY, CONTENT_UPDATED, POLICY_DATE, PRIVACY_DATE, SITE_URL } from "../../lib/seo";

export type DocKey = keyof (typeof DOCS)["en"];
export function docOf(lang: IntlLang, key: DocKey) {
  const site = siteOf(lang);
  const v: Record<string, string | number> = {
    name: site.name, n: site.games.length, url: `${SITE_URL}/${lang}`, email: COMPANY.email, phone: COMPANY.phone, company: COMPANY.name, ceo: COMPANY.ceo,
    biz: COMPANY.bizNo, policy: POLICY_DATE, privacy: PRIVACY_DATE, updated: CONTENT_UPDATED,
  };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));
  const d = DOCS[lang][key];
  return { title: d.title, description: fill(d.description), body: fill(d.body) };
}

/** [글자](주소)·**굵게** 만 바꿔요. / 로 시작하면 그 언어 주소, ko: 로 시작하면 한국어 원문 */
function inline(text: string, lang: IntlLang): ReactNode[] {
  return text.split(/(\*\*.+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{inline(part.slice(2, -2), lang)}</strong>;
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return part;
    const to = m[2];
    if (to.startsWith("ko:")) return <a key={i} href={to.slice(3)} hrefLang="ko">{m[1]}</a>;
    return to.startsWith("/") ? <Link key={i} href={href(lang, to)}>{m[1]}</Link> : <a key={i} href={to}>{m[1]}</a>;
  });
}

/** 영어·일본어 소개·문의·약관·개인정보처리방침 */
export default function DocPage({ lang, doc }: { lang: IntlLang; doc: DocKey }) {
  const { title, body } = docOf(lang, doc);
  const out: ReactNode[] = [];
  let list: ReactNode[] = [];
  const flush = () => {
    if (list.length) out.push(<ul key={`u${out.length}`}>{list}</ul>);
    list = [];
  };
  body.split("\n").forEach((l, i) => {
    if (l.startsWith("- ")) return void list.push(<li key={i}>{inline(l.slice(2), lang)}</li>);
    flush();
    out.push(l.startsWith("## ") ? <h2 key={i}>{l.slice(3)}</h2> : <p key={i}>{inline(l, lang)}</p>);
  });
  flush();
  return (
    <main className="container">
      <article className="guide">
        <h1>{title}</h1>
        {out}
      </article>
    </main>
  );
}
