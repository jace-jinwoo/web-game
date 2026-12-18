import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import { CATEGORY_NAV } from "../lib/categories";
import "./globals.css";
import {
  AUTHOR,
  CF_BEACON_TOKEN,
  COMPANY,
  EXTRA_VERIFICATION,
  IS_PRODUCTION,
  OG_IMAGE,
  PUBLISHER,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "../lib/seo";

/** 모든 페이지에 들어가는 사이트·운영자 정보 (검색 결과의 사이트 이름, AI 검색의 출처 표시에 쓰여요) */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: ["미니게임 놀이터", "무료게임 사이트", "웹게임 모음", "Minigame Playground"],
      keywords: "무료게임, 미니게임, 웹게임, 온라인게임, 게임하기, 플래시게임, 지뢰찾기, 체스, 오목, 스도쿠, 카드게임",
      description: SITE_DESCRIPTION,
      inLanguage: "ko-KR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: PUBLISHER.name,
      legalName: COMPANY.name,
      url: PUBLISHER.url,
      logo: { "@type": "ImageObject", url: PUBLISHER.logo, width: 512, height: 512 },
      email: COMPANY.email,
      telephone: COMPANY.phone,
      taxID: COMPANY.bizNo,
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: COMPANY.email, telephone: COMPANY.phone, availableLanguage: "ko" },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR, url: `${SITE_URL}/about` }],
  creator: AUTHOR,
  publisher: COMPANY.name,
  keywords: SITE_KEYWORDS,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_NAME,
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION, images: [OG_IMAGE.url] },
  // 미리보기 배포(deploy-preview 등)는 색인하지 않아 운영 주소와 중복되지 않게 해요.
  robots: IS_PRODUCTION
    ? {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
      }
    : { index: false, follow: false },
  verification: {
    google: "1bHbH5-Aa-wk74CWkqUWQGRmZ6KMkvRetikjf8rLAnQ",
    other: EXTRA_VERIFICATION,
  },
  category: "games",
  alternates: { canonical: "/", types: { "text/plain": "/llms.txt", "application/rss+xml": [{ url: "/rss.xml", title: `${SITE_NAME} 새 게임 소식` }] } },
  other: {
    "google-adsense-account": "ca-pub-4185652173034768",
    "appbasket-verify": "ab-31fefe671182c08438",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f1226",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4185652173034768"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <SiteHeader />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
        {CF_BEACON_TOKEN && (
          // 쿠키 없는 방문 통계 (Cloudflare Web Analytics)
          <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })} />
        )}
        <footer className="site-footer">
          <nav aria-label="사이트 정보">
            <Link href="/">{SITE_NAME}</Link> · <Link href="/my">내 기록</Link> · <Link href="/about">사이트 소개</Link> · <Link href="/contact">문의하기</Link> ·{" "}
            <Link href="/privacy">개인정보처리방침</Link> · <Link href="/terms">이용약관</Link>
          </nav>
          <nav aria-label="장르별 게임">
            {CATEGORY_NAV.map((c, i) => (
              <span key={c.key}>
                {i > 0 && " · "}
                <Link href={`/category/${c.key}`}>{c.short} 게임</Link>
              </span>
            ))}
          </nav>
          <p className="company">
            회사: {COMPANY.name} | 대표자: {COMPANY.ceo} | 사업자등록번호: {COMPANY.bizNo} | 연락처: <a href={`tel:${COMPANY.phone}`}>{COMPANY.phone}</a> | 이메일:{" "}
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          </p>
          <p>{COMPANY.copyright}</p>
        </footer>
      </body>
    </html>
  );
}
