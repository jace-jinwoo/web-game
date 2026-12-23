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

/**
 * 이 키 입력을 게임이 받아도 되는지. 아래 경우에는 받지 않아요.
 * - Ctrl·Alt·⌘ 조합(브라우저 단축키), 글자 입력칸
 * - 게임 밖의 링크·버튼에 초점이 있을 때(메뉴를 키보드로 쓰는 중)
 * - 게임 화면이 잘 안 보일 때(아래 설명 글을 읽는 중)
 */
export function gameKeyOk(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return false;
  const t = e.target;
  if (t instanceof Element) {
    if (t.closest("input, textarea, select, [contenteditable]")) return false;
    if (t.closest("a, button, summary") && !t.closest(".shell-body")) return false;
  }
  return gameAreaInView();
}
/** Enter·스페이스가 화면 안 버튼을 이미 누르는 중인지 (단축키와 버튼이 두 번 실행되는 것을 막아요) */
export const onButton = (e: KeyboardEvent) => e.target instanceof Element && !!e.target.closest("button, a, summary");
