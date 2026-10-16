/**
 * 데이터를 늘리거나 고친 뒤 이 스크립트로 검사해 보세요.
 *   npx tsx scripts/check-data.ts
 */
import { WORDS } from "../lib/wordBank";
import { generatePuzzle, type GenOptions } from "../lib/crossGen";
import { buildPuzzle } from "../lib/crosswords";
import { REPLY_QUESTIONS, BLANK } from "../lib/replyData";
import { CATEGORIES, TWENTY_TOTAL } from "../lib/twentyData";
import { setupStage, STAGE_COUNT } from "../lib/tetris";

let problems = 0;
const bad = (msg: string) => {
  problems += 1;
  console.log("  ✗", msg);
};

// ── 1) 낱말 크로스 ────────────────────────────────────────────
console.log("[낱말 크로스]");
const seenAnswers = new Set<string>();
for (const w of WORDS) {
  if (!/^[가-힣]{2,4}$/.test(w.answer)) bad(`2~4글자 한글이 아님: ${w.answer}`);
  if (seenAnswers.has(w.answer)) bad(`중복 낱말: ${w.answer}`);
  seenAnswers.add(w.answer);
  if (w.clue.includes(w.answer)) bad(`힌트에 정답이 그대로 들어 있음: ${w.answer}`);
}
console.log(`  낱말 ${WORDS.length}개`);

const LEVELS: Record<string, GenOptions> = {
  쉬움: { count: 4, span: 5, minLen: 2, maxLen: 3 },
  보통: { count: 6, span: 6, minLen: 2, maxLen: 4 },
  어려움: { count: 8, span: 7, minLen: 2, maxLen: 4 },
};
for (const [name, opt] of Object.entries(LEVELS)) {
  const N = 500;
  let full = 0;
  const signatures = new Set<string>();
  for (let i = 0; i < N; i++) {
    const p = generatePuzzle(WORDS, opt);
    const b = buildPuzzle(p); // 글자가 충돌하면 여기서 오류가 나요
    if (p.entries.length >= opt.count) full += 1;
    if (b.rows > opt.span || b.cols > opt.span) bad(`${name}: 칸 수 초과`);
    signatures.add(p.entries.map((e) => e.answer).sort().join(","));
  }
  if (full !== N) bad(`${name}: 목표 낱말 수를 못 채운 퍼즐 ${N - full}개`);
  console.log(`  ${name}: ${N}개 생성, 서로 다른 낱말 조합 ${signatures.size}개`);
}

// ── 2) 딱 한마디 ──────────────────────────────────────────────
console.log("[딱 한마디]");
const ids = new Set<string>();
let longest = 0;
for (const q of REPLY_QUESTIONS) {
  if (ids.has(q.id)) bad(`중복 id ${q.id}`);
  ids.add(q.id);
  const blanks = q.lines.filter((l) => l.text === BLANK).length;
  if (blanks !== 1) bad(`${q.id}: 빈칸 ${blanks}개`);
  if (q.options.length !== 4 || new Set(q.options).size !== 4) bad(`${q.id}: 보기는 서로 다른 4개여야 해요`);
  const len = q.options.map((o) => o.length);
  if (len[0] === Math.max(...len)) longest += 1;
}
const ratio = longest / REPLY_QUESTIONS.length;
console.log(`  문제 ${REPLY_QUESTIONS.length}개, 정답이 가장 긴 보기인 비율 ${(ratio * 100).toFixed(0)}%`);
if (ratio > 0.5) bad("정답이 너무 자주 가장 긴 보기예요. 오답을 더 길게 써 주세요.");

// ── 3) 블록 쌓기 ──────────────────────────────────────────────
console.log("[블록 쌓기]");
const stageSigs = new Set<string>();
for (let s = 1; s <= STAGE_COUNT; s++) {
  const st = setupStage(s);
  if (st.rows.some((r) => r.every(Boolean))) bad(`스테이지 ${s}: 꽉 찬 장애물 줄`);
  stageSigs.add(`${st.info.theme}|${st.info.startLevel}|${JSON.stringify(st.rows)}`);
}
console.log(`  스테이지 ${STAGE_COUNT}개, 서로 다른 시작 구성 ${stageSigs.size}개 (블록 순서는 스테이지마다 달라요)`);

// ── 4) 스무고개 ───────────────────────────────────────────────
console.log("[스무고개]");
for (const c of CATEGORIES) {
  const qids = new Set(c.questions.map((q) => q.id));
  const sig = new Map<string, string>();
  const names = new Set<string>();
  for (const it of c.items) {
    if (names.has(it.name)) bad(`${c.name}: 중복 이름 ${it.name}`);
    names.add(it.name);
    for (const y of it.yes) if (!qids.has(y)) bad(`${c.name}/${it.name}: 없는 질문 id '${y}'`);
    const s = [...it.yes].sort().join(",");
    if (sig.has(s)) bad(`${c.name}: '${sig.get(s)}' 와 '${it.name}' 가 질문으로 구분되지 않음`);
    sig.set(s, it.name);
  }

  // 가장 효율적으로 질문했을 때 최대 몇 번이면 정체를 가려내는지(20번 안에 풀 수 있어야 해요)
  let worst = 0;
  for (const target of c.items) {
    let cand = [...c.items];
    let steps = 0;
    while (cand.length > 1 && steps < 40) {
      let best = c.questions[0].id;
      let bestScore = Infinity;
      for (const q of c.questions) {
        const yes = cand.filter((it) => it.yes.includes(q.id)).length;
        const score = Math.abs(cand.length - 2 * yes);
        if (yes > 0 && yes < cand.length && score < bestScore) {
          bestScore = score;
          best = q.id;
        }
      }
      const ans = target.yes.includes(best);
      cand = cand.filter((it) => it.yes.includes(best) === ans);
      steps += 1;
    }
    worst = Math.max(worst, steps);
  }
  if (worst > 19) bad(`${c.name}: 20번 안에 가려내기 어려운 정체가 있어요 (최대 ${worst}번)`);
  console.log(`  ${c.name}: 정체 ${c.items.length}개, 질문 ${c.questions.length}개, 최적 질문 시 최대 ${worst}번이면 해결`);
}
console.log(`  총 정체 ${TWENTY_TOTAL}개`);

console.log(problems === 0 ? "\n모든 데이터 검사 통과 ✅" : `\n문제 ${problems}건 ❌`);
process.exit(problems === 0 ? 0 : 1);
