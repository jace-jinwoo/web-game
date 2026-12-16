import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "../lib/seo";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "미니게임",
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#0f1226",
    theme_color: "#0f1226",
    lang: "ko",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}
