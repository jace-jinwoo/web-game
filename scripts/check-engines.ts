/**
 * 게임 엔진·로직을 화면 없이 시뮬레이션해서 검사해요.
 *   npx tsx scripts/check-engines.ts
 */
import { BreakoutEngine, W as BW } from "../src/games/breakout/engine";
import { ShooterEngine, W as SW } from "../src/games/shooter/engine";
import * as rv from "../src/games/reversi/logic";
import * as gm from "../src/games/gomoku/logic";
import { mulberry32 } from "../lib/rng";
import { HANGMAN_WORDS } from "../src/games/hangman/data";
import { lettersOf, syllableShown, isPlayable } from "../src/games/hangman/logic";
import { CHOSEONG_ITEMS } from "../src/games/choseong/data";
import { isCorrect, toChoseong } from "../src/games/choseong/logic";
import { fill, region, isFlooded, greedyMoves, makeBoard, FLOOD_LEVELS, newGame } from "../src/games/flood/logic";

let problems = 0;
const bad = (m: string) => {
  problems += 1;
  console.log("  ✗", m);
};
const ok = (cond: boolean, m: string) => {
  if (!cond) bad(m);
};

// ── 벽돌깨기 ─────────────────────────────────────────────
console.log("[벽돌깨기]");
{
  const eng = new BreakoutEngine(mulberry32(1));
  let cleared = 0;
  for (let lv = 0; lv < 3; lv++) {
    eng.launch();
    let t = 0;
    while (eng.status === "play" && t < 600_000) {
      eng.setPaddle(eng.ballX); // 공을 항상 받아내는 자동 조종
      eng.tick(16);
      t += 16;
    }
    ok(eng.status === "clear", `레벨 ${eng.level}: 자동 조종으로 클리어하지 못함 (${eng.status}, 남은 벽돌 ${eng.bricks.length})`);
    if (eng.status !== "clear") break;
    cleared += 1;
    ok(Number.isFinite(eng.ballX) && Number.isFinite(eng.ballY), "공 좌표가 NaN");
    eng.nextLevel();
  }
  console.log(`  자동 조종으로 ${cleared}레벨 클리어, 점수 ${eng.score}`);

  const e2 = new BreakoutEngine(mulberry32(2));
  e2.setPaddle(40);
  e2.launch();
  let t = 0;
  while (e2.status !== "over" && t < 300_000) {
    e2.setPaddle(BW - 40); // 일부러 못 받으면 결국 게임 오버
    e2.setPaddle(e2.ballX < BW / 2 ? BW - 40 : 40);
    e2.tick(16);
    if (e2.status === "ready") e2.launch();
    t += 16;
  }
  ok(e2.status === "over" && e2.lives === 0, "못 받으면 게임 오버가 돼야 함");
  ok(!e2.canRestart(), "게임 오버 직후에는 재시작이 잠겨야 함");
  e2.newGame();
  ok(e2.status === "ready" && e2.lives === 3 && e2.score === 0 && e2.level === 1, "새 게임 초기화");
}

// ── 비행기 슈팅 ─────────────────────────────────────────
console.log("[비행기 슈팅]");
{
  const eng = new ShooterEngine(mulberry32(7));
  eng.start();
  let t = 0;
  let maxWave = 0;
  while (eng.status === "play" && t < 240_000) {
    const target = eng.enemies.filter((e) => e.y > 0).sort((a, b) => b.y - a.y)[0];
    eng.setTarget(target ? target.x : SW / 2, 520);
    eng.tick(16);
    t += 16;
    maxWave = Math.max(maxWave, eng.wave);
    if (![eng.px, eng.py, eng.score].every(Number.isFinite)) {
      bad("좌표/점수가 NaN");
      break;
    }
  }
  ok(maxWave >= 3, `웨이브가 진행돼야 함 (도달 ${maxWave})`);
  ok(eng.score > 0, "점수가 올라야 함");
  console.log(`  ${(t / 1000).toFixed(0)}초 동안 웨이브 ${maxWave}, 점수 ${eng.score}, 상태 ${eng.status}`);

  const e2 = new ShooterEngine(mulberry32(3));
  e2.start();
  t = 0;
  while (e2.status === "play" && t < 400_000) {
    e2.tick(16); // 가만히 있으면 결국 맞아서 끝나야 함
    t += 16;
  }
  ok(e2.status === "over", "가만히 있으면 게임 오버가 돼야 함");
  ok(!e2.canRestart(), "게임 오버 직후에는 재시작이 잠겨야 함");
}

// ── 리버시 ──────────────────────────────────────────────
console.log("[리버시]");
{
  for (const level of ["easy", "normal"] as const) {
    let games = 0;
    let aiWins = 0;
    const total = level === "normal" ? 20 : 6;
    for (let g = 0; g < total; g++) {
      let b = rv.initialBoard();
      let turn: 1 | 2 = 1;
      let passes = 0;
      let guard = 0;
      while (passes < 2 && guard++ < 200) {
        const moves = rv.legalMoves(b, turn);
        if (!moves.length) {
          passes += 1;
        } else {
          passes = 0;
          const m = turn === 1 ? moves[Math.floor(Math.random() * moves.length)] : rv.aiMove(b, 2, level);
          ok(moves.includes(m), "AI가 둘 수 없는 칸을 골랐음");
          b = rv.place(b, m, turn);
        }
        turn = turn === 1 ? 2 : 1;
      }
      const { black, white } = rv.count(b);
      ok(black + white <= 64 && black + white >= 4, "돌 개수가 이상함");
      ok(guard < 200, "게임이 끝나지 않음");
      games += 1;
      if (white > black) aiWins += 1;
    }
    console.log(`  컴퓨터(${level}) vs 무작위: ${games}판 중 ${aiWins}승`);
    if (level === "normal") ok(aiWins >= 14, "보통 난이도 컴퓨터가 무작위에 너무 자주 짐");
  }
  ok(rv.legalMoves(rv.initialBoard(), 1).length === 4, "초기 흑의 착수 가능 칸은 4개여야 함");
}

// ── 오목 ────────────────────────────────────────────────
console.log("[오목]");
{
  const N = gm.N;
  const idx = (r: number, c: number) => r * N + c;
  const dirs: [number, number][] = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (const [dr, dc] of dirs) {
    const b = gm.emptyBoard();
    for (let k = 0; k < 5; k++) b[idx(3 + dr * k + (dc < 0 ? 0 : 0), (dc < 0 ? 9 : 3) + dc * k)] = 1;
    ok(!!gm.winLine(b, idx(3 + dr * 2, (dc < 0 ? 9 : 3) + dc * 2)), `5목 인식 실패 (${dr},${dc})`);
    b[idx(3 + dr * 4, (dc < 0 ? 9 : 3) + dc * 4)] = 0;
    ok(!gm.winLine(b, idx(3, dc < 0 ? 9 : 3)), `4목을 5목으로 오인 (${dr},${dc})`);
  }
  // 사람이 열린 4목을 만들면 컴퓨터는 막아야 함
  const b = gm.emptyBoard();
  for (let c = 4; c < 8; c++) b[idx(7, c)] = 1;
  b[idx(8, 5)] = 2;
  const m = gm.aiMove(b, 2);
  ok(m === idx(7, 3) || m === idx(7, 8), `열린 4목을 막지 않음 (${m})`);
  // 컴퓨터가 이길 수 있으면 이겨야 함
  const b2 = gm.emptyBoard();
  for (let c = 4; c < 8; c++) b2[idx(7, c)] = 2;
  for (let c = 4; c < 7; c++) b2[idx(9, c)] = 1;
  const m2 = gm.aiMove(b2, 2);
  ok(m2 === idx(7, 3) || m2 === idx(7, 8), `이길 수 있는데 이기지 않음 (${m2})`);
  // 컴퓨터끼리 끝까지 둬도 오류 없이 끝남
  const g = gm.emptyBoard();
  let who: 1 | 2 = 1;
  let end = false;
  for (let i = 0; i < N * N && !end; i++) {
    const mv = gm.aiMove(g, who);
    ok(mv >= 0 && g[mv] === 0, "이미 돌이 있는 칸을 선택");
    g[mv] = who;
    if (gm.winLine(g, mv)) end = true;
    who = who === 1 ? 2 : 1;
  }
  ok(end || gm.isFull(g), "컴퓨터끼리 두면 끝나야 함");
}

// ── 행맨 / 초성 ─────────────────────────────────────────
console.log("[행맨·초성]");
{
  for (const w of HANGMAN_WORDS) {
    ok(isPlayable(w.word), `행맨: 자판으로 표현 못하는 낱말 ${w.word}`);
    const guessed = lettersOf(w.word);
    ok([...w.word].every((ch) => syllableShown(ch, guessed)), `행맨: ${w.word} 모든 글자를 맞혀도 완성되지 않음`);
  }
  for (const it of CHOSEONG_ITEMS) {
    ok(isCorrect(it, it.answer), `초성: 정답 ${it.answer} 이 오답 처리됨`);
    ok(!isCorrect(it, ""), "초성: 빈 입력이 정답 처리됨");
    ok(toChoseong(it.answer).length === it.answer.length, `초성: ${it.answer} 초성 길이 불일치`);
  }
}

// ── 색 채우기 ───────────────────────────────────────────
console.log("[색 채우기]");
{
  for (const lv of FLOOD_LEVELS) {
    for (let i = 0; i < 30; i++) {
      const { board, limit } = newGame(lv);
      let b = board;
      let n = 0;
      while (!isFlooded(b) && n < limit) {
        let bestC = -1;
        let bestSize = -1;
        for (let c = 0; c < lv.colors; c++) {
          const nb = fill(b, lv.size, c);
          if (!nb) continue;
          const sz = region(nb, lv.size).length;
          if (sz > bestSize) {
            bestSize = sz;
            bestC = c;
          }
        }
        b = fill(b, lv.size, bestC) as number[];
        n += 1;
      }
      ok(isFlooded(b), `${lv.label}: 제한 안에 못 푸는 판`);
      ok(greedyMoves(makeBoard(lv.size, lv.colors), lv.size, lv.colors) > 0, "greedy 계산 오류");
    }
  }
}

console.log(problems === 0 ? "\n엔진 검사 통과 ✅" : `\n문제 ${problems}건 ❌`);
process.exit(problems === 0 ? 0 : 1);
