import type { Group } from "./catalog/types";
import type { Lang } from "./i18n/lang";

/**
 * 카테고리 화면 아래쪽의 고르는 법 안내. 게임마다 다른 실제 규칙·난이도만 적고, 게임 소개 글의 문장을 되풀이하지 않아요.
 * 글 속 [이름](slug) 은 그 언어의 게임 주소로 연결돼요. "- " 로 시작하면 목록이 돼요.
 */
export type CategoryGuide = { h: string; body: string[] }[];

export const CATEGORY_GUIDES: Partial<Record<Lang, Partial<Record<Group, CategoryGuide>>>> = {
  ko: {
    brain: [
      {
        h: "어떤 힘을 쓰고 싶은지로 고르기",
        body: [
          "네 게임은 쓰는 능력이 서로 달라요. 오늘 하고 싶은 쪽을 먼저 정하면 고르기 쉬워요.",
          "- 논리: [숫자 스트라이크](strike)는 단서가 숫자로만 나와요. 앞에서 받은 힌트와 모순되지 않는 답을 하나씩 걸러 내는 재미예요.",
          "- 질문하는 힘: [스무고개 탐정](twenty)은 무엇을 먼저 물을지가 승부를 가려요. 글을 읽을 줄 알면 규칙 설명 없이도 시작할 수 있어요.",
          "- 위치 기억: [메모리카드](memory)는 그림만 쓰기 때문에 글을 모르는 아이도 할 수 있어요.",
          "- 눈썰미: [틀린그림찾기](spot)는 외울 것도 계산할 것도 없어서 머리가 지쳤을 때 알맞아요.",
        ],
      },
      {
        h: "난이도와 걸리는 시간",
        body: [
          "숫자 스트라이크는 세 자리면 가능한 답이 720개지만 네 자리는 5,040개, 다섯 자리는 30,240개로 늘어요. 세 자리를 꾸준히 대여섯 번 만에 맞히게 되면 네 자리로 넘어가 보세요.",
          "메모리카드는 12장(4×3), 16장(4×4), 30장(6×5) 순서로 커져요. 쉬움은 1분 안팎, 어려움은 몇 분이 걸려요. 쉬움의 짝은 6쌍이니 시도 10번 안쪽이면 아주 잘한 기록이에요.",
          "스무고개 탐정은 주제에 따라 느낌이 달라요. 동물은 다리 수나 사는 곳처럼 딱 떨어지는 질문이 많아 쉽고, 사물은 종류가 넓어서 마지막까지 헷갈리기 쉬워요.",
          "틀린그림찾기에는 단계가 따로 없는 대신 실수 횟수가 난이도 역할을 해요. 힌트를 쓰지 않고 실수 0번에 도전하면 훨씬 어려워져요.",
        ],
      },
      {
        h: "처음이라면 이 순서로",
        body: [
          "메모리카드 쉬움으로 몸을 풀고, 스무고개 탐정의 동물 주제로 넘어간 다음, 숫자 스트라이크 세 자리에 도전해 보세요. 뒤로 갈수록 머릿속에 담아 둘 정보가 많아져요.",
          "둘이 함께 한다면 한 화면을 보며 번갈아 질문을 정하는 스무고개 탐정이나, 누가 먼저 찾는지 겨루는 틀린그림찾기가 좋아요.",
        ],
      },
    ],
    word: [
      {
        h: "네 가지 낱말 게임, 무엇이 다른가요?",
        body: [
          "- 떠올리기: [초성퀴즈](choseong)는 아는 낱말을 머릿속에서 빠르게 꺼내는 연습이에요. 직접 입력해야 해서 맞춤법도 함께 확인돼요.",
          "- 뜻으로 찾기: [낱말 크로스](words)는 풀이를 읽고 낱말을 맞혀요. 모르는 말이 나와도 교차하는 글자 덕분에 짐작해 볼 수 있어요.",
          "- 글자 짜 맞추기: [행맨](hangman)은 받침과 모음이 어디에 들어가는지 추리해요. 한글을 막 배우는 아이나 외국인에게도 잘 맞아요.",
          "- 상황에 맞게 말하기: [딱 한마디](reply)는 낱말이 아니라 문장을 골라요. 사과, 위로, 거절처럼 말투가 중요한 장면이 나와서 중학생 이상에게 권해요.",
        ],
      },
      {
        h: "난이도 맞추는 법",
        body: [
          "낱말 크로스는 쉬움·보통·어려움에 따라 판 크기와 낱말 수가 달라져요. 처음 하는 아이라면 쉬움 한 판을 끝까지 채워 보는 편이 어려움을 하다 그만두는 것보다 좋아요.",
          "초성퀴즈는 단계를 고르는 대신 힌트로 난이도를 조절해요. 분류만 열고 풀기, 아무 힌트 없이 풀기처럼 스스로 규칙을 정하면 같은 문제도 새로워져요.",
          "행맨은 7번까지 틀릴 수 있어요. 모음부터 정하면 글자 모양이 잡혀서 실수를 아낄 수 있고, 받침이 있는 글자는 모음을 먼저 맞힌 뒤에 정하면 덜 헷갈려요.",
        ],
      },
      {
        h: "추천 순서와 활용법",
        body: [
          "혼자라면 행맨으로 글자 감각을 깨우고, 초성퀴즈 10문제로 속도를 올린 뒤, 시간이 넉넉할 때 낱말 크로스를 펼쳐 보세요. 딱 한마디는 5문제라 잠깐 쉬는 틈에 끼워 넣기 좋아요.",
          "가족이나 반 친구와 함께라면 매일 모두에게 같은 문제가 나오는 ‘오늘의 초성퀴즈’로 점수를 견주어 보세요. 수업 시간에는 낱말 크로스를 큰 화면에 띄우고 모둠별로 한 낱말씩 맡는 방법도 있어요.",
          "틀린 낱말은 그냥 넘기지 말고 짧은 문장을 하나 만들어 보세요. 뜻만 외울 때보다 오래 남아요.",
        ],
      },
    ],
    board: [
      {
        h: "나에게 맞는 보드게임 고르기",
        body: [
          "규칙을 배우는 데 걸리는 시간과 한 판의 길이로 나누면 고르기 쉬워요.",
          "- 1분이면 배우고 금방 끝나는 게임: [사목](connect-four), [도트 앤 박스](dots-boxes) 3×3, [오목](gomoku)",
          "- 규칙은 쉽지만 생각할 거리가 많은 게임: [리버시](reversi), [만칼라](mancala), [체커](checkers)",
          "- 말의 움직임부터 익혀야 하는 게임: [체스](chess). 한 판에 20분 넘게 걸릴 수 있으니 여유 있을 때 시작하세요.",
          "숫자를 세는 것이 편하면 만칼라와 도트 앤 박스, 모양을 보는 것이 편하면 오목과 사목, 여러 수 앞을 그려 보고 싶으면 체스와 체커가 잘 맞아요.",
        ],
      },
      {
        h: "컴퓨터의 실력은 이렇게 달라요",
        body: [
          "리버시의 쉬움은 둘 수 있는 곳 가운데 아무 데나 둬요. 보통은 2수, 어려움은 4수 앞을 따져 보고 귀퉁이를 노려요.",
          "사목의 어려움은 7수 앞까지 계산하기 때문에 한 번의 실수로 지기 쉬워요. 체커와 만칼라의 쉬움은 절반쯤 일부러 아무 수나 두니, 규칙을 익히는 동안 부담 없이 겨룰 수 있어요.",
          "도트 앤 박스는 단계마다 판도 커져요. 3×3은 연습용이고, 5×5부터는 마지막에 이어진 상자 줄을 누가 먼저 열게 되는지 세어야 이길 수 있어요.",
          "오목에는 단계가 없어요. 대신 먼저 두면 유리하니, 쉽게 이기게 되면 ‘컴퓨터가 먼저’를 골라 난이도를 올려 보세요.",
        ],
      },
      {
        h: "처음 시작하는 사람을 위한 순서",
        body: [
          "① 사목으로 ‘막기와 만들기를 동시에 하는 수’를 익히고 ② 리버시로 눈앞의 이득보다 자리가 중요하다는 것을 느껴 본 다음 ③ 체커에서 말을 주고받는 계산을 연습하세요. ④ 여기까지 오면 체스의 교환과 공격이 훨씬 쉽게 이해돼요.",
          "한 게임을 쉬움에서 세 번쯤 이기면 단계를 올리고, 새 단계에서 다섯 판을 내리 지면 한 단계 내려오세요. 아슬아슬하게 이기고 지는 난이도에서 실력이 가장 빨리 늘어요.",
          "아이와 함께라면 만칼라부터 권해요. 씨앗을 하나씩 옮기며 자연스럽게 수를 세게 되고, 아래 줄만 내 것이라 헷갈릴 일이 적어요.",
        ],
      },
    ],
  },
  en: {
    word: [
      {
        h: "Who this game suits",
        body: [
          "[Balloon Hangman](hangman) works with single letters, so you don't need fast typing or perfect spelling to begin. Children who know the alphabet can play with a parent reading the category aloud. For English learners, it is a gentle check of whether you really know how a word is written, not just how it sounds.",
          "If you would rather type whole words against the clock, try [Typing Rain](typing-rain). If you enjoy choosing between look-alike spellings, the [Spelling Quiz](spelling) is the better match.",
        ],
      },
      {
        h: "What makes a word easy or hard",
        body: [
          "There are no difficulty levels to choose, but the words vary a lot. Longer words are often easier, because each correct guess uncovers more of the pattern. ELEPHANT gives you two E's at once, while a short word such as CAMEL leaves little to go on.",
          "Double letters are another trap. Players tend to forget about them, so when a gap sits next to a letter you already have, ask whether it could be the same one, as in PUZZLE or CARROT.",
          "The category matters most at the start. With \"Jobs\", endings like -ER and -IST are likely. With \"Nature\", compound words such as RAINBOW and SUNSHINE turn up, so try splitting the blanks into two smaller words.",
        ],
      },
      {
        h: "A good order to practice",
        body: [
          "- First rounds: guess vowels until at least one appears, then move on to S, T, R, N and L.",
          "- Once you win regularly: say your guess for the whole word as soon as you can, then use letters only to confirm it.",
          "- For a challenge: try to finish with five or more balloons left, or skip the vowels until the third guess.",
          "After that, move to the [Opposites Quiz](antonym) to work on meanings and the [Proverb Quiz](proverb) to see words used in full sentences. Together they cover spelling, vocabulary and everyday expressions in about ten minutes.",
        ],
      },
    ],
  },
  ja: {
    word: [
      {
        h: "どんな方に向いていますか？",
        body: [
          "[ふうせん言葉当て](hangman)は1文字ずつ選ぶだけなので、文字入力が苦手な方でもすぐに始められます。ひらがなを読み始めたお子さまには、大人の方が分類を読み上げて一緒に考える遊び方がおすすめです。",
          "急いで文字を打つほうが好きな方には[タイピングレイン](typing-rain)、言葉の意味をじっくり考えたい方には[対義語クイズ](antonym)が合っています。",
        ],
      },
      {
        h: "難しさを決めるもの",
        body: [
          "難易度の選択はありませんが、言葉の長さで手ごたえが変わります。「かいちゅうでんとう」のように長い言葉は、1文字当てるたびに手がかりが増えるので意外と簡単です。反対に「なみ」「つゆ」のような2文字の言葉は、ヒントが少なく難しくなります。",
          "濁点や小さい文字は清音のボタンで開くため、「か」を選んで「が」が出ることもあります。開いた文字に濁点がつくかどうかで、候補をさらに絞れます。",
        ],
      },
      {
        h: "おすすめの進め方",
        body: [
          "- 最初は、長音のように使われる「う」と、言葉の終わりに多い「ん」を試します。",
          "- 慣れてきたら、分類から言葉を3つほど思い浮かべ、共通する文字を先に選びます。",
          "- 物足りなくなったら、風船を5つ以上残して完成させることを目標にしてみましょう。",
          "言葉に慣れた後は、[ことわざクイズ](proverb)、[四字熟語クイズ](idiom-meaning)の順に進むと、短い言葉から文、漢字の熟語へと無理なく広げられます。",
        ],
      },
    ],
    brain: [
      {
        h: "使いたい力で選ぶ",
        body: [
          "- 筋道を立てて考えたい：[数字当てストライク](strike)。前のヒントと矛盾しない答えだけを残していきます。",
          "- 上手に質問したい：[20の質問探偵](twenty)。何を先に聞くかで、残りの回数が大きく変わります。",
          "- 場所を覚えたい：[神経衰弱](memory)。絵だけなので、文字を読めないお子さまも参加できます。",
          "- 考え疲れたとき：[間違い探し](spot)。暗記も計算もいらず、見るだけで楽しめます。",
        ],
      },
      {
        h: "難しさと時間の目安",
        body: [
          "数字当てストライクの答えの候補は、3桁で720通り、4桁で5,040通り、5桁で30,240通りです。3桁を5〜6回で当てられるようになったら、4桁に進みましょう。",
          "神経衰弱は12枚、16枚、30枚の3段階です。やさしいは1分ほど、むずかしいは数分かかります。6組のやさしいを10回以内で終えられたら、とてもよい記録です。",
          "20の質問探偵は、特徴のはっきりした動物が始めやすく、種類の幅が広い「もの」は最後まで迷いやすいテーマです。",
        ],
      },
      {
        h: "はじめての方におすすめの順番",
        body: [
          "神経衰弱のやさしい → 20の質問探偵の動物 → 数字当てストライクの3桁、という順番がおすすめです。進むほど、頭の中で整理する情報が増えていきます。",
          "2人で遊ぶなら、同じ画面を見ながら交代で質問を決めたり、間違い探しでどちらが先に見つけるかを競ったりすると盛り上がります。",
        ],
      },
    ],
  },
};
