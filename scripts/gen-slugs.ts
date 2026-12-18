/** 클라이언트에서 쓰는 가벼운 게임 목록(slug·이름·이모지)을 만들어요. 빌드 전에 자동 실행돼요. */
import { writeFileSync } from "node:fs";
import { GAMES } from "../lib/games";

const list = GAMES.map((g) => [g.slug, g.title, g.emoji]);
writeFileSync(
  new URL("../lib/slugs.ts", import.meta.url),
  `// 자동 생성 파일 (scripts/gen-slugs.ts) — 직접 고치지 마세요\nexport const GAME_LIST: [string, string, string][] = ${JSON.stringify(list)};\nexport const ALL_SLUGS = GAME_LIST.map((g) => g[0]);\n`,
);
console.log(`lib/slugs.ts: ${list.length}개`);
