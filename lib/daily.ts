import { tr } from "./tr";

/**
 * 재방문 기능(오늘의 퍼즐·연속 기록·내 기록 백업). 로그인 없이 이 기기의 브라우저에만 저장해요.
 */

/** 한국 시간 기준 오늘 날짜 (YYYY-MM-DD) */
export function todayKST(d: Date = new Date()): string {
  return new Date(d.getTime() + 9 * 3600_000).toISOString().slice(0, 10);
}

/** 날짜 + 게임 이름으로 만드는 시드. 같은 날엔 모두 같은 퍼즐을 받아요. */
export function dailySeed(date: string, game: string): number {
  let h = 2166136261;
  for (const ch of `${date}:${game}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const DAYS_KEY = "minigames:days";
const DAILY_KEY = (game: string, date: string) => `minigames:daily:${game}:${date}`;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* 저장소를 못 쓰는 환경 */
  }
}

/** 오늘 게임을 했다고 기록 (연속 기록 계산용). 하루에 여러 번 불러도 한 번만 남아요. */
export function markPlayedToday(game: string) {
  const today = todayKST();
  const days = read<Record<string, string[]>>(DAYS_KEY, {});
  const list = days[today] ?? [];
  if (list.includes(game)) return;
  days[today] = [...list, game];
  // 최근 400일만 보관
  const keys = Object.keys(days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 400))) delete days[k];
  write(DAYS_KEY, days);
  window.dispatchEvent(new Event("minigames:progress"));
}

export type Streak = { current: number; best: number; today: string[]; totalDays: number };

const prevDay = (date: string) => todayKST(new Date(new Date(`${date}T00:00:00+09:00`).getTime() - 3600_000));

/** 연속 플레이 일수: 오늘(또는 아직 안 했다면 어제)까지 끊기지 않고 이어진 날 수 */
export function getStreak(): Streak {
  const days = read<Record<string, string[]>>(DAYS_KEY, {});
  const set = new Set(Object.keys(days).filter((k) => days[k]?.length));
  const today = todayKST();
  let cur = 0;
  let d = set.has(today) ? today : prevDay(today);
  while (set.has(d)) {
    cur += 1;
    d = prevDay(d);
  }
  let best = 0;
  let run = 0;
  let last = "";
  for (const day of [...set].sort()) {
    run = last && prevDay(day) === last ? run + 1 : 1;
    best = Math.max(best, run);
    last = day;
  }
  return { current: cur, best: Math.max(best, cur), today: days[today] ?? [], totalDays: set.size };
}

/** 오늘의 퍼즐 결과 저장·조회 */
export function saveDaily(game: string, result: Record<string, number | string>) {
  write(DAILY_KEY(game, todayKST()), result);
  markPlayedToday(game);
}
export function getDaily(game: string, date = todayKST()): Record<string, number | string> | null {
  return read<Record<string, number | string> | null>(DAILY_KEY(game, date), null);
}

/** 이 사이트가 기기에 저장한 모든 기록 (백업용) */
export function exportRecords(): string {
  const data: Record<string, string> = {};
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith("minigames:")) data[k] = window.localStorage.getItem(k) ?? "";
    }
  } catch {
    /* 무시 */
  }
  const json = JSON.stringify({ v: 1, at: new Date().toISOString(), data });
  return btoa(unescape(encodeURIComponent(json)));
}

/** 백업 코드로 기록을 되돌려요. 성공하면 되돌린 항목 수를 돌려줘요. */
export function importRecords(code: string): number {
  const json = JSON.parse(decodeURIComponent(escape(atob(code.trim())))) as { v: number; data: Record<string, string> };
  if (json.v !== 1 || typeof json.data !== "object") throw new Error(tr("형식이 맞지 않아요"));
  let n = 0;
  for (const [k, v] of Object.entries(json.data)) {
    if (!k.startsWith("minigames:") || typeof v !== "string") continue;
    window.localStorage.setItem(k, v);
    n += 1;
  }
  window.dispatchEvent(new Event("minigames:progress"));
  return n;
}
