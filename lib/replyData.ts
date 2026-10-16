import { BANK1 } from "./replyBank1";
import { BANK2 } from "./replyBank2";
import { BANK3 } from "./replyBank3";
import { BANK4 } from "./replyBank4";

export const BLANK = "{{blank}}";

export type ReplyLine = { who: string; text: string };

export type ReplyQuestion = {
  id: string;
  situation: string;
  lines: ReplyLine[]; // 정확히 한 줄에 BLANK가 들어 있어요
  /** options[0]이 정답이에요. 게임에서 섞어서 보여줍니다. */
  options: string[];
  explain: string;
};

/** 은행 파일에서 쓰는 압축 형식: [상황, [[화자, 대사], ...], [정답, 오답, 오답, 오답], 해설] */
export type RawQ = [
  situation: string,
  lines: [who: string, text: string][],
  options: [string, string, string, string],
  explain: string,
];

const MARK = "__";

function convert(prefix: string, bank: RawQ[]): ReplyQuestion[] {
  return bank.map(([situation, lines, options, explain], i) => ({
    id: `${prefix}${i + 1}`,
    situation,
    lines: lines.map(([who, text]) => ({ who, text: text === MARK ? BLANK : text })),
    options: [...options],
    explain,
  }));
}

export const REPLY_QUESTIONS: ReplyQuestion[] = [
  ...convert("a", BANK1),
  ...convert("b", BANK2),
  ...convert("c", BANK3),
  ...convert("d", BANK4),
];
