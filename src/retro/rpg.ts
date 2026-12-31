import { tr } from "../../lib/tr";

/** 용사 이야기(턴제 RPG) 규칙: 성장·장비·전투·던전 만들기 */
export type Hero = { v: 1; lv: number; exp: number; hp: number; mp: number; gold: number; potion: number; w: number; a: number; max: number; won: boolean };
export const WEAPONS = [[tr("나무 막대"), 0, 0], [tr("녹슨 검"), 3, 50], [tr("강철 검"), 7, 150], [tr("기사의 검"), 12, 360], [tr("불꽃 검"), 18, 750], [tr("용사의 검"), 26, 1500]] as const;
export const ARMORS = [[tr("천 옷"), 0, 0], [tr("가죽 갑옷"), 2, 45], [tr("사슬 갑옷"), 5, 140], [tr("강철 갑옷"), 8, 330], [tr("용비늘 갑옷"), 12, 700], [tr("빛의 갑옷"), 17, 1400]] as const;
export const POTION = { price: 20, heal: 60 };
export const mhp = (h: Hero) => 44 + (h.lv - 1) * 13;
export const mmp = (h: Hero) => 12 + (h.lv - 1) * 3;
export const atk = (h: Hero) => 8 + (h.lv - 1) * 2.2 + WEAPONS[h.w][1];
export const def = (h: Hero) => 3 + (h.lv - 1) * 1.2 + ARMORS[h.a][1];
export const need = (lv: number) => 12 + lv * lv * 6;
export const newHero = (): Hero => ({ v: 1, lv: 1, exp: 0, hp: 44, mp: 12, gold: 30, potion: 2, w: 0, a: 0, max: 1, won: false });
export function readHero(raw: string | null): Hero | null {
  try {
    const h = JSON.parse(raw ?? "null");
    if (!h || h.v !== 1) return null;
    const b = newHero();
    for (const k of ["lv", "exp", "hp", "mp", "gold", "potion", "w", "a", "max"] as const) if (!Number.isFinite(h[k]) || h[k] < 0) h[k] = b[k];
    h.lv = Math.max(1, Math.floor(h.lv));
    h.max = Math.max(1, Math.floor(h.max));
    h.w = Math.min(WEAPONS.length - 1, Math.floor(h.w));
    h.a = Math.min(ARMORS.length - 1, Math.floor(h.a));
    return { ...b, ...h, hp: Math.max(1, Math.min(mhp(h), h.hp)), mp: Math.min(mmp(h), h.mp), won: !!h.won };
  } catch {
    return null;
  }
}
export type Mob = { n: string; e: string; hp: number; max: number; atk: number; def: number; exp: number; gold: number; boss: boolean };
const MOBS: [string, string][][] = [
  [[tr("말랑이"), "🟢"], [tr("들쥐"), "🐀"], [tr("박쥐"), "🦇"]],
  [[tr("독버섯"), "🍄"], [tr("거대 거미"), "🕷️"], [tr("늑대"), "🐺"]],
  [[tr("해골 병사"), "💀"], [tr("유령"), "👻"], [tr("전갈"), "🦂"]],
  [[tr("화염 도마뱀"), "🦎"], [tr("도깨비"), "👺"], [tr("골렘"), "🗿"]],
];
const BOSS: [string, string][] = [[tr("동굴의 주인 왕박쥐"), "🦇"], [tr("어둠의 마왕"), "👹"], [tr("되살아난 고대룡"), "🐲"]];
export function makeMob(floor: number, boss: boolean, r = Math.random): Mob {
  const f = floor;
  const list = MOBS[Math.min(3, Math.floor((f - 1) / 3))];
  const [n, e] = boss ? (f === 5 ? BOSS[0] : f === 10 ? BOSS[1] : BOSS[2]) : list[Math.floor(r() * list.length)];
  const k = 0.9 + r() * 0.2;
  const hp = Math.round((14 + f * 9) * (boss ? 3.4 : k));
  return { n, e, hp, max: hp, atk: (7 + f * 4.4) * (boss ? 1.3 : k), def: f * 1.3 * (boss ? 1.3 : 1), exp: Math.round((6 + f * 5.5) * (boss ? 6 : 1)), gold: Math.round((8 + f * 6) * (boss ? 7 : k)), boss };
}
export type Cmd = "hit" | "fire" | "cure" | "potion" | "run";
export type Turn = { h: Hero; m: Mob; log: string[]; end: "" | "win" | "lose" | "run"; up: number; dealt: number; took: number };
/** 한 턴: 내 행동 → 몬스터 행동. 쓸 수 없는 행동이면 null */
export function fightTurn(h0: Hero, m0: Mob, cmd: Cmd, r = Math.random): Turn | null {
  const h = { ...h0 };
  const m = { ...m0 };
  const log: string[] = [];
  const dmg = (a: number, d: number) => Math.max(1, Math.round((a - d * 0.55) * (0.88 + r() * 0.24)));
  let end: Turn["end"] = "";
  let up = 0;
  let dealt = 0;
  let took = 0;
  if (cmd === "hit") {
    const cri = r() < 0.1;
    dealt = Math.round(dmg(atk(h), m.def) * (cri ? 1.7 : 1));
    log.push(tr("{0}{1}에게 {2} 피해", cri ? tr("급소! ") : "", m.n, dealt));
  } else if (cmd === "fire") {
    if (h.mp < 5) return null;
    h.mp -= 5;
    dealt = Math.round(dmg(atk(h) * 1.9, m.def));
    log.push(tr("불꽃 베기! {0}에게 {1} 피해", m.n, dealt));
  } else if (cmd === "cure") {
    if (h.mp < 6 || h.hp >= mhp(h)) return null;
    h.mp -= 6;
    const v = Math.min(mhp(h) - h.hp, Math.round(mhp(h) * 0.45));
    h.hp += v;
    log.push(tr("치유 마법으로 체력 {0} 회복", v));
  } else if (cmd === "potion") {
    if (!h.potion || h.hp >= mhp(h)) return null;
    h.potion--;
    const v = Math.min(mhp(h) - h.hp, POTION.heal + h.lv * 4);
    h.hp += v;
    log.push(tr("물약으로 체력 {0} 회복", v));
  } else {
    if (m.boss) log.push(tr("보스에게서는 도망칠 수 없어요!"));
    else if (r() < 0.7) return { h, m, log: [tr("무사히 도망쳤어요")], end: "run", up, dealt, took };
    else log.push(tr("도망치지 못했어요!"));
  }
  m.hp = Math.max(0, m.hp - dealt);
  if (m.hp <= 0) {
    end = "win";
    h.exp += m.exp;
    h.gold += m.gold;
    log.push(tr("{0}을(를) 물리쳤어요! 경험치 {1}, 금화 {2}", m.n, m.exp, m.gold));
    while (h.exp >= need(h.lv)) {
      h.exp -= need(h.lv);
      h.lv++;
      up++;
    }
    if (up) {
      h.hp = mhp(h);
      h.mp = mmp(h);
      log.push(tr("레벨 업! 레벨 {0}이(가) 됐어요", h.lv));
    }
    return { h, m, log, end, up, dealt, took };
  }
  took = Math.round(dmg(m.atk, def(h)) * (r() < 0.06 ? 1.5 : 1));
  h.hp = Math.max(0, h.hp - took);
  log.push(tr("{0}의 공격! {1} 피해를 입었어요", m.n, took));
  if (h.hp <= 0) {
    end = "lose";
    log.push(tr("쓰러졌어요…"));
  }
  return { h, m, log, end, up, dealt, took };
}
/** 던전 한 층. 칸: 0 길 1 벽 2 몬스터 3 보물 4 계단 5 보스 6 샘물 */
export const RN = 9;
export type Floor = { t: number[]; me: number; floor: number };
export function makeFloor(floor: number, r = Math.random): Floor {
  const ri = (n: number) => Math.floor(r() * n);
  for (;;) {
    const t = Array(RN * RN).fill(0);
    for (let k = 0; k < 24; k++) t[ri(t.length)] = 1;
    const me = RN * (RN - 1) + ri(3);
    const st = ri(3) + RN - 3;
    t[me] = t[st] = 0;
    const seen = new Set([me]);
    const q = [me];
    for (let h = 0; h < q.length; h++) for (const n of around(q[h])) if (!t[n] && !seen.has(n)) {
      seen.add(n);
      q.push(n);
    }
    if (!seen.has(st) || q.length < 42) continue;
    for (let i = 0; i < t.length; i++) if (!seen.has(i)) t[i] = 1;
    const free = q.slice(4).filter((c) => c !== st);
    const put = (v: number) => (t[free.splice(ri(free.length), 1)[0]] = v);
    for (let k = 0; k < 5 + Math.min(2, Math.floor(floor / 4)); k++) put(2);
    put(3);
    if (r() < 0.6) put(3);
    if (r() < 0.55) put(6);
    // 5층마다 보스가 계단을 지켜요
    t[st] = floor % 5 === 0 ? 5 : 4;
    return { t, me, floor };
  }
}
export function around(c: number): number[] {
  const x = c % RN;
  const out: number[] = [];
  if (c >= RN) out.push(c - RN);
  if (c < RN * (RN - 1)) out.push(c + RN);
  if (x) out.push(c - 1);
  if (x < RN - 1) out.push(c + 1);
  return out;
}
/** 누른 칸까지 가는 길의 첫 칸 (중간에 몬스터·보물이 있으면 돌아가요) */
export function stepTo(f: Floor, to: number): number | null {
  if (to === f.me || f.t[to] === 1) return null;
  const prev = new Map<number, number>([[f.me, -1]]);
  const q = [f.me];
  for (let h = 0; h < q.length; h++) for (const n of around(q[h])) {
    if (prev.has(n) || f.t[n] === 1 || (f.t[n] && n !== to)) continue;
    prev.set(n, q[h]);
    if (n === to) {
      let k = n;
      while (prev.get(k) !== f.me) k = prev.get(k)!;
      return k;
    }
    q.push(n);
  }
  return null;
}
