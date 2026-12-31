import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import NumberStrike from "../../../components/games/NumberStrike";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("strike");

export default function Page() {
  return (
    <GameShell game={getGame("strike")}>
      <NumberStrike />
    </GameShell>
  );
}
