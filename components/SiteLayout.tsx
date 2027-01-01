import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import SiteHeader from "./SiteHeader";
import { href, langInfo, type Lang } from "../lib/i18n/lang";
import { siteOf } from "../lib/i18n/site";
import { uiTr } from "../lib/i18n/ui";
import "../app/globals.css";
import {
  AUTHOR,
  CF_BEACON_TOKEN,
  COMPANY,
  EXTRA_VERIFICATION,
  IS_PRODUCTION,
  hreflang,
  PUBLISHER,
  SITE_KEYWORDS,
  SITE_URL,
} from "../lib/seo";

/** 모든 페이지에 들어가는 사이트·운영자 정보 (검색 결과의 사이트 이름, AI 검색의 출처 표시에 쓰여요) */
const jsonLd = (lang: Lang) => {
  const site = siteOf(lang);
  const home = `${SITE_URL}${href(lang, "/")}`.replace(/\/$/, "");
  return {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${home}/#website`,
      url: home,
      name: site.name,
      alternateName: site.altNames,
      keywords: site.keywords,
      description: site.description,
      inLanguage: langInfo(lang).iso,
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
};

/** 언어별 기본 메타데이터. 한국어 값은 예전과 같아요 */
export function rootMetadata(lang: Lang): Metadata {
  const site = siteOf(lang);
  const home = href(lang, "/");
  const image = { url: lang === "ko" ? "/og.png" : `/og/${lang}.png`, width: 1200, height: 630, alt: lang === "ko" ? "미니게임 놀이터 – 무료 온라인 게임" : site.title };
  return {
  metadataBase: new URL(SITE_URL),
  title: {
    default: site.title,
    template: `%s - ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: AUTHOR, url: `${SITE_URL}${href(lang, "/about")}` }],
  creator: AUTHOR,
  publisher: COMPANY.name,
  keywords: lang === "ko" ? SITE_KEYWORDS : site.keywords.split(", "),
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
    locale: langInfo(lang).og,
    siteName: site.name,
    url: home,
    title: site.title,
    description: site.description,
    images: [image],
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: [image.url] },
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
  alternates: { canonical: home, languages: hreflang("/"), types: lang === "ko" ? { "text/plain": "/llms.txt", "application/rss+xml": [{ url: "/rss.xml", title: `${site.name} 새 게임 소식` }] } : undefined },
  other: {
    "google-adsense-account": "ca-pub-4185652173034768",
    "appbasket-verify": "ab-31fefe671182c08438",
  },
};
}

export const siteViewport: Viewport = {
  themeColor: "#0f1226",
  width: "device-width",
  initialScale: 1,
};

/**
 * ads: 광고 스크립트를 넣을지. 기록·문의·약관처럼 콘텐츠가 아닌 화면에는 넣지 않아요(구글 광고 정책).
 * 광고가 없는 화면은 최상위 레이아웃이 따로라서(폴더 이름 noads), 게임 화면에서 넘어올 때 페이지를 새로 열어 앞 화면의 광고가 따라오지 않아요.
 */
export default function SiteLayout({ lang, lost, ads = true, children }: { lang: Lang; /** 404 화면 */ lost?: boolean; ads?: boolean; children: ReactNode }) {
  const tr = uiTr(lang);
  return (
    <html lang={langInfo(lang).html}>
      <head>
        {ads && (
          <script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4185652173034768"
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body>
        <SiteHeader lang={lang} lost={lost} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(lang)) }} />
        {children}
        {CF_BEACON_TOKEN && (
          // 쿠키 없는 방문 통계 (Cloudflare Web Analytics)
          <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })} />
        )}
        <footer className="site-footer">
          <p>
            <span>{COMPANY.name}</span> | <span>{tr("사업자등록번호 {0}", COMPANY.bizNo)}</span> |{" "}
            <span>
              {tr("문의")}{" "}<a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </span>{" "}
            ·{" "}
            <span>
              {tr("인스타그램")}{" "}
              <a href="https://www.instagram.com/your.jmarketer" target="_blank" rel="noopener noreferrer">
                @your.jmarketer
              </a>
            </span>
          </p>
          <p>
            <Link href={href(lang, "/terms")}>{tr("이용약관")}</Link> | <Link href={href(lang, "/privacy")}>{tr("개인정보처리방침")}</Link>
          </p>
          <p>{COMPANY.copyright}</p>
        </footer>
        <script async src="https://pulse.jshowcase.com/j.js" />
      </body>
    </html>
  );
}
