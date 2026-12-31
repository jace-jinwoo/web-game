import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Breakout from "../../../src/games/breakout/Breakout";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("breakout");

export default function Page() {
  return (
    <GameShell game={getGame("breakout")}>
      <Breakout />
    </GameShell>
  );
}
