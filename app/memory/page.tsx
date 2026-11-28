import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Memory from "../../src/games/memory/Memory";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "메모리카드",
  description: getGame("memory").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("memory")}>
      <Memory />
    </GameShell>
  );
}
