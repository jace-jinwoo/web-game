import type { WordPack } from "../tr";

/** 영어 낱말 자료: 행맨(분류|낱말…)과 산성비 타자에 써요. 모두 흔히 쓰는 낱말이에요. */
const HANGMAN = `
Animals|elephant|giraffe|penguin|dolphin|squirrel|kangaroo|butterfly|crocodile|hedgehog|octopus|parrot|rabbit|turtle|leopard|camel|hamster|sparrow|jellyfish|gorilla|panther
Food|pancake|sandwich|spaghetti|chocolate|popcorn|burger|noodles|omelet|cookie|yogurt|cheese|pudding|sausage|biscuit|honey|muffin|pizza|cereal
Fruit & vegetables|banana|strawberry|pineapple|watermelon|cherry|carrot|potato|tomato|broccoli|pumpkin|cucumber|spinach|orange|coconut|mushroom|onion|lemon|avocado
Things at home|umbrella|scissors|blanket|mirror|pillow|toothbrush|computer|keyboard|lantern|kettle|backpack|calendar|bicycle|curtain|candle|bucket|ladder|envelope|hammer|wallet
Places|library|hospital|airport|museum|restaurant|playground|bakery|castle|theater|stadium|factory|village|harbor|kitchen|garden|market|pharmacy|lighthouse
Nature|rainbow|volcano|waterfall|thunder|glacier|desert|island|mountain|sunshine|tornado|earthquake|meadow|forest|galaxy|snowflake|lagoon
Jobs|teacher|doctor|pilot|farmer|dentist|carpenter|scientist|astronaut|musician|firefighter|librarian|plumber|photographer|baker
Sports & fun|basketball|swimming|football|volleyball|gymnastics|skating|archery|puzzle|guitar|birthday|holiday|adventure|treasure|wizard|dragon|robot
`;
const hangman = HANGMAN.trim().split("\n").flatMap((l) => {
  const [cat, ...ws] = l.split("|");
  return ws.map((word) => ({ cat, word: word.toUpperCase() }));
});
const MORE =
  "apple river stone cloud smile dream paper music dance light night morning summer winter spring autumn window door table chair bottle spoon fork plate pencil school friend family brother sister mother father story letter number color yellow purple silver golden happy brave quick quiet clever gentle simple strong bright ocean beach shell sand wave storm wind snow rain leaf tree flower grass seed root bird horse sheep tiger mouse zebra whale shark snake frog bread butter sugar salt pepper soup salad juice water coffee tea milk train truck ticket travel bridge street corner ground planet rocket moon star earth space secret answer question reason memory moment minute second hour week month year button pocket jacket sweater shoes gloves scarf ribbon camera screen signal engine wheel metal glass wooden cotton leather jump climb throw catch laugh listen write read draw paint build carry follow finish begin travel return remember imagine discover explore".split(" ");

const words: WordPack = {
  lang: "en",
  hangman,
  keys: ["ABCDEF", "GHIJKL", "MNOPQR", "STUVWX", "YZ"].map((r) => [...r]),
  typing: [...new Set([...hangman.map((h) => h.word.toLowerCase()), ...MORE])],
};
export default words;
