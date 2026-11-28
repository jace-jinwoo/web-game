import type { Metadata } from "next";
import GameShell from "../../components/GameShell";
import BlockStack from "../../components/games/BlockStack";
import { getGame } from "../../lib/games";

export const metadata: Metadata = {
  title: "블록 쌓기",
  description: getGame("blocks").tagline,
};

export default function Page() {
  return (
    <GameShell game={getGame("blocks")}>
      <BlockStack />
    </GameShell>
  );
}
