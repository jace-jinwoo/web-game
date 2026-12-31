import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Sudoku from "../../../src/games/sudoku/Sudoku";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("sudoku");

export default function Page() {
  return (
    <GameShell game={getGame("sudoku")}>
      <Sudoku />
    </GameShell>
  );
}
