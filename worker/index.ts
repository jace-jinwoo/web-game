/**
 * Cloudflare Worker: 정적 사이트(out/) 앞에서 네이버 소유 확인 요청만 처리해요.
 * wrangler.jsonc 의 run_worker_first 로 /naver* 요청만 이 코드가 실행되고, 나머지는 정적 파일로 바로 나가요(무료·무제한).
 *
 * 네이버 소유 확인: /naver<파일명>.html 로 오면 리다이렉트 없이 200 + 'naver-site-verification: <파일명>'.
 * 요청이 올 때마다 파일명을 로그에 남겨요(Cloudflare 대시보드 → Workers → web-game → Logs 에서 'naverVerify' 검색).
 * 네이버가 실제로 쓰는 파일명을 확인하면 NAVER_ALLOWED 에 넣어 그 이름만 응답하도록 잠가 주세요.
 */
const NAVER_ALLOWED: string[] = [];

const NAVER = /^\/(naver[A-Za-z0-9_-]*\.html)$/;

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const m = url.pathname.match(NAVER);
    if (m) {
      const file = m[1];
      console.log(JSON.stringify({ naverVerify: file, ua: request.headers.get("user-agent"), locked: NAVER_ALLOWED.length > 0 }));
      if (NAVER_ALLOWED.length === 0 || NAVER_ALLOWED.includes(file)) {
        return new Response(`naver-site-verification: ${file}`, {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
        });
      }
    }
    return env.ASSETS.fetch(request);
  },
};
