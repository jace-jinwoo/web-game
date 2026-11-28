import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import ReplyGame from "../../components/games/ReplyGame";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "딱 한마디",
  description: getGame("reply").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("reply")}>
      <ReplyGame />
    </GameShell>
  );
}
