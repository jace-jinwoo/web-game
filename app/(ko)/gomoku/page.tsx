import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Gomoku from "../../../src/games/gomoku/Gomoku";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("gomoku");

export default function Page() {
  return (
    <GameShell game={getGame("gomoku")}>
      <Gomoku />
    </GameShell>
  );
}
