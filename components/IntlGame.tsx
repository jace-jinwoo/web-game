"use client";

import type { ComponentType } from "react";
import { QUIZ_SLUGS } from "../src/quiz/slugs";
import GameLoader, { lazy, type Mod } from "./GameLoader";

/** 영어·일본어 게임 화면. 예전 게임도 문구를 먼저 채운 뒤에 불러오도록 여기서는 모두 나눠 불러와요 (게임 코드는 한국어와 같아요) */
const old = (f: () => Promise<{ default: ComponentType }>) => lazy(f as () => Promise<Mod>);
const OLD: Record<string, ReturnType<typeof lazy>> = {
  blocks: old(() => import("./games/BlockStack")),
  strike: old(() => import("./games/NumberStrike")),
  twenty: old(() => import("./games/TwentyQuestions")),
  sudoku: old(() => import("../src/games/sudoku/Sudoku")),
  memory: old(() => import("../src/games/memory/Memory")),
  flood: old(() => import("../src/games/flood/Flood")),
  hangman: old(() => import("../src/games/hangman/Hangman")),
  spot: old(() => import("../src/games/spot/Spot")),
  reaction: old(() => import("../src/games/reaction/Reaction")),
  shooter: old(() => import("../src/games/shooter/Shooter")),
  breakout: old(() => import("../src/games/breakout/Breakout")),
  gomoku: old(() => import("../src/games/gomoku/Gomoku")),
  reversi: old(() => import("../src/games/reversi/Reversi")),
};

export default function IntlGame({ slug, name }: { slug: string; name: string }) {
  const C = QUIZ_SLUGS.has(slug) ? undefined : OLD[slug];
  return C ? <C slug={slug} name={name} /> : <GameLoader slug={slug} name={name} />;
}
