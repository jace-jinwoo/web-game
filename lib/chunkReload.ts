/**
 * 새로 배포한 뒤, 예전 화면을 열어 둔 사용자가 게임을 열면 이미 지워진 옛 코드 조각을 찾다가 오류가 나요.
 * 이런 '코드 조각 불러오기 실패'는 페이지를 한 번 새로 고치면 해결되므로 자동으로 새로 고쳐요 (무한 반복 방지).
 */
export function isChunkError(e: unknown) {
  const msg = String((e as { message?: string })?.message ?? e);
  const name = String((e as { name?: string })?.name ?? "");
  return name === "ChunkLoadError" || /Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to load chunk/i.test(msg);
}

export function reloadOnce(): boolean {
  try {
    const key = "minigames:chunk-reload";
    const last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last < 30_000) return false; // 30초 안에 또 실패하면 새로 고침을 멈춰요
    sessionStorage.setItem(key, String(Date.now()));
  } catch {
    /* 저장소를 못 써도 한 번은 새로 고쳐요 */
  }
  window.location.reload();
  return true;
}
