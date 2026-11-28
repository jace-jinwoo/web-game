import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Hangman from "../../src/games/hangman/Hangman";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "행맨",
  description: getGame("hangman").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("hangman")}>
      <Hangman />
    </GameShell>
  );
}
