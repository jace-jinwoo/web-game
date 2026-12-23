import type { Input, PadKey } from "../play/CanvasGame";

export type Dir4 = "up" | "down" | "left" | "right";
const MAP: Record<string, Dir4> = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
/** 이번 프레임에 새로 누른 방향들 */
export const pressedDirs = (inp: Input): Dir4[] => [...inp.pressed].map((k) => MAP[k]).filter(Boolean);
export const hitAction = (inp: Input) => inp.pressed.has(" ") || inp.pressed.has("Enter");
export const D4: Record<Dir4, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

type Pad = { key: PadKey; label: string; aria: string }[];
export const PAD4: Pad = [
  { key: "up", label: "▲", aria: "위" },
  { key: "left", label: "◀", aria: "왼쪽" },
  { key: "down", label: "▼", aria: "아래" },
  { key: "right", label: "▶", aria: "오른쪽" },
];
export const padWith = (label: string, aria: string, extra: Pad = []): Pad => [...PAD4, { key: "action", label, aria }, ...extra];
