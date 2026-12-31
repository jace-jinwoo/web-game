import type { Metadata } from "next";
import GameShell from "../../../components/GameShell";
import ReplyGame from "../../../components/games/ReplyGame";
import { getGame } from "../../../lib/games";
import { gameMetadata } from "../../../lib/seo";

export const metadata: Metadata = gameMetadata("reply");

export default function Page() {
  return (
    <GameShell game={getGame("reply")}>
      <ReplyGame />
    </GameShell>
  );
}
