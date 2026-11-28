import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Reaction from "../../src/games/reaction/Reaction";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "반응속도 테스트",
  description: getGame("reaction").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("reaction")}>
      <Reaction />
    </GameShell>
  );
}
