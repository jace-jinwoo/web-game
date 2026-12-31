import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Reaction from "../../../src/games/reaction/Reaction";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("reaction");

export default function Page() {
  return (
    <GameShell game={getGame("reaction")}>
      <Reaction />
    </GameShell>
  );
}
