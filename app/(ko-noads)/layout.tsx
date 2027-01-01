import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import SiteLayout, { rootMetadata, siteViewport } from "../../components/SiteLayout";

export const metadata: Metadata = rootMetadata("ko");
export const viewport: Viewport = siteViewport;
export default function Layout({ children }: { children: ReactNode }) {
  return <SiteLayout lang="ko" ads={false}>{children}</SiteLayout>;
}
