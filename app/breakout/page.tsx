import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Breakout from "../../src/games/breakout/Breakout";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "벽돌깨기",
  description: getGame("breakout").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("breakout")}>
      <Breakout />
    </GameShell>
  );
}
