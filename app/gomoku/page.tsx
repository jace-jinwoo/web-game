import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Gomoku from "../../src/games/gomoku/Gomoku";
import { getGame } from "../../lib/games";

export const metadata: Metadata = { title: "오목" };

export default function Page() {
  return (
    <GameShell game={getGame("gomoku")}>
      <Gomoku />
    </GameShell>
  );
}
