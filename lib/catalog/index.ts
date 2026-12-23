import { PLAY } from "./play";
import { BOARDS } from "./play2";
import { MINDS } from "./play3";
import { RETRO } from "./play4";
import { QUIZ } from "./quiz";
import type { CatalogEntry } from "./types";

/** 새로 추가한 모든 게임 (카테고리별 파일에서 모아요) */
export const CATALOG: CatalogEntry[] = [...RETRO, ...PLAY, ...BOARDS, ...MINDS, ...QUIZ];

export const CATALOG_BY_SLUG: Record<string, CatalogEntry> = Object.fromEntries(CATALOG.map((c) => [c.slug, c]));
