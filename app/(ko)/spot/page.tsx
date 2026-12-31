import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Spot from "../../../src/games/spot/Spot";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("spot");

export default function Page() {
  return (
    <GameShell game={getGame("spot")}>
      <Spot />
    </GameShell>
  );
}
