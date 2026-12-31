import type { NextConfig } from "next";

/**
 * Cloudflare Workers(정적 자산)로 배포해요. `next build` 결과가 out/ 폴더의 정적 파일이 되고,
 * 보안 헤더는 public/_headers, 네이버 소유 확인은 worker/index.ts 가 맡아요.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  // 언어마다 <html lang> 이 달라 최상위 레이아웃이 셋이라, 404 화면은 따로 만들어요
  experimental: { globalNotFound: true },
  images: { unoptimized: true },
};

export default nextConfig;
