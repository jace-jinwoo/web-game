"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { usePathname } from "next/navigation";
import { splitPath } from "../lib/i18n/lang";
import { uiTr } from "../lib/i18n/ui";
import { setDict, setWords } from "../lib/tr";
import { isChunkError, reloadOnce } from "../lib/chunkReload";
import { QUIZ_SLUGS } from "../src/quiz/slugs";

/**
 * 새 게임 로더: 게임마다 코드를 따로 나눠(코드 분할) 그 게임 페이지에서만 내려받아요.
 * 홈·다른 게임 페이지의 로딩 속도에 영향을 주지 않아요.
 */
function Loading() {
  return <div className="game-loading">{uiTr(splitPath(usePathname()).lang)("게임을 불러오는 중…")}</div>;
}
const loading = () => <Loading />;
/** 영어·일본어 화면이면 게임 코드보다 먼저 그 언어의 문구와 낱말을 채워요 (한국어는 바로 지나가요) */
let ready: Promise<void> | null = null;
export function withLang<T>(f: () => Promise<T>): Promise<T> {
  const lang = document.documentElement.lang;
  if (lang !== "en" && lang !== "ja") return f();
  ready ??= (lang === "en" ? Promise.all([import("../lib/i18n/game.en"), import("../lib/i18n/words.en")]) : Promise.all([import("../lib/i18n/game.ja"), import("../lib/i18n/words.ja")])).then(
    ([d, w]) => {
      setDict(d.default);
      setWords(w.default);
    },
    (e) => {
      ready = null;
      throw e;
    },
  );
  return ready.then(f);
}
export type Mod = { default: ComponentType<{ slug: string; name: string }> };
/** 불러오기가 실패하면 한 번 더 시도하고, 배포가 바뀌어 옛 조각이 없으면 페이지를 새로 고쳐요 */
const retry = (f: () => Promise<Mod>) => () =>
  withLang(f)
    .catch(() => new Promise<Mod>((r) => setTimeout(() => r(withLang(f)), 800)))
    .catch((e) => {
      if (isChunkError(e) && reloadOnce()) return new Promise<Mod>(() => {});
      throw e;
    });
export const lazy = (f: () => Promise<Mod>) => dynamic(retry(f), { ssr: false, loading });

const Quiz = lazy(() => import("../src/quiz/QuizEntry"));

const GAMES: Record<string, ComponentType<{ slug: string; name: string }>> = {
  "snake": lazy(() => import("../src/arcade/Snake")),
  "meteor-dodge": lazy(() => import("../src/arcade/Dodge")),
  "flap-bird": lazy(() => import("../src/arcade/Flappy")),
  "dino-run": lazy(() => import("../src/arcade/Runner")),
  "sky-jump": lazy(() => import("../src/arcade/Doodle")),
  "alien-invasion": lazy(() => import("../src/arcade/Invaders")),
  "maze-muncher": lazy(() => import("../src/arcade/MazeEater")),
  "ping-pong": lazy(() => import("../src/arcade/Pong")),
  "road-cross": lazy(() => import("../src/arcade/Crossy")),
  "meteor-hunt": lazy(() => import("../src/arcade/Asteroids")),
  "missile-defense": lazy(() => import("../src/arcade/Missile")),
  "tank-fortress": lazy(() => import("../src/fortress/Fortress")),
  "chess": lazy(() => import("../src/board/Chess")),
  "connect-four": lazy(() => import("../src/board/Connect4")),
  "checkers": lazy(() => import("../src/board/Checkers")),
  "dots-boxes": lazy(() => import("../src/board/DotsBoxes")),
  "mancala": lazy(() => import("../src/board/Mancala")),
  "2048": lazy(() => import("../src/board/Game2048")),
  "minesweeper": lazy(() => import("../src/board/Minesweeper")),
  "fifteen-puzzle": lazy(() => import("../src/board/Fifteen")),
  "lights-out": lazy(() => import("../src/board/LightsOut")),
  "hanoi": lazy(() => import("../src/board/Hanoi")),
  "nonogram": lazy(() => import("../src/board/Nonogram")),
  "maze": lazy(() => import("../src/board/Maze")),
  "gem-match": lazy(() => import("../src/board/Match3")),
  "solitaire": lazy(() => import("../src/board/Solitaire")),
  "hap-game": lazy(() => import("../src/survival/Hap")),
  "black-white": lazy(() => import("../src/survival/BlackWhite")),
  "janggi12": lazy(() => import("../src/survival/Janggi12")),
  "indian-poker": lazy(() => import("../src/survival/IndianPoker")),
  "minus-auction": lazy(() => import("../src/survival/MinusAuction")),
  "game31": lazy(() => import("../src/survival/Game31")),
  "make-ten": lazy(() => import("../src/survival/MakeTen")),
  "odd-even": lazy(() => import("../src/survival/OddEven")),
  "1to50": lazy(() => import("../src/snack/OneToFifty")),
  "whack-mole": lazy(() => import("../src/snack/Whack")),
  "stroop": lazy(() => import("../src/snack/Stroop")),
  "tap-speed": lazy(() => import("../src/snack/TapSpeed")),
  "stack-tower": lazy(() => import("../src/snack/Stack")),
  "simon": lazy(() => import("../src/snack/Simon")),
  "speed-math": lazy(() => import("../src/snack/SpeedMath")),
  "ten-seconds": lazy(() => import("../src/snack/TenSeconds")),
  "odd-color": lazy(() => import("../src/snack/OddColor")),
  "rps-rush": lazy(() => import("../src/snack/RpsRush")),
  "number-memory": lazy(() => import("../src/snack/NumberMemory")),
  "keep-up": lazy(() => import("../src/snack/KeepUp")),
  "alkkagi": lazy(() => import("../src/retro/Alkkagi")),
  "janggi": lazy(() => import("../src/retro/Janggi")),
  "monster-raise": lazy(() => import("../src/retro/MonsterRaise")),
  "hero-rpg": lazy(() => import("../src/retro/HeroRpg")),
  "water-bomb": lazy(() => import("../src/retro/WaterBomb")),
  "bubble-shooter": lazy(() => import("../src/retro/BubbleShooter")),
  "germ-war": lazy(() => import("../src/retro/GermWar")),
  "sachunsung": lazy(() => import("../src/retro/Sachunsung")),
  "typing-rain": lazy(() => import("../src/retro/TypingRain")),
  "sokoban": lazy(() => import("../src/retro/Sokoban")),
  "land-grab": lazy(() => import("../src/retro/LandGrab")),
  "road-racer": lazy(() => import("../src/retro/RoadRacer")),
  "dance-step": lazy(() => import("../src/retro/DanceStep")),
  "jelly-pop": lazy(() => import("../src/retro/JellyPop")),
  "street-fight": lazy(() => import("../src/retro/StreetFight")),
  "ladder-squirrel": lazy(() => import("../src/retro/LadderSquirrel")),
};

/** 테스트에서 등록 여부를 확인할 때 써요 */
export const LOADER_SLUGS = Object.keys(GAMES);

export default function GameLoader({ slug, name }: { slug: string; name: string }) {
  if (QUIZ_SLUGS.has(slug)) return <Quiz slug={slug} name={name} />;
  const C = GAMES[slug];
  return C ? <C slug={slug} name={name} /> : <p className="muted">-</p>;
}
