export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 게임 화면(.shell-body)이 지금 화면에 충분히 보이는지.
 * 보일 때만 스페이스·방향키의 기본 동작(페이지 스크롤)을 막아, 아래 설명 글을 읽을 때는 평소처럼 스크롤되게 해요.
 */
export function gameAreaInView(): boolean {
  if (typeof document === "undefined") return false;
  const el = document.querySelector(".shell-body");
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
  return visible > Math.min(r.height, window.innerHeight) * 0.4;
}

/** 게임 조작에 쓰는 키(누르면 페이지가 스크롤되는 키) */
export const SCROLL_KEYS = new Set([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown"]);
