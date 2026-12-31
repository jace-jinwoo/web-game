import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Shooter from "../../../src/games/shooter/Shooter";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("shooter");

export default function Page() {
  return (
    <GameShell game={getGame("shooter")}>
      <Shooter />
    </GameShell>
  );
}
