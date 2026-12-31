import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Flood from "../../../src/games/flood/Flood";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("flood");

export default function Page() {
  return (
    <GameShell game={getGame("flood")}>
      <Flood />
    </GameShell>
  );
}
