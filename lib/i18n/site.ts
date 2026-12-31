/**
 * 언어별 사이트 자료 묶음 (서버에서만 써요). 한국어는 원래 자료를 그대로, 영어·일본어는 catalog.en/ja.ts 의 글에
 * 한국어 자료의 이모지·색·분류·관련 게임을 붙여서 만들어요. 게임을 새로 넣으면 catalog.en/ja.ts 에 글을 쓰거나 lang.ts 의 MISSING 에 넣어 주세요.
 */
import { CATEGORY_NAV, CATEGORY_SEO, type CategorySeo } from "../categories";
import type { Group } from "../catalog/types";
import { DETAILS, type GameDetail } from "../gameDetails";
import { GAMES, type GameMeta } from "../games";
import { GROUPS, GUIDES, HOME_FAQ, type Guide } from "../seoContent";
import { SEARCH_WORDS, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "../seo";
import { TWENTY_TOTAL } from "../twentyData";
import * as setsEn from "../../src/quiz/sets/en";
import * as setsJa from "../../src/quiz/sets/ja";
import { buildFrom } from "../../src/quiz/buildIntl";
import { QUIZ_SLUGS, topicsFor } from "../../src/quiz/slugs";
import catEn from "./catalog.en";
import catJa from "./catalog.ja";
import { MISSING, type IntlLang, type Lang } from "./lang";
import wEn from "./words.en";
import wJa from "./words.ja";

export type Site = {
  lang: Lang; name: string; title: string; description: string; homeIntro: string; altNames: string[]; keywords: string;
  games: GameMeta[]; guides: Record<string, Guide>; details: Record<string, GameDetail>;
  groups: Record<Group, { title: string; desc: string }>; categories: Record<Group, CategorySeo>; nav: { key: Group; short: string }[];
  faq: [string, string][]; search: Record<string, string>;
};

const COMMON = {
  en: {
    "@pause": "P or Esc pauses, Enter resumes",
    "@leave": "The game pauses if you leave the page",
    "@tv": "This site has no connection with any broadcaster or show. It is our own game based on widely known rules.",
    H: "Choose the right answer. Each round has 10 questions, and you can review your mistakes at the end.",
    V: (t: number, n: number) => `${t > 1 ? `${t} topics · ` : ""}10 new questions each round from ${n}`,
    S: "Ten questions are picked for your round, avoiding ones you saw recently.|Tap an answer to see right away whether it's correct.|After 10 questions you see your score and the ones you missed. Play again for a new set.",
    P: "Click an answer, or press 1–4 and then Enter",
    M: "Tap an answer",
  },
  ja: {
    "@pause": "PかEscで一時停止、Enterで再開します",
    "@leave": "ページを離れると自動で一時停止します",
    "@tv": "このサイトは放送局や番組とは関係ありません。広く知られたルールをもとに独自に作ったゲームです。",
    H: "正しい答えを選んでください。1回10問で、最後に間違えた問題を見直せます。",
    V: (t: number, n: number) => `${t > 1 ? `${t}つのテーマ · ` : ""}全${n}問から毎回新しい10問`,
    S: "最近出た問題をなるべく避けて10問を選びます。|答えを押すと、すぐに正解がわかります。|10問終わると得点と間違えた問題が出ます。続けて新しい問題に挑戦できます。",
    P: "答えをクリックするか、1〜4キーとEnterを使います",
    M: "答えをタップします",
  },
};
const lines = (s: string) => s.trim().split("\n").filter(Boolean).length;

function parse(lang: IntlLang, raw: string) {
  const sets = lang === "en" ? setsEn : setsJa;
  const C = COMMON[lang];
  const n = (id: string) => (topicsFor(id, lang)?.map((t) => t[0]) ?? [id]).reduce((a, t) => a + buildFrom(t, sets).length, 0);
  const num: Record<string, () => number> = {
    twenty: () => TWENTY_TOTAL, hangman: () => (lang === "en" ? wEn : wJa).hangman.length, typing: () => (lang === "en" ? wEn : wJa).typing.length,
    antonym: () => lines(sets.ANTONYMS), spelling: () => lines(sets.SPELLING), proverb: () => lines(sets.PROVERBS), idiom: () => lines(sets.IDIOMS),
    korean: () => buildFrom("english-ko", sets).length, general: () => n("general-quiz"), science: () => n("science-quiz"), history: () => n("world-history"),
  };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, k) => String(num[k]())).replace(/@(pause|leave|tv)/g, (k) => C[k as "@tv"]);
  const list = (s = "") => s.split("|").map((x) => x.trim()).filter(Boolean);
  const qa = (s = ""): [string, string][] => list(s).map((x) => { const i = x.search(/[?？]/); return [x.slice(0, i + 1), x.slice(i + 1).trim()]; });
  const games: GameMeta[] = [];
  const guides: Record<string, Guide> = {};
  const details: Record<string, GameDetail> = {};
  const search: Record<string, string> = {};
  const bySlug = new Map<string, () => void>();
  for (const block of raw.trim().split(/^## /m).filter(Boolean)) {
    const [head, ...rest] = block.trim().split("\n");
    const [slug, title, words, tagline] = head.split("|");
    const f: Record<string, string> = {};
    for (const l of rest) {
      if (l === "@quiz") Object.assign(f, { H: C.H, V: C.V(topicsFor(slug, lang)?.length ?? 1, n(slug)), S: C.S, P: C.P, M: C.M });
      else f[l[0]] = fill(l.slice(2));
    }
    const ko = GAMES.find((g) => g.slug === slug);
    if (!ko || MISSING[lang].has(slug)) throw new Error(`${lang} ${slug}: 없는 게임이거나 뺀 게임이에요`);
    for (const k of "HVISTFPMBG") if (!f[k]) throw new Error(`${lang} ${slug}: ${k} 없음`);
    bySlug.set(slug, () => {
      games.push({ slug, title, emoji: ko.emoji, color: ko.color, tagline, howto: f.H, variety: f.V });
      const first = topicsFor(slug, lang)?.[0][0] ?? slug;
      guides[slug] = {
        group: GUIDES[slug].group, intro: f.I, steps: list(f.S), tips: list(f.T), faq: qa(f.F), related: GUIDES[slug].related.filter((s) => !MISSING[lang].has(s)),
        samples: QUIZ_SLUGS.has(slug) ? buildFrom(first, sets).slice(0, 5).map((q) => [q.q, q.a]) : undefined,
      };
      details[slug] = { controls: { pc: list(f.P), mobile: list(f.M) }, background: [f.B], strategy: [], faq: [], goodFor: f.G };
      search[slug] = words;
    });
  }
  // 한국어와 같은 순서로
  for (const g of GAMES) {
    if (MISSING[lang].has(g.slug)) continue;
    const add = bySlug.get(g.slug);
    if (!add) throw new Error(`${lang} ${g.slug}: 소개 글이 없어요. catalog.${lang}.ts 에 쓰거나 lang.ts 의 MISSING 에 넣어 주세요`);
    add();
  }
  return { games, guides, details, search };
}
const en = parse("en", catEn);
const ja = parse("ja", catJa);
const nEn = en.games.length;
const nJa = ja.games.length;

const SITES: Record<Lang, Site> = {
  ko: {
    lang: "ko", name: SITE_NAME, title: SITE_TITLE, description: SITE_DESCRIPTION, homeIntro: "", altNames: ["미니게임놀이터", "Minigame Playground"],
    keywords: "무료게임, 미니게임, 웹게임, 온라인게임, 게임하기, 플래시게임, 지뢰찾기, 체스, 오목, 스도쿠, 카드게임",
    games: GAMES, guides: GUIDES, details: DETAILS, groups: GROUPS, categories: CATEGORY_SEO, nav: CATEGORY_NAV, faq: HOME_FAQ, search: SEARCH_WORDS,
  },
  en: {
    lang: "en", name: "Minigame Playground", altNames: ["Mini Game Playground"], keywords: "free games, mini games, browser games, online games, no download games, puzzle games, board games, retro games",
    title: `Minigame Playground - ${nEn} Free Browser Games, No Download`,
    description: `Minigame Playground has ${nEn} free games you can play right in your browser, with no download or sign-up: Minesweeper, chess, Gomoku, retro arcade games and quizzes for PC and phone.`,
    homeIntro: `Minigame Playground is a free game site where you can play right in your browser, with no download and no sign-up. There are ${nEn} games for PC and phone: arcade games like Snake and Alien Invasion, retro favorites such as Bubble Shooter and Tank Artillery Battle, board games including chess, checkers, Gomoku and Janggi (Korean chess), puzzles like 2048, Minesweeper and nonograms, mind games against the computer, one-minute snack games, and quizzes on world capitals, proverbs and science.`,
    ...en,
    groups: {
      retro: { title: "Retro Games", desc: "Stone flicking, virtual pets, water balloons, tank battles and Korean chess: the feel of arcades and PC cafes from the 1980s to 2000s" },
      arcade: { title: "Arcade Games", desc: "Snake, Alien Invasion, Maze Muncher, Sky Shooter and more fast-moving classics" },
      board: { title: "Board Games", desc: "Chess, Gomoku, Reversi, checkers, Four in a Row and mancala against the computer" },
      puzzle: { title: "Puzzle Games", desc: "Sudoku, 2048, Minesweeper, nonograms and more puzzles to enjoy at your own pace" },
      survival: { title: "Mind Games", desc: "Bluffing, bidding and strategy games made famous by Korean brain-survival shows" },
      quiz: { title: "Quizzes", desc: "World capitals, proverbs, spelling, science and trivia, 10 questions a round" },
      word: { title: "Word Games", desc: "Guess hidden English words one letter at a time" },
      snack: { title: "Snack Games", desc: "Quick games that end in about a minute: 1 to 50, Mole Bop, Stack Tower" },
      brain: { title: "Brain Games", desc: "20 Questions, Number Strike, Matching Cards and Spot the Difference" },
    },
    nav: [{ key: "retro", short: "Retro" }, { key: "arcade", short: "Arcade" }, { key: "board", short: "Board" }, { key: "puzzle", short: "Puzzle" }, { key: "survival", short: "Mind" }, { key: "quiz", short: "Quiz" }, { key: "word", short: "Word" }, { key: "snack", short: "Snack" }, { key: "brain", short: "Brain" }],
    categories: {
      arcade: { seoTitle: "Free Arcade Games - Classic Browser Games", description: "Play Snake, Alien Invasion, Maze Muncher, Sky Shooter, Dino Run and other classic-style arcade games free in your browser, with no download.", intro: "Fast, simple games in the spirit of old arcades and early mobile phones. They work with a keyboard or a touchscreen, and your best scores are saved on your device. Most rounds last one to three minutes.", faq: [["Can I play on my phone?", "Yes. The games are made for swipes and taps as well as keyboards."], ["Do they cost anything?", "No. Every game is free and needs no sign-up."]] },
      retro: { seoTitle: "Retro Games - Free 80s, 90s and 2000s Style Games", description: "Virtual pets, tank battles, bubble shooters, rhythm games and Korean chess: retro-style games from the 1980s to 2000s, free in your browser.", intro: "New games built around the ways people played from 1980s arcades to 2000s PC cafes. All characters and music are original, and the site has no connection with the makers of older games. Every game can be played alone against the computer.", faq: [["Which Korean games are here?", "Try Alkkagi, a stone-flicking game, and Janggi, the traditional chess of Korea."], ["Is my monster or RPG hero saved?", "Yes. Monster Raising and Hero's Tale save automatically on your device."], ["Can I play online with friends?", "Not yet. All of them are one player against the computer."]] },
      board: { seoTitle: "Free Board Games vs Computer - Play Online", description: "Play chess, Gomoku, Reversi, checkers, Four in a Row, mancala and Dots and Boxes free against the computer, with no download.", intro: "Classic board games with a computer opponent, so you can play any time. The computer calculates real moves, its strength depends on the level, and your win record is saved on your device.", faq: [["Can I play alone?", "Yes. Every board game has a computer opponent."], ["Can the Hard level be beaten?", "It's tough but beatable. Start on Easy and work your way up."]] },
      puzzle: { seoTitle: "Free Puzzle Games - Sudoku, 2048, Minesweeper", description: "Minesweeper, sudoku, 2048, nonograms, the 15 Puzzle, Tower of Hanoi, Solitaire and more brain-teasing puzzles, free in your browser.", intro: "Calm puzzles to solve at your own pace. Minesweeper, nonograms and the 15 Puzzle only use boards that can be solved by logic, and your best result for each level is saved on your device.", faq: [["Are the puzzles different every time?", "Yes. Most of them create a new board each time you play."], ["Is there classic Minesweeper and Solitaire?", "Yes. Minesweeper has three levels, and Solitaire uses Klondike rules."]] },
      survival: { seoTitle: "Mind Games - Free Bluffing and Strategy Games", description: "Black and White, Blind Poker, Minus Auction, 12-Square Janggi and other bluffing and strategy games, free against the computer.", intro: "Psychological and strategic games whose rules became famous through Korean brain-survival TV shows, rebuilt so you can play alone against the computer. Chips and marbles are only scores with no money value. This is an independent site with no link to any broadcaster.", faq: [["Do I need to know the shows?", "No. The rules are explained in English on each page."], ["Is there a game with a winning strategy?", "Yes. Don't Say 31 has a perfect strategy. Look for the hint on its page."]] },
      quiz: { seoTitle: "Free Quizzes - Capitals, Spelling, Trivia, Science", description: "World capitals, English proverbs, opposites, spelling, science, history and trivia quizzes with 10 questions a round, all free.", intro: "Learn something new in a couple of minutes. Each round has 10 questions, avoids ones you've just seen, and lets you review your mistakes at the end. There is also a Korean vocabulary quiz for people learning Hangul.", faq: [["How many capitals are in the quiz?", "152 countries, which you can also practice by region."], ["Are the quizzes good for English learners?", "Yes. The proverb, opposites and spelling quizzes are made with English words and simple explanations."]] },
      word: { seoTitle: "Word Games - Free English Word Guessing", description: "Guess hidden English words before the balloons pop. A free, friendly word game for all ages, with no download.", intro: "Word games made with everyday English words. They are friendly for children learning to spell and for people learning English. Typing Rain in the retro section is another way to play with words.", faq: [["Are the words difficult?", "No. They are everyday words with a category hint."], ["Can children play?", "Yes. The hangman figure is replaced by a bear with balloons."]] },
      snack: { seoTitle: "Quick Games - Free Games Under a Minute", description: "1 to 50, Mole Bop, the Stroop color test, a 10-second tap test, Stack Tower and more free games you can finish in a minute.", intro: "Bite-sized games for a spare moment. Most end in 30 to 60 seconds, and a share button makes it easy to challenge a friend.", faq: [["Which is the shortest?", "The 10-Second Tap Test and Stop at 10 Seconds take only 10 seconds."], ["Where are my records kept?", "In this browser on your device, with no login."]] },
      brain: { seoTitle: "Brain Games - Free Logic, Memory and Focus Games", description: "20 Questions, a bulls-and-cows number game, matching cards, Spot the Difference and a reaction test, all free in your browser.", intro: "Games that use reasoning, memory and attention. A short round is a nice way to wake up your mind.", faq: [["What is Number Strike?", "A code-guessing game, also known as Bulls and Cows, against the computer."], ["Will it train my brain?", "These are games for fun. They can be a pleasant way to practice concentrating."]] },
    },
    faq: [
      ["Is Minigame Playground free?", "Yes. Every game is free, with no sign-up and nothing to install."],
      ["What games can I play?", `There are ${nEn} games: arcade and retro games, board games such as chess and Gomoku, puzzles such as sudoku and Minesweeper, mind games, one-minute snack games and quizzes.`],
      ["Does it work on phones?", "Yes. All games run in the browser on both PCs and phones."],
      ["Can I turn off the music and sounds?", "Yes. Use the buttons under each game. Your choice is remembered."],
      ["Where are my records saved?", "Only in the browser on your device. They are not sent to a server, and they stay the same when you switch languages."],
      ["Are there Korean games?", "Yes. Try Janggi (Korean chess), Alkkagi (stone flicking) and the Korean Vocabulary Quiz."],
    ],
  },
  ja: {
    lang: "ja", name: "ミニゲーム広場", altNames: ["Minigame Playground"], keywords: "無料ゲーム, ミニゲーム, ブラウザゲーム, オンラインゲーム, インストール不要, パズル, ボードゲーム, レトロゲーム",
    title: `ミニゲーム広場 - インストール不要の無料ブラウザゲーム${nJa}種`,
    description: `ミニゲーム広場は、インストールも登録も不要でブラウザーからすぐ遊べる無料ゲームを${nJa}種類集めたサイトです。マインスイーパー、五目並べ、チェス、クイズまで、PCとスマホで楽しめます。`,
    homeIntro: `ミニゲーム広場は、インストールも会員登録もせずに、ブラウザーですぐに遊べる無料ゲームサイトです。ヘビゲームやエイリアン襲来などのアーケード、バブルシューターや戦車砲撃バトルなどの懐かしいゲーム、チェス・五目並べ・リバーシ・韓国将棋などのボードゲーム、2048・マインスイーパー・ノノグラムなどのパズル、コンピューターとの頭脳戦、1分で終わるスナックゲーム、世界の首都・ことわざ・四字熟語のクイズまで、${nJa}種類のゲームをPCとスマートフォンで楽しめます。`,
    ...ja,
    groups: {
      retro: { title: "レトロゲーム", desc: "碁石はじき、モンスター育成、水風船バトル、戦車砲撃、韓国将棋など、80〜2000年代の遊びをもとにしたゲーム" },
      arcade: { title: "アーケードゲーム", desc: "ヘビゲーム、エイリアン襲来、迷路パクパクなど、手が忙しいゲームセンター風のゲーム" },
      board: { title: "ボードゲーム", desc: "チェス、五目並べ、リバーシ、チェッカー、四目並べ、マンカラをコンピューターと対戦" },
      puzzle: { title: "パズルゲーム", desc: "ナンプレ、2048、マインスイーパー、ノノグラムなど、じっくり解くパズル" },
      survival: { title: "頭脳戦ゲーム", desc: "韓国の頭脳サバイバル番組で有名になったルールの心理戦・戦略ゲーム" },
      quiz: { title: "クイズ", desc: "世界の首都、四字熟語、ことわざ、対義語、理科、常識まで1回10問" },
      word: { title: "言葉のゲーム", desc: "ひらがなを1文字ずつ選んで隠れた言葉を当てるゲーム" },
      snack: { title: "スナックゲーム", desc: "1 to 50、もぐらたたき、タワー積みなど、1分で終わる手軽なゲーム" },
      brain: { title: "推理・記憶ゲーム", desc: "20の質問、数字当て、神経衰弱、間違い探し" },
    },
    nav: [{ key: "retro", short: "レトロ" }, { key: "arcade", short: "アーケード" }, { key: "board", short: "ボード" }, { key: "puzzle", short: "パズル" }, { key: "survival", short: "頭脳戦" }, { key: "quiz", short: "クイズ" }, { key: "word", short: "言葉" }, { key: "snack", short: "スナック" }, { key: "brain", short: "推理・記憶" }],
    categories: {
      arcade: { seoTitle: "アーケードゲーム - 無料で遊べる懐かしの定番", description: "ヘビゲーム、エイリアン襲来、迷路パクパク、スカイシューター、恐竜ダッシュなど、懐かしいアーケード風ゲームをインストール不要で無料で遊べます。", intro: "ゲームセンターや昔の携帯電話で遊んだような、手が忙しいゲームを集めました。キーボードでもタッチでも遊べ、最高記録は端末に保存されます。1回1〜3分なので、休憩時間にぴったりです。", faq: [["スマホでも遊べますか？", "はい。スワイプとタップで操作できるように作っています。"], ["お金はかかりますか？", "いいえ。すべて無料で、会員登録も必要ありません。"]] },
      retro: { seoTitle: "レトロゲーム - 80〜2000年代風の無料ゲーム集", description: "モンスター育成、水風船バトル、戦車砲撃、バブルシューター、二角取り、韓国将棋など、80〜2000年代の遊びをもとにした無料ゲームです。", intro: "1980年代のゲームセンターから2000年代のネットカフェまで、その時代の遊び方をもとに新しく作ったゲームです。キャラクターと音楽はすべてオリジナルで、昔のゲームの会社とは関係ありません。コンピューターが相手なので1人で遊べます。", faq: [["韓国の遊びもありますか？", "はい。石をはじく「碁石はじき（アルカギ）」と、伝統の「韓国将棋（チャンギ）」があります。"], ["育てたモンスターは保存されますか？", "はい。モンスター育成と勇者ものがたりは、端末に自動で保存されます。"], ["友だちとオンライン対戦できますか？", "今はすべてコンピューターとの1人用です。"]] },
      board: { seoTitle: "ボードゲーム - コンピューターと無料対戦", description: "チェス、五目並べ、リバーシ、チェッカー、四目並べ、マンカラ、ドット・アンド・ボックスを、インストール不要でコンピューターと無料で対戦できます。", intro: "1人でもじっくり対戦を楽しめるボードゲームを集めました。コンピューターは実際に手を計算し、難易度で強さが変わります。戦績は端末に保存されます。", faq: [["1人でも遊べますか？", "はい。すべてコンピューターが相手になります。"], ["「むずかしい」にも勝てますか？", "手ごわいですが勝てます。「やさしい」から順に挑戦してみてください。"]] },
      puzzle: { seoTitle: "パズルゲーム - ナンプレ・2048など無料パズル集", description: "マインスイーパー、ナンプレ、2048、ノノグラム、15パズル、ハノイの塔、ソリティアなどのパズルを、インストール不要で無料で楽しめます。", intro: "落ち着いて考えるパズルを集めました。マインスイーパー・ノノグラム・15パズルは、勘に頼らず解ける盤面だけを出し、難易度ごとの最高記録を端末に保存します。", faq: [["問題は毎回変わりますか？", "はい。ほとんどのパズルは毎回新しい盤面を作ります。"], ["ソリティアはありますか？", "はい。最も有名なクロンダイクのルールで遊べます。"]] },
      survival: { seoTitle: "頭脳戦ゲーム - 1人で遊べる無料の心理戦", description: "合結ゲーム、白と黒、12マス韓国将棋、おでこポーカー、マイナス競売など、頭脳サバイバルで有名なルールをコンピューター相手に無料で楽しめます。", intro: "韓国のテレビの頭脳サバイバル番組で有名になったルールの心理戦・戦略ゲームを、1人でも遊べるように作りました。チップやビー玉は得点の代わりで、お金の価値はありません。放送局とは関係のない独立したサイトです。", faq: [["番組を知らなくても遊べますか？", "はい。各ページに日本語でルールを説明しています。"], ["必勝法のあるゲームはありますか？", "31ゲームには数学的な必勝法があります。ページのヒントを見てみてください。"]] },
      quiz: { seoTitle: "クイズ集 - 首都・四字熟語・ことわざ・理科", description: "世界の首都、四字熟語、ことわざ、対義語、理科、世界史、一般常識など、1回10問で楽しめる無料クイズです。", intro: "気軽に解きながら知識が広がるクイズを集めました。1回10問で、最近出た問題は出にくくなっています。間違えた問題は最後に見直せます。韓国語を学ぶ方のための単語クイズもあります。", faq: [["首都クイズは何か国ありますか？", "152か国です。地域を選んで遊ぶこともできます。"], ["勉強に使えますか？", "四字熟語・ことわざ・対義語は、小中学校で習う内容を中心に作りました。"]] },
      word: { seoTitle: "言葉のゲーム - ひらがなの無料単語ゲーム", description: "ひらがなを1文字ずつ選んで隠れた言葉を当てる無料ゲームです。風船が割れる前に言葉を完成させましょう。", intro: "身近な日本語の言葉で遊ぶゲームです。ひらがなを覚えているお子さまや、日本語を学ぶ方にも向いています。レトロゲームの「タイピングレイン」でも言葉遊びが楽しめます。", faq: [["難しい言葉が出ますか？", "いいえ。身近な言葉で、分類のヒントもつきます。"], ["子どもでも遊べますか？", "はい。すべてひらがななので、小さなお子さまも楽しめます。"]] },
      snack: { seoTitle: "スナックゲーム - 1分で終わる無料ミニゲーム", description: "1 to 50、もぐらたたき、ストループテスト、10秒連打、タワー積み、10秒ぴったりなど、1分で終わる無料ミニゲームです。", intro: "お菓子のように気軽につまめるゲームを集めました。多くは30秒〜1分で終わり、結果をシェアしてお友だちと競えます。", faq: [["一番短いゲームはどれですか？", "10秒連打と10秒ぴったりは、10秒で終わります。"], ["記録はどこに保存されますか？", "ログインなしで、この端末のブラウザーに保存されます。"]] },
      brain: { seoTitle: "推理・記憶ゲーム - 頭を使う無料ゲーム", description: "20の質問、ヒットアンドブロー式の数字当て、神経衰弱、間違い探し、反応速度テストなど、頭を使う無料ゲームです。", intro: "推理力・記憶力・集中力を使うゲームを集めました。短く1回遊んで、頭を目覚めさせましょう。", faq: [["数字当てストライクとは？", "コンピューターが決めた数字を当てるゲームで、ヒットアンドブローとも呼ばれます。"], ["脳トレの効果はありますか？", "楽しむためのゲームです。集中する習慣づくりのきっかけになるかもしれません。"]] },
    },
    faq: [
      ["ミニゲーム広場は無料ですか？", "はい。すべてのゲームが無料で、登録もインストールも必要ありません。"],
      ["どんなゲームがありますか？", `アーケードと懐かしいゲーム、チェスや五目並べなどのボードゲーム、ナンプレやマインスイーパーなどのパズル、頭脳戦、1分で終わるゲーム、クイズまで${nJa}種類あります。`],
      ["スマートフォンでも遊べますか？", "はい。PCとスマートフォンのブラウザーで動きます。"],
      ["BGMと効果音は消せますか？", "はい。ゲームの下のボタンでそれぞれ切り替えられ、設定は次回も残ります。"],
      ["記録はどこに保存されますか？", "お使いの端末のブラウザーにだけ保存され、サーバーには送られません。言語を切り替えてもそのまま引き継がれます。"],
      ["韓国の遊びもありますか？", "はい。韓国将棋、碁石はじき、韓国語単語クイズがあります。"],
    ],
  },
};
export const siteOf = (lang: Lang) => SITES[lang];
export const INTL = { en: SITES.en, ja: SITES.ja };
