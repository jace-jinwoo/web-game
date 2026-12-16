/**
 * 네이버 서치어드바이저 소유 확인용 응답.
 * next.config.ts 의 rewrite 로 /naver*.html 요청이 여기로 들어와요(리다이렉트 없이 내부 전달).
 * 요청된 파일 이름을 그대로 넣어 200 + 'naver-site-verification: {파일명}' 을 돌려줘요.
 */
const NAVER_FILE = /^naver[A-Za-z0-9_-]*\.html$/;

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!NAVER_FILE.test(file)) {
    return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  return new Response(`naver-site-verification: ${file}`, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
