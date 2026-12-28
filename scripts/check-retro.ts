/** 추억의 게임(장기·세균전·사천성·창고지기·알까기·RPG·몬스터·버블·너구리식 판) 규칙과 컴퓨터 점검 */
import { existsSync, readFileSync } from "node:fs";
import * as J from "../src/retro/janggi";
import * as G from "../src/retro/germ";
import * as C from "../src/retro/sachun";
import { parseSok, sokSolve } from "../src/retro/sokoban";
import { SOK_LEVELS } from "../src/retro/sokobanLevels";
import * as A from "../src/retro/alkkagi";
import * as R from "../src/retro/rpg";
import * as M from "../src/retro/monster";
import { COLS, FLOORS, buildLevel } from "../src/retro/LadderSquirrel";
import { makeChart } from "../src/retro/DanceStep";
import { GAMES } from "../lib/games";
import { MOODS, compose } from "../src/play/sound";

let fail = 0;
const ok = (c: boolean, m: string) => {
  if (!c) fail++;
  (c ? console.log : console.error)(c ? "✓" : "✗", m);
};
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

// 장기: 처음 자리의 수, 포 규칙, AI
{
  const b = J.jInit("HEEH", "HEEH");
  const n = J.jLegal(b, 1).length;
  ok(n === J.jLegal(b, -1).length && n > 20 && n < 45, `장기 첫 수 ${n}가지 (양쪽 같음)`);
  ok(!J.jLegal(b, 1).some((m) => b[m.f] === J.C), "포는 처음에 넘을 말이 없으면(포끼리 못 넘음) 못 움직여요");
  const e = new Int8Array(90);
  e[8 * 9 + 4] = J.K;
  e[1 * 9 + 3] = -J.K;
  e[5 * 9 + 4] = J.R;
  e[3 * 9 + 4] = -J.C;
  e[2 * 9 + 4] = -J.P;
  const rm = J.jGen(e, 1).filter((m) => m.f === 49).map((m) => m.t);
  ok(rm.includes(31) && !rm.includes(22), "차는 막은 말까지만 가고 잡을 수 있어요");
  e[9 * 9 + 3] = J.R;
  ok(J.jGen(e, 1).some((m) => m.f === 84 && m.t === 9 * 7 + 5) === false, "궁성 대각선은 내 궁이 막아요");
  let w = 0;
  let over = 0;
  for (let g = 0; g < 4; g++) {
    let s = J.jInit("HEEH", "EHHE");
    let side = 1;
    for (let k = 0; k < 160; k++) {
      const m = side === 1 ? pick(J.jLegal(s, 1)) : J.jBestMove(s, -1, 2, 400);
      if (!m) {
        if (J.jCheck(s, side)) {
          over++;
          if (side === 1) w++;
          break;
        }
      } else s = J.jDo(s, m);
      side = -side;
    }
    if (over === g) {
      over++;
      const [a, c] = J.jScore(s);
      if (c > a) w++;
    }
  }
  ok(w === 4, `장기 AI 가 무작위 상대에게 승리 (${w}/4)`);
  const t = Date.now();
  J.jBestMove(J.jInit("HEEH", "HEEH"), -1, 5, 1500);
  ok(Date.now() - t < 1800, `장기 어려움 한 수 ${Date.now() - t}ms`);
}
// 세균전
{
  let w = 0;
  for (let g = 0; g < 8; g++) {
    let b = G.germInit();
    let s = 1;
    for (let k = 0; k < 300; k++) {
      const ms = G.germMoves(b, s);
      if (!ms.length) {
        if (!G.germMoves(b, 3 - s).length) break;
      } else b = G.germApply(b, s === 2 ? G.germBest(b, 2, 2) : pick(ms), s);
      s = 3 - s;
    }
    if (b.filter((v) => v === 2).length > b.filter((v) => v === 1).length) w++;
  }
  ok(w >= 7, `세균전 AI 승리 (${w}/8)`);
  let b = G.germInit();
  let mx = 0;
  for (let k = 0; k < 24; k++) {
    const t = Date.now();
    if (!G.germMoves(b, 1 + (k % 2)).length) break; // 한쪽이 둘 곳이 없으면 그만
    b = G.germApply(b, G.germBest(b, 1 + (k % 2), 3), 1 + (k % 2));
    mx = Math.max(mx, Date.now() - t);
  }
  ok(mx < 900, `세균전 어려움 가장 오래 걸린 수 ${mx}ms`);
}
// 사천성: 끝까지 풀 수 있어요 (막히면 섞기)
{
  let good = 0;
  for (let i = 0; i < 20; i++) {
    let g = C.makeSachun(8, 10, 24);
    let guard = 0;
    while (g.t.some(Boolean) && guard++ < 200) {
      const p = C.findPair(g);
      if (!p) {
        g = C.shuffleSachun(g);
        continue;
      }
      g = { ...g, t: g.t.slice() };
      g.t[p[0]] = g.t[p[1]] = 0;
    }
    if (!g.t.some(Boolean)) good++;
  }
  ok(good === 20, `사천성 끝까지 풀기 ${good}/20`);
}
ok(SOK_LEVELS.every((l) => sokSolve(parseSok(l.map), 400000) === l.par), `창고지기 ${SOK_LEVELS.length}판 모두 풀이 있음·최소 밀기 수 일치`);
// 알까기: 잘하는 쪽이 이겨요
{
  let w = 0;
  let t = 0;
  for (let g = 0; g < 40; g++) {
    const st = A.setup(5);
    let s: 0 | 1 = (g % 2) as 0 | 1;
    for (let k = 0; k < 80; k++) {
      const t0 = Date.now();
      const f = A.aiFlick(st, s, s ? 0.95 : 0.35);
      t = Math.max(t, Date.now() - t0);
      st[f.i].vx = Math.cos(f.a) * A.MAXV * f.p;
      st[f.i].vy = Math.sin(f.a) * A.MAXV * f.p;
      for (let q = 0; q < 1500 && A.moving(st); q++) A.step(st, 1 / 120);
      const a = st.filter((x) => !x.side && !x.out).length;
      const b = st.filter((x) => x.side && !x.out).length;
      if (!a || !b) {
        if (!a && b) w++;
        break;
      }
      s = (1 - s) as 0 | 1;
    }
  }
  ok(w >= 21, `알까기 고수 승리 ${w}/40, 한 수 계산 최대 ${t}ms`);
  ok(t < 400, "알까기 계산 시간");
}
// RPG: 평범하게 하면 10층까지 깰 수 있어요
{
  const res: string[] = [];
  let clear = 0;
  for (let run = 0; run < 12; run++) {
    let h = R.newHero();
    let fights = 0;
    let deaths = 0;
    let f = 1;
    while (!h.won && fights < 900) {
      // 마을: 쉬고 살 수 있는 것을 사요
      const rest = () => {
        h = { ...h, hp: R.mhp(h), mp: R.mmp(h) };
        for (;;) {
          const w = R.WEAPONS[h.w + 1];
          const a = R.ARMORS[h.a + 1];
          if (w && h.gold >= w[2]) h = { ...h, w: h.w + 1, gold: h.gold - w[2] };
          else if (a && h.gold >= a[2]) h = { ...h, a: h.a + 1, gold: h.gold - a[2] };
          else break;
        }
        while (h.gold >= 20 && h.potion < 4) h = { ...h, potion: h.potion + 1, gold: h.gold - 20 };
      };
      rest();
      let dead = false;
      const list = [false, false, false, false, ...(f % 5 === 0 ? [true] : [])];
      for (const boss of list) {
        if (boss) rest();
        let m = R.makeMob(f, boss);
        fights++;
        for (;;) {
          const cmd = h.hp < R.mhp(h) * 0.35 ? (h.mp >= 6 ? "cure" : h.potion ? "potion" : "hit") : h.mp >= 11 ? "fire" : "hit";
          const r = R.fightTurn(h, m, cmd) ?? R.fightTurn(h, m, "hit")!;
          h = r.h;
          m = r.m;
          if (r.end === "win") break;
          if (r.end === "lose") {
            dead = true;
            break;
          }
        }
        if (dead) break;
      }
      if (dead) {
        deaths++;
        h = { ...h, gold: Math.floor(h.gold * 0.7) };
        f = Math.max(1, f - 1);
      } else {
        if (f === 10) h.won = true;
        f++;
        h.max = Math.max(h.max, f);
      }
    }
    if (h.won) clear++;
    res.push(`Lv${h.lv}/${fights}전/${deaths}패`);
  }
  ok(clear === 12, `RPG 마왕 격파 ${clear}/12 — ${res.slice(0, 5).join(", ")}`);
  for (let i = 1; i < 60; i++) {
    const fl = R.makeFloor(i);
    const goal = fl.t.findIndex((v) => v === 4 || v === 5);
    const seen = new Set([fl.me]);
    const q = [fl.me];
    for (let k = 0; k < q.length; k++) for (const n of R.around(q[k])) if (fl.t[n] !== 1 && !seen.has(n)) seen.add(n), q.push(n);
    if (!seen.has(goal)) ok(false, `RPG ${i}층 계단에 못 가요`);
  }
  ok(R.readHero('{"v":1,"lv":"x"}')?.lv === 1 && R.readHero("깨진값") === null, "RPG 망가진 저장값 처리");
}
// 몬스터: 진화·오프라인·저장
{
  let p = M.newPet(0);
  let t = 0;
  let n = 0;
  while (p.stage < 4 && n++ < 2000) {
    t += 4000;
    p = M.tick(p, t);
    const a: M.Act = p.stage === 0 ? "warm" : p.sick ? "heal" : p.sleeping ? "sleep" : p.energy < 15 ? "sleep" : p.hunger < 60 ? "feed" : p.clean < 50 ? "wash" : "play";
    if (a === "sleep" && p.sleeping && p.energy < 60) continue;
    p = M.doAct(p, a).p;
  }
  ok(p.stage === 4, `몬스터 최종 진화까지 ${Math.round(t / 60000)}분 (행동 ${n}번)`);
  const back = M.tick(p, t + 7 * 86400000);
  ok(back.stage === 4 && back.hunger >= 0 && back.exp < p.exp + 60, "일주일 비워도 떠나지 않고 성장이 뻥튀기되지 않아요");
  ok(M.readPet("{}", 0) === null && M.readPet(JSON.stringify(p), 0)?.stage === 4, "몬스터 저장값 읽기");
}
// 다람쥐: 층마다 사다리가 있고 사다리·먹이가 틈 위에 없어요
{
  let bad = 0;
  for (let i = 0; i < 400; i++) {
    const l = buildLevel(1 + (i % 25));
    for (let f = 0; f < FLOORS - 1; f++) if (!l.ladders.some((d) => d.f === f)) bad++;
    if (l.ladders.some((d) => l.gap[d.f][d.x] || l.gap[d.f + 1][d.x] || d.x < 0 || d.x >= COLS)) bad++;
    if (l.nuts.some((n) => l.gap[n.f][n.x] || n.x === undefined)) bad++;
    // 틈은 두 칸까지만 이어져요 (뛰어넘을 수 있게)
    for (const g of l.gap) if (/1{3,}/.test(g.map(Number).join(""))) bad++;
  }
  ok(!bad, "다람쥐 사다리 400판 모두 깰 수 있는 구조");
}
for (const s of [0, 1, 2]) for (const lv of ["easy", "normal", "hard"] as const) {
  const c = makeChart(s, lv);
  if (c.notes.length < 40 || c.notes.some((n) => n.lane < 0 || n.lane > 3 || !Number.isFinite(n.t))) ok(false, `리듬 악보 ${s}/${lv} ${c.notes.length}`);
}
ok(true, `리듬 악보 노트 수 ${[0, 1, 2].map((s) => ["easy", "normal", "hard"].map((l) => makeChart(s, l as "easy").notes.length).join("/")).join(" · ")}`);
for (const [k, m] of Object.entries(MOODS)) {
  const c = compose(k.length * 991, m);
  if (c.lead.length !== 64 || c.lead.some((n) => n !== null && (n < 45 || n > 100))) ok(false, `배경음악 ${k} 음역 ${Math.min(...c.lead.map((n) => n ?? 99))}~${Math.max(...c.lead.map((n) => n ?? 0))}`);
}
// 없앤 주소 → 살아 있는 게임으로 이동
{
  const all = new Set(GAMES.map((g) => g.slug));
  const lines = readFileSync(new URL("../public/_redirects", import.meta.url), "utf8").split("\n").filter((l) => / 301$/.test(l)).map((l) => l.split(" "));
  const bad = lines.filter(([a, b, c]) => c !== "301" || all.has(a.slice(1)) || !(all.has(b.slice(1)) || b.startsWith("/category/")));
  ok(!bad.length, `옛 주소 ${lines.length}개 이동 규칙 ${bad.join(" ")}`);
  const og = [...all].filter((s) => !existsSync(new URL(`../public/og/${s}.png`, import.meta.url)));
  ok(!og.length, `공유 이미지 ${og.length ? "없음: " + og.join() : "모두 있음"}`);
}
if (fail) {
  console.error(`실패 ${fail}건`);
  process.exit(1);
}
console.log("추억의 게임 점검 통과");
