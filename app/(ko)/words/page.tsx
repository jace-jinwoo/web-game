import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import WordCross from "../../../components/games/WordCross";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("words");

export default function Page() {
  return (
    <GameShell game={getGame("words")}>
      <WordCross />
    </GameShell>
  );
}
