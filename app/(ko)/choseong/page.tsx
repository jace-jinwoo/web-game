import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import Choseong from "../../../src/games/choseong/Choseong";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("choseong");

export default function Page() {
  return (
    <GameShell game={getGame("choseong")}>
      <Choseong />
    </GameShell>
  );
}
