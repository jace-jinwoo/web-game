/** OG 이미지 생성용 게임 목록(JSON)을 출력해요: npx tsx scripts/dump-games.ts [ko|en|ja] > /tmp/games.json */
import type { Lang } from "../lib/i18n/lang";
import { siteOf } from "../lib/i18n/site";

const { games, groups, guides } = siteOf((process.argv[2] ?? "ko") as Lang);
console.log(JSON.stringify(games.map((g) => ({ ...g, group: guides[g.slug] ? groups[guides[g.slug].group].title : "" }))));
