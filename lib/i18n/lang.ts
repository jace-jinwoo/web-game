/** 언어별 주소 규칙 (브라우저·서버 공용, 가벼운 파일) */
export type Lang = "ko" | "en" | "ja";
export type IntlLang = Exclude<Lang, "ko">;
export const LANGS: { key: Lang; label: string; html: string; og: string; iso: string }[] = [
  { key: "ko", label: "한국어", html: "ko", og: "ko_KR", iso: "ko-KR" },
  { key: "en", label: "English", html: "en", og: "en_US", iso: "en-US" },
  { key: "ja", label: "日本語", html: "ja", og: "ja_JP", iso: "ja-JP" },
];
export const langInfo = (l: Lang) => LANGS.find((x) => x.key === l)!;
/** 그 언어에 없는 게임: 한글·한국어 지식이 있어야만 풀 수 있거나, 그 언어에 맞는 자료가 없는 게임 */
const KO_ONLY = ["words", "reply", "choseong", "korean-history", "korea-geo", "nonsense-quiz", "emoji-quiz"];
export const MISSING: Record<Lang, ReadonlySet<string>> = { ko: new Set(), en: new Set([...KO_ONLY, "idiom-meaning"]), ja: new Set([...KO_ONLY, "spelling"]) };
/** 영어 단수형: "1 days" → "1 day" */
export const one = (s: string) => s.replace(/(^|[^\d.,:])1 (days|games|points|moves|tiles|chips|marbles|words|wins|floors|disks|turns|hits|steps|digits|mistakes|hints|records|tries|pushes|presses)\b/g, (_, a, w: string) => `${a}1 ${w === "tries" ? "try" : w.replace(/(?<=sh|ss)es$|s$/, "")}`);
/** 언어 주소 붙이기: ("en", "/chess") → "/en/chess", ("en", "/") → "/en" */
export const href = (l: Lang, path: string) => (l === "ko" ? path : path === "/" ? `/${l}` : path.startsWith("/#") ? `/${l}${path.slice(1)}` : `/${l}${path}`);
/** 지금 주소의 언어와, 언어를 뺀 주소 */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const m = pathname.match(/^\/(en|ja)(?=\/|$)(.*)$/);
  const path = (m ? m[2] : pathname).replace(/\/$/, "") || "/";
  return { lang: (m?.[1] as Lang) ?? "ko", path };
}
/** 같은 내용의 다른 언어 주소. 없는 게임이면 null */
export function altPath(l: Lang, path: string): string | null {
  const slug = path.slice(1);
  if (MISSING[l].has(slug)) return null;
  return href(l, path);
}
