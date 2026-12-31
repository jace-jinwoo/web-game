import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Reversi from "../../../src/games/reversi/Reversi";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("reversi");

export default function Page() {
  return (
    <GameShell game={getGame("reversi")}>
      <Reversi />
    </GameShell>
  );
}
