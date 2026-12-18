/** OG 이미지 생성용 게임 목록(JSON)을 출력해요: npx tsx scripts/dump-games.ts > /tmp/games.json */
import { GAMES } from "../lib/games";
import { GROUPS, GUIDES } from "../lib/seoContent";

console.log(JSON.stringify(GAMES.map((g) => ({ ...g, group: GUIDES[g.slug] ? GROUPS[GUIDES[g.slug].group].title : "" }))));
