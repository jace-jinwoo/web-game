import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import NumberStrike from "../../components/games/NumberStrike";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "숫자 스트라이크",
  description: getGame("strike").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("strike")}>
      <NumberStrike />
    </GameShell>
  );
}
