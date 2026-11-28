import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import WordCross from "../../components/games/WordCross";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "낱말 크로스",
  description: getGame("words").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("words")}>
      <WordCross />
    </GameShell>
  );
}
