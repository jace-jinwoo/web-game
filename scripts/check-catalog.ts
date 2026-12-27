/**
 * 게임 목록 점검: slug 중복, 로더 등록 누락, 관련 게임 링크 오류, 퀴즈 데이터 품질, 설명 글 분량.
 * 실행: npx tsx scripts/check-catalog.ts
 */
import { gameMetadata } from "../lib/seo";
import { readFileSync } from "node:fs";
import { CATALOG } from "../lib/catalog";
import { GAMES } from "../lib/games";
import { SETS } from "../src/quiz/build";
import { QUIZ_SLUGS, QUIZ_TOPICS } from "../src/quiz/slugs";

const errors: string[] = [];
const loader = readFileSync(new URL("../components/GameLoader.tsx", import.meta.url), "utf8");
const loaderSlugs = new Set([...loader.matchAll(/^\s+"([^"]+)": lazy\(/gm)].map((m) => m[1]));
const all = new Set(GAMES.map((g) => g.slug));

if (all.size !== GAMES.length) errors.push("slug 중복이 있어요");
for (const c of CATALOG) {
  const isQuiz = c.group === "quiz";
  if (isQuiz && !QUIZ_SLUGS.has(c.slug)) errors.push(`${c.slug}: QUIZ_SLUGS 에 없음`);
  if (isQuiz && !SETS[c.slug]) errors.push(`${c.slug}: 퀴즈 데이터 없음`);
  if (!isQuiz && !loaderSlugs.has(c.slug)) errors.push(`${c.slug}: GameLoader 에 등록 안 됨`);
  for (const r of c.related ?? []) if (!all.has(r)) errors.push(`${c.slug}: 관련 게임 '${r}' 이 없음`);
  if (c.intro.length < 60) errors.push(`${c.slug}: 소개 글이 너무 짧음 (${c.intro.length}자)`);
  if (c.faq.length < 2 || c.tips.length < 2 || c.steps.length < 3) errors.push(`${c.slug}: 설명 항목 부족`);
  if (c.seoTitle.length > 26) errors.push(`${c.slug}: 검색어가 너무 김 (${c.seoTitle.length}자)`);
}
for (const s of QUIZ_SLUGS) if (!CATALOG.some((c) => c.slug === s)) errors.push(`${s}: 카탈로그에 없는 퀴즈`);
for (const s of loaderSlugs) if (!CATALOG.some((c) => c.slug === s)) errors.push(`${s}: 카탈로그에 없는 로더 항목`);
const used = new Set([...QUIZ_SLUGS].flatMap((s) => (QUIZ_TOPICS[s] ?? [[s, ""]]).map((t) => t[0])));
for (const id of used) if (!SETS[id]) errors.push(`${id}: 주제의 문제 묶음이 없음`);
for (const id of Object.keys(SETS)) if (!used.has(id)) errors.push(`${id}: 어디에서도 쓰지 않는 문제 묶음`);
for (const [id, f] of Object.entries(SETS)) {
  for (const q of f()) {
    if (!q.opts.includes(q.a)) errors.push(`${id}: 정답이 보기에 없음 — ${q.q}`);
    if (new Set(q.opts).size !== q.opts.length) errors.push(`${id}: 보기 중복 — ${q.q}`);
  }
}
const titles = new Set<string>();
for (const g of GAMES) {
  if (titles.has(g.title)) errors.push(`제목 중복: ${g.title}`);
  titles.add(g.title);
}

// 검색 제목·설명: 이름으로 시작하고, 서로 겹치지 않고, 다른 게임·방송 상표를 빌리지 않아요
{
  const BRAND = /포트리스|크아|크레이지|디지몬|다마고치|뿌요|DDR|펌프|테트리스|애니팡|두들 점프|노땡스|지니어스|데블스|베스킨|커넥트 포/;
  const seen = new Map<string, string>();
  for (const g of GAMES) {
    const m = gameMetadata(g.slug);
    const t = (m.title as { absolute: string }).absolute;
    const d = m.description as string;
    if (!/^.+ - .+, 미니게임 놀이터$/.test(t)) errors.push(`${g.slug}: 제목 형식이 다름 (${t})`);
    if (BRAND.test(t + d)) errors.push(`${g.slug}: 제목·설명에 상표가 들어 있음`);
    for (const k of [t, d]) {
      if (seen.has(k)) errors.push(`${g.slug}: ${seen.get(k)} 와 제목·설명이 겹침`);
      seen.set(k, g.slug);
    }
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`카탈로그 점검 통과: 전체 ${GAMES.length}개 게임 (새 게임 ${CATALOG.length}개, 퀴즈 ${QUIZ_SLUGS.size}개)`);
