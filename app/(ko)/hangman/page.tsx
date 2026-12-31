import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Hangman from "../../../src/games/hangman/Hangman";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("hangman");

export default function Page() {
  return (
    <GameShell game={getGame("hangman")}>
      <Hangman />
    </GameShell>
  );
}
