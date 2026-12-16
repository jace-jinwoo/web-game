import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      // 네이버 소유 확인: /naver<무엇이든>.html → 리다이렉트 없이 200 응답 (app/naver-verify/[file]/route.ts)
      { source: "/:file(naver[A-Za-z0-9_-]*\\.html)", destination: "/naver-verify/:file" },
    ];
  },
};

export default nextConfig;
