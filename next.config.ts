import type { NextConfig } from "next";

const SITE_HOST = "minigame.jshowcase.com";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      // 네이버 소유 확인: /naver<무엇이든>.html → 리다이렉트 없이 200 응답 (app/naver-verify/[file]/route.ts)
      { source: "/:file(naver[A-Za-z0-9_-]*\\.html)", destination: "/naver-verify/:file" },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // 다른 사이트가 이 사이트를 iframe 으로 감싸 광고 부정 클릭 등에 쓰지 못하게 막아요
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
  async redirects() {
    // 운영 배포에서만: *.vercel.app 주소로 들어오면 운영 도메인으로 영구 이동 (중복 색인 방지)
    if (process.env.VERCEL_ENV !== "production") return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<sub>.+)\\.vercel\\.app" }],
        destination: `https://${SITE_HOST}/:path*`,
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
