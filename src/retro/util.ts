import { tr } from "../../lib/tr";
import type { Input, PadKey } from "../play/CanvasGame";

export type Dir4 = "up" | "down" | "left" | "right";
const MAP: Record<string, Dir4> = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
/** 이번 프레임에 새로 누른 방향들 */
export const pressedDirs = (inp: Input): Dir4[] => [...inp.pressed].map((k) => MAP[k]).filter(Boolean);
export const hitAction = (inp: Input) => inp.pressed.has(" ") || inp.pressed.has("Enter");
export const D4: Record<Dir4, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

type Pad = { key: PadKey; label: string; aria: string }[];
export const PAD4: Pad = [
  { key: "up", label: "▲", aria: tr("위") },
  { key: "left", label: "◀", aria: tr("왼쪽") },
  { key: "down", label: "▼", aria: tr("아래") },
  { key: "right", label: "▶", aria: tr("오른쪽") },
];
export const padWith = (label: string, aria: string, extra: Pad = []): Pad => [...PAD4, { key: "action", label, aria }, ...extra];

/**
 * 판 가운데에 잠깐 보였다 사라지는 안내 글자.
 * 화면 갱신 횟수가 아니라 실제 시간으로 재서, 느린 기기에서도 정해진 시간이 지나면 꼭 사라져요.
 */
export class Banner {
  private end = 0;
  constructor(
    public msg: string,
    private sec = 1.4,
  ) {}
  show(msg: string, sec = 1.4) {
    this.msg = msg;
    this.sec = sec;
    this.end = 0;
  }
  /** 게임이 움직이는 동안 불러요. 처음 불린 때부터 시간을 재요. 조작을 시작하면(touched) 바로 치워요. */
  tick(touched = false) {
    if (!this.msg) return;
    const now = performance.now();
    if (!this.end) this.end = now + this.sec * 1000;
    if (touched || now >= this.end) this.msg = "";
  }
  /** 지금 보여 줄 글자 (시작 전에는 보이지 않아요) */
  get text() {
    return this.end && performance.now() < this.end ? this.msg : "";
  }
}
