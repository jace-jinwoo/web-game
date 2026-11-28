import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import TwentyQuestions from "../../components/games/TwentyQuestions";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "스무고개 탐정",
  description: getGame("twenty").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("twenty")}>
      <TwentyQuestions />
    </GameShell>
  );
}
