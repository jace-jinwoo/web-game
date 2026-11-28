import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Shooter from "../../src/games/shooter/Shooter";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "비행기 슈팅",
  description: getGame("shooter").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("shooter")}>
      <Shooter />
    </GameShell>
  );
}
