import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Memory from "../../../src/games/memory/Memory";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("memory");

export default function Page() {
  return (
    <GameShell game={getGame("memory")}>
      <Memory />
    </GameShell>
  );
}
