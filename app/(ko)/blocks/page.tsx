import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import BlockStack from "../../../components/games/BlockStack";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("blocks");

export default function Page() {
  return (
    <GameShell game={getGame("blocks")}>
      <BlockStack />
    </GameShell>
  );
}
