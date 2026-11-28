import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Flood from "../../src/games/flood/Flood";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "색 채우기",
  description: getGame("flood").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("flood")}>
      <Flood />
    </GameShell>
  );
}
