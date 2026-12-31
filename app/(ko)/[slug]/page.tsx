import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GameShell from "../../../components/GameShell";
import GameLoader from "../../../components/GameLoader";
import { CATALOG, CATALOG_BY_SLUG } from "../../../lib/catalog";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

/** 새로 추가한 게임 페이지: 빌드할 때 게임마다 정적 HTML 을 만들어요. */
export const dynamicParams = false;

export function generateStaticParams() {
  return CATALOG.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return gameMetadata(slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = CATALOG_BY_SLUG[slug];
  if (!entry) notFound();
  return (
    <GameShell game={getGame(slug)}>
      <GameLoader slug={slug} name={entry.title} />
    </GameShell>
  );
}
