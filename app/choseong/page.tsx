import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import Choseong from "../../src/games/choseong/Choseong";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "초성퀴즈",
  description: getGame("choseong").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("choseong")}>
      <Choseong />
    </GameShell>
  );
}
