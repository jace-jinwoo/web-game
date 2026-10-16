import { shuffle } from "./utils";

/**
 * 최근에 본 항목을 브라우저에 기억해 두었다가, 다음 판에는 아직 안 본 항목을 먼저 내줘요.
 * 모두 보면 기록을 비우고 처음부터 다시 섞어요. (저장소를 못 쓰는 환경이면 그냥 무작위)
 */
export function pickUnseen<T>(
  items: readonly T[],
  idOf: (item: T) => string,
  count: number,
  storageKey: string,
): T[] {
  let seen = new Set<string>();
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) seen = new Set(JSON.parse(raw) as string[]);
  } catch {
    /* 무시 */
  }

  let fresh = items.filter((it) => !seen.has(idOf(it)));
  if (fresh.length < count) {
    seen = new Set();
    fresh = [...items];
  }

  const picked = shuffle(fresh).slice(0, count);
  picked.forEach((it) => seen.add(idOf(it)));

  try {
    window.localStorage.setItem(storageKey, JSON.stringify([...seen]));
  } catch {
    /* 무시 */
  }
  return picked;
}
