import { tr } from "../../lib/tr";

/** 몬스터 키우기 규칙 (저장·시간 흐름·진화·대결). 캐릭터는 모두 이 사이트에서 만든 이름이에요. */
export type Line = "fire" | "leaf" | "bolt";
export type Pet = {
  v: 1; name: string; stage: number; line: Line; gen: number;
  hunger: number; joy: number; clean: number; energy: number; power: number; exp: number;
  /** 어떤 돌봄을 많이 받았는지 → 진화 방향 */
  care: Record<Line, number>;
  sleeping: boolean; sick: boolean; wins: number; last: number;
};
export const FORMS: Record<Line, { n: string; e: string }[]> = {
  fire: [{ n: "불꼬리", e: "🦎" }, { n: "화염공룡", e: "🦖" }, { n: "폭염드래곤", e: "🐲" }],
  leaf: [{ n: "솜뭉치", e: "🐰" }, { n: "숲지기", e: "🦌" }, { n: "달빛유니콘", e: "🦄" }],
  bolt: [{ n: "번개귀", e: "🦊" }, { n: "천둥늑대", e: "🐺" }, { n: "태풍사자", e: "🦁" }],
};
export const NEED = [6, 35, 110, 240]; // 다음 단계로 진화하는 데 필요한 성장 점수
export const GRADUATE = 420;
export const formOf = (p: Pick<Pet, "stage" | "line">) => (p.stage === 0 ? { n: "신비한 알", e: "🥚" } : p.stage === 1 ? { n: "아기 몽글이", e: "🐣" } : FORMS[p.line][p.stage - 2]);
const c = (v: number) => Math.max(0, Math.min(100, v));

export function newPet(now: number, gen = 1): Pet {
  return { v: 1, name: "", stage: 0, line: "leaf", gen, hunger: 70, joy: 70, clean: 90, energy: 90, power: (gen - 1) * 3, exp: 0, care: { fire: 0, leaf: 0, bolt: 0 }, sleeping: false, sick: false, wins: 0, last: now };
}
/** 저장된 값이 망가졌으면 null */
export function readPet(raw: string | null, now: number): Pet | null {
  try {
    const p = JSON.parse(raw ?? "null");
    if (!p || p.v !== 1 || !(p.stage >= 0 && p.stage <= 4) || !FORMS[p.line as Line]) return null;
    const base = newPet(now);
    for (const k of ["hunger", "joy", "clean", "energy", "power", "exp", "wins", "gen", "last"] as const) if (!Number.isFinite(p[k])) p[k] = base[k];
    return { ...base, ...p, care: { ...base.care, ...p.care }, name: String(p.name ?? "").slice(0, 8) };
  } catch {
    return null;
  }
}
/** 시간이 흐른 만큼 상태를 바꿔요. 자리를 비운 동안은 아주 천천히만 줄고, 떠나거나 죽지 않아요. */
export function tick(p: Pet, now: number): Pet {
  const min = Math.max(0, (now - p.last) / 60000);
  if (min <= 0) return { ...p, last: now };
  const away = min > 3;
  const m = away ? 3 + Math.min(480, min - 3) * 0.12 : min;
  const low = (v: number, d: number) => (away ? Math.max(Math.min(v, 15), v - d) : c(v - d));
  const n = { ...p, last: now };
  if (p.stage > 0) {
    n.hunger = low(p.hunger, m * 2.4);
    n.clean = low(p.clean, m * 1.4);
    n.joy = low(p.joy, m * (p.sleeping ? 0.4 : 1.8));
    n.energy = p.sleeping ? c(p.energy + m * 14) : low(p.energy, m * 1.2);
    if (p.sleeping && n.energy >= 100) n.sleeping = false;
    if (!p.sick && (n.clean < 8 || n.hunger < 5)) n.sick = true;
  }
  n.exp = p.exp + Math.min(m, 40) * (p.stage === 0 ? 4 : p.sick ? 0 : 1);
  return grow(n);
}
export function grow(p: Pet): Pet {
  if (p.stage >= 4 || p.exp < NEED[p.stage]) return p;
  const n = { ...p, stage: p.stage + 1 };
  if (n.stage === 2) n.line = (Object.entries(p.care) as [Line, number][]).sort((a, b) => b[1] - a[1])[0][0];
  n.joy = c(n.joy + 20);
  n.power += n.stage * 2;
  return n;
}
export type Act = "feed" | "snack" | "play" | "wash" | "sleep" | "heal" | "warm";
/** 돌보기. 할 수 없으면 이유(문장)를 돌려줘요 */
export function doAct(p: Pet, a: Act): { p: Pet; msg: string; ok: boolean } {
  const no = (msg: string) => ({ p, msg, ok: false });
  const yes = (d: Partial<Pet>, line: Line, exp: number, msg: string) => ({ p: grow({ ...p, ...d, care: { ...p.care, [line]: p.care[line] + 1 }, exp: p.exp + exp }), msg, ok: true });
  if (a === "warm") return p.stage === 0 ? { p: grow({ ...p, exp: p.exp + 1.5 }), msg: tr("알을 따뜻하게 품어 줬어요. 안에서 꿈틀!"), ok: true } : no(tr("이미 알에서 나왔어요"));
  if (p.stage === 0) return no(tr("먼저 알을 따뜻하게 품어 주세요"));
  if (a === "sleep") return { p: { ...p, sleeping: !p.sleeping }, msg: p.sleeping ? tr("일어났어요!") : tr("쿨쿨… 기운을 채우고 있어요"), ok: true };
  if (p.sleeping) return no(tr("자고 있어요. 깨우고 나서 해 주세요"));
  if (a === "heal") return p.sick ? { p: { ...p, sick: false, joy: c(p.joy - 5), clean: Math.max(p.clean, 30), hunger: Math.max(p.hunger, 20) }, msg: tr("약을 먹고 다 나았어요"), ok: true } : no(tr("아프지 않아요"));
  if (p.sick) return no(tr("아파서 할 수 없어요. 약을 먼저 주세요"));
  if (a === "feed") return p.hunger > 92 ? no(tr("배가 불러요")) : yes({ hunger: c(p.hunger + 28), clean: c(p.clean - 4) }, "bolt", 3, tr("냠냠! 배가 든든해요"));
  if (a === "snack") return p.hunger > 97 ? no(tr("배가 불러요")) : yes({ hunger: c(p.hunger + 7), joy: c(p.joy + 12), energy: c(p.energy - 2) }, "leaf", 1.5, tr("간식이다! 신나요"));
  if (a === "wash") return p.clean > 92 ? no(tr("이미 반짝반짝해요")) : yes({ clean: 100, joy: c(p.joy + 3) }, "leaf", 3, tr("뽀득뽀득 깨끗해졌어요"));
  if (p.energy < 10) return no(tr("기운이 없어요. 재워 주세요"));
  return yes({ joy: c(p.joy + 18), energy: c(p.energy - 9), hunger: c(p.hunger - 5) }, "bolt", 4, tr("함께 놀았어요!"));
}
/** 훈련: 0~1 정확도에 따라 힘이 올라요 */
export function train(p: Pet, acc: number): { p: Pet; gain: number } {
  const gain = acc > 0.92 ? 3 : acc > 0.7 ? 2 : 1;
  return { gain, p: grow({ ...p, power: p.power + gain, energy: c(p.energy - 12), hunger: c(p.hunger - 7), clean: c(p.clean - 6), exp: p.exp + 3 + gain, care: { ...p.care, fire: p.care.fire + 1.4 } }) };
}
export type Hand = 0 | 1 | 2; // 0 공격, 1 막기, 2 기술.  공격>기술, 기술>막기, 막기>공격
export const HAND = [tr("👊 공격"), tr("🛡️ 막기"), tr("✨ 기술")];
export const beats = (a: Hand, b: Hand) => (a === 0 && b === 2) || (a === 2 && b === 1) || (a === 1 && b === 0);
export const RIVALS = [tr("🐀 들쥐단"), tr("🦇 동굴박쥐"), tr("🐗 돌진멧돼지"), tr("🦂 사막전갈"), tr("🐊 늪악어"), tr("🦅 폭풍매"), tr("🐻 바위곰"), tr("🦈 심해상어"), tr("👹 붉은도깨비"), tr("🐉 고대룡")];
export const rival = (wins: number) => ({ name: RIVALS[Math.min(RIVALS.length - 1, wins)] + (wins >= RIVALS.length ? ` +${wins - RIVALS.length + 1}` : ""), power: 4 + wins * 5 });
export const petHp = (power: number) => 40 + power * 2;
export function clash(me: Hand, foe: Hand, myPow: number, foePow: number, r = Math.random()): [number, number] {
  const d = (pow: number) => Math.round((9 + pow * 0.5) * (0.85 + r * 0.3));
  if (beats(me, foe)) return [0, d(myPow)];
  if (beats(foe, me)) return [d(foePow), 0];
  return [Math.round(d(foePow) * 0.35), Math.round(d(myPow) * 0.35)];
}
