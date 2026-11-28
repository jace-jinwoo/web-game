import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Reversi from "../../src/games/reversi/Reversi";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "리버시",
  description: getGame("reversi").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("reversi")}>
      <Reversi />
    </GameShell>
  );
}
