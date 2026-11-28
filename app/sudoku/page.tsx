import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Sudoku from "../../src/games/sudoku/Sudoku";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "스도쿠",
  description: getGame("sudoku").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("sudoku")}>
      <Sudoku />
    </GameShell>
  );
}
