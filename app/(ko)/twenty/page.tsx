import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import TwentyQuestions from "../../../components/games/TwentyQuestions";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("twenty");

export default function Page() {
  return (
    <GameShell game={getGame("twenty")}>
      <TwentyQuestions />
    </GameShell>
  );
}
