import type { MoodName } from "./sound";

/** 게임마다 어울리는 배경음악 분위기. null 이면 배경음악 없이 효과음만 (소리·박자가 게임 요소인 경우) */
const MOOD: Record<string, MoodName | null> = {
  snake: "arcade", "meteor-dodge": "space", "flap-bird": "cute", "dino-run": "rush", "sky-jump": "cute", "alien-invasion": "space", "maze-muncher": "arcade", "ping-pong": "arcade",
  "road-cross": "cute", "meteor-hunt": "space", "missile-defense": "battle", shooter: "battle", breakout: "arcade", reaction: null, blocks: "arcade",
  "tank-fortress": "battle", alkkagi: "korean", janggi: "korean", janggi12: "tense", "monster-raise": "cute", "hero-rpg": "quest", "water-bomb": "rush", "bubble-shooter": "cute",
  "germ-war": "arcade", sachunsung: "korean", "typing-rain": "rush", sokoban: "calm", "land-grab": "arcade", "road-racer": "rush", "dance-step": null, "jelly-pop": "cute",
  "street-fight": "battle", "ladder-squirrel": "arcade",
  chess: "calm", gomoku: "calm", reversi: "calm", "connect-four": "quiz", checkers: "calm", "dots-boxes": "quiz", mancala: "calm",
  "hap-game": "tense", "black-white": "tense", "indian-poker": "tense", "minus-auction": "tense", game31: "quiz", "make-ten": "quiz", "odd-even": "tense",
  "1to50": "rush", "whack-mole": "rush", stroop: "rush", "tap-speed": "rush", "stack-tower": "cute", simon: null, "speed-math": "rush", "ten-seconds": null, "odd-color": "quiz",
  "rps-rush": "rush", "number-memory": "calm", "keep-up": "cute", "gem-match": "cute", twenty: "tense", strike: "quiz", spot: "quiz", memory: "cute", hangman: "cute",
};
const BY_GROUP: Record<string, MoodName> = { quiz: "quiz", word: "calm", puzzle: "calm", board: "calm", arcade: "arcade", snack: "rush", survival: "tense", brain: "quiz", retro: "arcade" };

export const moodOf = (slug: string, group?: string): MoodName | null => (slug in MOOD ? MOOD[slug] : (BY_GROUP[group ?? ""] ?? "calm"));
