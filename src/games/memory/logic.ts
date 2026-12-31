import { tr } from "../../../lib/tr";
import { shuffle } from "../../../lib/utils";

export type MemLevel = { key: string; label: string; cols: number; rows: number };

export const MEM_LEVELS: MemLevel[] = [
  { key: "easy", label: tr("쉬움 (4×3)"), cols: 4, rows: 3 },
  { key: "normal", label: tr("보통 (4×4)"), cols: 4, rows: 4 },
  { key: "hard", label: tr("어려움 (6×5)"), cols: 6, rows: 5 },
];

export const EMOJIS = [
  "🐶", "🐱", "🦊", "🐼", "🐯", "🐸", "🐵", "🦁", "🐰", "🐙",
  "🦄", "🐧", "🐢", "🦋", "🍎", "🍓", "🍉", "🍕", "⚽", "🎸",
];

export type Card = { id: number; face: string; open: boolean; matched: boolean };

export function dealCards(cols: number, rows: number): Card[] {
  const pairs = (cols * rows) / 2;
  const faces = shuffle(EMOJIS).slice(0, pairs);
  return shuffle([...faces, ...faces]).map((face, id) => ({ id, face, open: false, matched: false }));
}
