/**
 * 보드·퍼즐·서바이벌 게임의 규칙과 컴퓨터 AI 점검.
 * 실행: npx tsx scripts/check-logic.ts
 */
import * as A from "../src/board/ai";
import * as L from "../src/board/logic";
import * as S from "../src/survival/logic";
import { chessInit, perft, bestMove as chessBest, apply as chessApply, legalMoves as chessMoves, status as chessStatus, type CState } from "../src/board/chess";
import { MODES, aiAim, damage, groundY, makeTerrain, simulate } from "../src/fortress/engine";

let fail = 0;
const ok = (cond: boolean, msg: string) => {
  if (!cond) {
    fail++;
    console.error("✗", msg);
  } else console.log("✓", msg);
};
const pickRand = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

// 틱택토: 완벽한 AI 끼리는 항상 무승부
{
  let draws = 0;
  for (let g = 0; g < 5; g++) {
    const b = Array(9).fill("");
    let turn = "X";
    while (!A.tttWinner(b)) {
      b[A.tttBest(b, turn, turn === "O" ? "X" : "O")] = turn;
      turn = turn === "O" ? "X" : "O";
    }
    if (A.tttWinner(b) === "draw") draws++;
  }
  ok(draws === 5, `틱택토 AI끼리 5판 모두 무승부 (${draws}/5)`);
}
// 사목: 어려움 AI 는 무작위 상대를 이겨요, 한 수 계산은 빨라야 해요
{
  let w = 0;
  for (let g = 0; g < 8; g++) {
    const b = Array(42).fill(0);
    let p = 1;
    while (!A.c4Winner(b)) {
      const free = [0, 1, 2, 3, 4, 5, 6].filter((c) => !b[c]);
      A.c4Drop(b, p === 2 ? A.c4Best(b, 2, 5) : pickRand(free), p);
      p = 3 - p;
    }
    if (A.c4Winner(b) === 2) w++;
  }
  ok(w >= 7, `사목 AI 가 무작위 상대에게 승리 (${w}/8)`);
  const t = Date.now();
  A.c4Best(Array(42).fill(0), 2, 7);
  ok(Date.now() - t < 1500, `사목 어려움 첫 수 계산 ${Date.now() - t}ms`);
}
// 만칼라: 씨앗 수 보존 + AI 승률
{
  let w = 0;
  let conserved = true;
  for (let g = 0; g < 8; g++) {
    let b = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];
    let side: 0 | 1 = 0;
    let n = 0;
    while (!A.kalahOver(b) && n++ < 300) {
      const pit = side === 1 ? A.kalahBest(b, 6) : pickRand([0, 1, 2, 3, 4, 5].filter((p) => b[p]));
      const r = A.kalahMove(b, pit, side);
      b = r.board;
      if (b.reduce((x, y) => x + y, 0) !== 48) conserved = false;
      if (!r.again) side = (1 - side) as 0 | 1;
    }
    if (b[13] > b[6]) w++;
  }
  ok(conserved, "만칼라 씨앗 48개 보존");
  ok(w >= 7, `만칼라 AI 승리 (${w}/8)`);
}
// 체커: 잡기 의무, AI 승률, 계산 시간
{
  const b = Array(64).fill(0);
  b[5 * 8 + 2] = 1;
  b[4 * 8 + 3] = -1;
  b[7 * 8 + 7] = 1;
  const ms = A.checkersMoves(b, 1);
  ok(ms.length === 1 && ms[0].caps.length === 1, "체커 잡을 수 있으면 잡기만 허용");
  let w = 0;
  for (let g = 0; g < 5; g++) {
    let s = A.checkersInit();
    let side: 1 | -1 = 1;
    for (let n = 0; n < 300; n++) {
      const list = A.checkersMoves(s, side);
      if (!list.length) break;
      s = A.checkersApply(s, side === -1 ? A.checkersBest(s, 4)! : pickRand(list));
      side = side === 1 ? -1 : 1;
    }
    if (!A.checkersMoves(s, 1).length) w++;
  }
  ok(w >= 4, `체커 AI 승리 (${w}/5)`);
  const t = Date.now();
  A.checkersBest(A.checkersInit(), 6);
  ok(Date.now() - t < 1500, `체커 어려움 첫 수 ${Date.now() - t}ms`);
}
// 도트 앤 박스
{
  const lines = Array(A.dbLines(4)).fill(false);
  for (let k = 0; k < 100 && lines.some((v) => !v); k++) lines[A.dbBest(4, lines)] = true;
  ok(lines.every(Boolean), "도트 앤 박스 AI 가 판을 끝까지 채움");
}
// 퍼즐
{
  let g = L.spawn2048(L.spawn2048(Array(16).fill(0)));
  let n = 0;
  while (L.canMove2048(g) && n < 3000) {
    const d = (["L", "D", "R", "U"] as const).find((x) => L.slide2048(g, x).moved)!;
    g = L.spawn2048(L.slide2048(g, d).g);
    n++;
  }
  ok(n > 50, `2048 끝까지 진행 (${n}수, 최대 ${Math.max(...g)})`);
  ok(L.slide2048([2, 2, 2, 2, 0, 0, 0, 0, 4, 0, 4, 8, 0, 0, 0, 0], "L").g.slice(0, 4).join() === "4,4,0,0", "2048 한 번에 한 번씩만 합쳐짐");
  const f = L.mineField(9, 9, 10, 40);
  ok(f.filter(Boolean).length === 10 && !f[40] && L.neighbors(40, 9, 9).every((i) => !f[i]), "지뢰 수 정확 + 첫 칸 주변 안전");
  ok([3, 4, 5].every((n) => !L.solved15(L.shuffle15(n, n * n * 30))), "15 퍼즐 섞기");
  ok([5, 8, 10].every((n) => L.lineSolve(n, L.makeNonogram(n))), "네모로직 추리만으로 풀림");
  const gm = L.makeGems(8, 8, 6);
  ok(L.findMatches(gm, 8, 8).size === 0 && L.hasMove(gm, 8, 8), "보석판: 처음엔 터질 게 없고 움직일 수 있음");
  const mz = L.makeMaze(12, 12);
  const seen = new Set([0]);
  const st = [0];
  while (st.length) {
    const c = st.pop()!;
    [[0, -12], [1, 1], [2, 12], [3, -1]].forEach(([d, o]) => {
      if (!mz[c][d] && !seen.has(c + o)) {
        seen.add(c + o);
        st.push(c + o);
      }
    });
  }
  ok(seen.size === 144, "미로 모든 칸 연결");
}
// 서바이벌
{
  ok(S.allHaps(S.makeHapBoard(2, 6)).length >= 2, "결합 판에 합이 2개 이상");
  ok(S.isHap([0, 0, 0], [1, 1, 1], [2, 2, 2]) && !S.isHap([0, 0, 0], [0, 1, 1], [1, 2, 2]), "결합 판정");
  let w31 = 0;
  for (let g = 0; g < 30; g++) {
    let c = 0;
    let turn = 0;
    for (;;) {
      c = Math.min(31, c + (turn === 1 ? S.g31Best(c) : 1 + Math.floor(Math.random() * 3)));
      if (c >= 31) {
        if (turn === 0) w31++;
        break;
      }
      turn ^= 1;
    }
  }
  ok(w31 >= 28, `31 게임 필승 AI (${w31}/30)`);
  let wn = 0;
  for (let g = 0; g < 20; g++) {
    const h = [3, 4, 5];
    let turn = 0;
    for (;;) {
      let i: number;
      let k: number;
      if (turn === 1) [i, k] = S.nimBest(h);
      else {
        i = pickRand(h.map((v, j) => (v ? j : -1)).filter((j) => j >= 0));
        k = 1 + Math.floor(Math.random() * h[i]);
      }
      h[i] -= k;
      if (h.every((v) => !v)) {
        if (turn === 1) wn++;
        break;
      }
      turn ^= 1;
    }
  }
  ok(wn >= 18, `님 게임 AI (${wn}/20)`);
  let wj = 0;
  for (let g = 0; g < 6; g++) {
    let s: S.JState = { b: S.JANGGI_INIT(), hand: [[], []] };
    let side: 1 | -1 = 1;
    for (let n = 0; n < 200; n++) {
      if (S.jKingHome(s, side)) {
        if (side === -1) wj++;
        break;
      }
      s = S.jApply(s, side === -1 ? S.jBest(s, 4)! : pickRand(S.jMoves(s, side)), side);
      const w = S.jWinner(s);
      if (w) {
        if (w === -1) wj++;
        break;
      }
      side = side === 1 ? -1 : 1;
    }
  }
  ok(wj >= 5, `십이장기 AI 승리 (${wj}/6)`);
  ok(S.auctionScore([3, 4, 5, 10, 20, 21], 5) === 28, "마이너스 경매 연속 숫자 점수");
  ok(S.solveTarget([1, 1, 5, 8]) !== null && S.solveTarget([1, 1, 1, 1]) === null, "10 만들기 풀이기");
  for (let i = 0; i < 20; i++) if (!S.solveTarget(S.makeTenPuzzle())) ok(false, "10 만들기 풀 수 없는 문제");
}
// 체스: 경우의 수(perft)로 규칙 검증 + AI 가 무작위 상대를 이겨요
{
  const s0 = chessInit();
  ok(perft(s0, 3) === 8902, "체스 초기 위치 perft(3) = 8902");
  const b: string[] = [];
  for (const ch of "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R".replace(/\//g, "")) {
    if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push("");
    else b.push(ch);
  }
  const kiwi: CState = { b, turn: "w", castle: "KQkq", ep: -1, half: 0 };
  ok(perft(kiwi, 2) === 2039, "체스 캐슬링·앙파상 포함 위치 perft(2) = 2039");
  let st = chessInit();
  let res: string | null = null;
  for (let ply = 0; ply < 160 && !(res = chessStatus(st)); ply++) {
    const ms = chessMoves(st);
    st = chessApply(st, st.turn === "b" ? chessBest(st, 2)! : pickRand(ms));
  }
  ok(res === "mate" && st.turn === "w", `체스 AI 가 무작위 상대를 체크메이트 (${res})`);
}
// 포격전: 완벽 조준이면 맞힐 수 있어야 해요
for (const [k, m] of Object.entries(MODES)) {
  let hits = 0;
  for (let g = 0; g < 8; g++) {
    const ter = makeTerrain(m.terrain);
    const a = { x: k === "island" ? 140 : 120, y: 0, hp: 100, angle: 45, power: 60, human: true };
    const b = { x: k === "island" ? 580 : 600, y: 0, hp: 100, angle: 45, power: 60, human: false };
    a.y = groundY(ter, a.x);
    b.y = groundY(ter, b.x);
    const wind = Math.round((Math.random() * 2 - 1) * m.windMax);
    const aim = aiAim(b, a, wind, m, ter, 1);
    const r = simulate(b, aim.angle, aim.power, wind, m.gravity, ter, aim.dir, [a]);
    if (damage(a, r.x, r.y, r.hit === "tank") > 0) hits++;
  }
  ok(hits >= 6, `포격전(${k}) 완벽 조준 명중 ${hits}/8`);
}

if (fail) {
  console.error(`\n로직 점검 실패 ${fail}건`);
  process.exit(1);
}
console.log("\n로직 점검 통과");
