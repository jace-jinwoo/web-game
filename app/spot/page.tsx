import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Spot from "../../src/games/spot/Spot";
import { getGame } from "../../lib/games";

export const metadata: Metadata = { title: "틀린그림찾기" };

export default function Page() {
  return (
    <GameShell game={getGame("spot")}>
      <Spot />
    </GameShell>
  );
}
