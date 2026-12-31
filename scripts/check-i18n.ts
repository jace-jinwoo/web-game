/** 영어·일본어 자료 검사: 빠진 문구, {0} 자리, 한글이 남은 번역, 퀴즈 보기 중복, 행맨 자판 */
import { globSync, readFileSync } from "node:fs";
import ts from "typescript";
import en from "../lib/i18n/game.en";
import ja from "../lib/i18n/game.ja";
import wEn from "../lib/i18n/words.en";
import wJa from "../lib/i18n/words.ja";
import { buildIntlSet } from "../src/quiz/buildIntl";
import { QUIZ_SLUGS, topicsFor } from "../src/quiz/slugs";
import { INTL } from "../lib/i18n/site";

let bad = 0;
const err = (...a: unknown[]) => (bad++, console.error("✗", ...a));
const keys = new Set<string>();
for (const f of [...globSync("src/**/*.{ts,tsx}"), ...globSync("components/games/*.tsx"), "components/ShareButton.tsx", "lib/daily.ts"]) {
  const s = ts.createSourceFile(f, readFileSync(f, "utf8"), 99, true, f.endsWith("x") ? 4 : 3);
  const v = (n: ts.Node) => {
    if (ts.isCallExpression(n) && n.expression.getText() === "tr" && n.arguments[0] && ts.isStringLiteral(n.arguments[0])) keys.add(n.arguments[0].text);
    ts.forEachChild(n, v);
  };
  v(s);
}
const slots = (s: string) => [...new Set(s.match(/\{\d\}/g) ?? [])].sort().join();
for (const [lang, d] of [["en", en], ["ja", ja]] as const) {
  for (const k of keys) if (!d[k]) err(lang, "번역 없음:", k);
  for (const [k, v] of Object.entries(d)) if (slots(k) !== slots(v) || /[가-힣]/.test(v)) err(lang, k, "→", v);
}
for (const w of [wEn, wJa]) {
  const ks = new Set(w.keys.flat());
  for (const h of w.hangman) for (const ch of h.word) { const b = w.lang === "en" ? ch : ch.normalize("NFD")[0]; const i = "ぁぃぅぇぉっゃゅょ".indexOf(b); if (!ks.has(i < 0 ? b : "あいうえおつやゆよ"[i])) err("자판에 없는 글자", h.word, ch); }
  if (new Set(w.hangman.map((h) => h.word)).size !== w.hangman.length) err(w.lang, "행맨 낱말 중복");
}
async function main() {
  for (const lang of ["en", "ja"] as const) {
    let n = 0;
    for (const slug of QUIZ_SLUGS) {
      if (!INTL[lang].games.some((g) => g.slug === slug)) continue;
      for (const id of topicsFor(slug, lang)?.map((t) => t[0]) ?? [slug]) {
        const qs = await buildIntlSet(id, lang);
        n += qs.length;
        if (qs.length < 20) err(lang, id, "문제가 적어요", qs.length);
        if (new Set(qs.map((q) => q.q + q.a)).size !== qs.length) err(lang, id, "문제 중복");
        for (const q of qs) if (q.opts.length !== 4 || new Set(q.opts).size !== 4 || q.opts.some((o) => !o) || !q.q) err(lang, id, q.q, q.opts);
      }
    }
    console.log(lang, "게임", INTL[lang].games.length, "· 퀴즈 문제", n);
  }
  console.log("게임 문구", keys.size, bad ? `문제 ${bad}건` : "모두 통과");
  process.exit(bad ? 1 : 0);
}
main();
