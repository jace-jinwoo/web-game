import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "미니게임 놀이터",
    template: "%s · 미니게임 놀이터",
  },
  description: "쉬는 시간에 가볍게 즐기는 웹 미니게임 모음",
  verification: {
    google: "1bHbH5-Aa-wk74CWkqUWQGRmZ6KMkvRetikjf8rLAnQ",    
  },
  other: {
    'google-adsense-account': 'ca-pub-4185652173034768',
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
      <body>{children}</body>
    </html>
  );
}
