import { sfx } from "../src/play/sound";
import { mulberry32 } from "./rng";

export const COLS = 10;
export const ROWS = 20;
export const CELL = 30;
export const STAGE_COUNT = 999;

type Matrix = number[][];
type Cell = string | null;

export type Status = "idle" | "playing" | "paused" | "over";
export type StageInfo = {
  stage: number;
  theme: string;
  /** 시작할 때 깔려 있는 장애물 줄 수 */
  garbage: number;
  startLevel: number;
};
export type Hud = StageInfo & { score: number; lines: number; level: number; status: Status };

const SHAPES: Record<string, Matrix> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

const TYPES = ["I", "O", "T", "S", "Z", "J", "L"];
const LINE_SCORE = [0, 100, 300, 500, 800];

type Theme = {
  name: string;
  bg: string;
  /** I O T S Z J L 순서 */
  colors: [string, string, string, string, string, string, string];
  garbage: string;
};

export const THEMES: Theme[] = [
  { name: "네온 밤", bg: "#12153a", colors: ["#4dd2ff", "#ffd23f", "#c77dff", "#4ade80", "#ff6b6b", "#5b8cff", "#ff9f43"], garbage: "#5d6492" },
  { name: "바닷속", bg: "#08243a", colors: ["#5eead4", "#fde68a", "#a5b4fc", "#34d399", "#fb7185", "#38bdf8", "#fdba74"], garbage: "#3c6a82" },
  { name: "노을", bg: "#2a1230", colors: ["#fbbf24", "#fde047", "#f472b6", "#fb923c", "#ef4444", "#c084fc", "#f97316"], garbage: "#7a4a5e" },
  { name: "숲속", bg: "#0f2418", colors: ["#86efac", "#fef08a", "#d9f99d", "#4ade80", "#fca5a5", "#67e8f9", "#fdba74"], garbage: "#4c6b55" },
  { name: "사탕", bg: "#2b1236", colors: ["#7dd3fc", "#fde68a", "#f0abfc", "#86efac", "#fda4af", "#a5b4fc", "#fdba74"], garbage: "#8a6a9c" },
  { name: "흑백 필름", bg: "#141414", colors: ["#f5f5f5", "#d4d4d4", "#a3a3a3", "#e5e5e5", "#8c8c8c", "#bdbdbd", "#c9c9c9"], garbage: "#4a4a4a" },
  { name: "사막", bg: "#2e2012", colors: ["#fcd34d", "#fbbf24", "#f59e0b", "#d9a05b", "#dc6b45", "#c8a27a", "#ea9a54"], garbage: "#7b6445" },
  { name: "오로라", bg: "#0a1b2e", colors: ["#6ee7b7", "#a7f3d0", "#93c5fd", "#5eead4", "#f9a8d4", "#818cf8", "#c4b5fd"], garbage: "#46627e" },
  { name: "화산", bg: "#2a0d0d", colors: ["#fca5a5", "#fde047", "#fdba74", "#fb923c", "#ef4444", "#f87171", "#f97316"], garbage: "#6e3b36" },
  { name: "벚꽃", bg: "#2a1822", colors: ["#fbcfe8", "#fef3c7", "#f9a8d4", "#d9f99d", "#fda4af", "#e9d5ff", "#fed7aa"], garbage: "#7c5a6c" },
];

type Piece = { type: string; m: Matrix; x: number; y: number };

type StageSetup = {
  info: StageInfo;
  theme: Theme;
  /** 아래쪽부터 쌓이는 장애물 줄. true = 막힌 칸 */
  rows: boolean[][];
};

/** 스테이지 번호만으로 항상 같은 판이 만들어져요. */
export function setupStage(stage: number): StageSetup {
  const n = Math.min(STAGE_COUNT, Math.max(1, Math.floor(stage) || 1));
  const r = mulberry32(n * 9973 + 17);
  const theme = THEMES[Math.floor(r() * THEMES.length)];
  const garbage = Math.floor(r() * 9); // 0~8줄
  const startLevel = 1 + Math.floor(r() * 3); // Lv.1~3

  const rows: boolean[][] = [];
  for (let i = 0; i < garbage; i++) {
    const row = Array.from({ length: COLS }, () => true);
    const holes = 1 + Math.floor(r() * 3);
    for (let h = 0; h < holes; h++) row[Math.floor(r() * COLS)] = false;
    if (row.every(Boolean)) row[Math.floor(r() * COLS)] = false;
    rows.push(row);
  }
  return { info: { stage: n, theme: theme.name, garbage, startLevel }, theme, rows };
}

function rotateCW(m: Matrix): Matrix {
  return m[0].map((_, c) => m.map((row) => row[c]).reverse());
}

function emptyBoard(): Cell[][] {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null as Cell));
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha = 1,
) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.fillRect(x + 1, y + 1, size - 2, 4);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(x + 1, y + size - 5, size - 2, 4);
  ctx.globalAlpha = 1;
}

export class TetrisEngine {
  score = 0;
  lines = 0;
  level = 1;
  status: Status = "idle";
  stage = 1;
  info: StageInfo;
  onChange: ((h: Hud) => void) | null = null;

  private theme: Theme = THEMES[0];
  private setup: StageSetup;
  private board: Cell[][] = emptyBoard();
  private cur: Piece | null = null;
  private nextType = "T";
  private bag: string[] = [];
  private pieceRand: () => number = Math.random;
  private acc = 0;

  constructor(stage = 1) {
    this.setup = setupStage(stage);
    this.info = this.setup.info;
    this.loadStage(stage);
  }

  /** 스테이지를 불러와요. 게임은 시작 전(idle) 상태가 돼요. */
  loadStage(stage: number) {
    this.setup = setupStage(stage);
    this.info = this.setup.info;
    this.stage = this.info.stage;
    this.theme = this.setup.theme;

    this.board = emptyBoard();
    this.setup.rows.forEach((row, i) => {
      const y = ROWS - 1 - i;
      row.forEach((filled, x) => {
        if (filled) this.board[y][x] = this.theme.garbage;
      });
    });

    this.pieceRand = mulberry32(this.stage * 7919 + 3);
    this.bag = [];
    this.nextType = this.takeFromBag();
    this.cur = null;
    this.score = 0;
    this.lines = 0;
    this.level = this.info.startLevel;
    this.acc = 0;
    this.status = "idle";
    this.emit();
  }

  /** 현재 스테이지로 새 판 시작 */
  start() {
    this.loadStage(this.stage);
    this.status = "playing";
    this.spawn();
    this.emit();
  }

  togglePause() {
    if (this.status === "playing") this.status = "paused";
    else if (this.status === "paused") this.status = "playing";
    this.emit();
  }

  move(dx: number) {
    if (this.status !== "playing" || !this.cur) return;
    if (!this.collide(this.cur.m, this.cur.x + dx, this.cur.y)) {
      this.cur.x += dx;
      sfx("move");
    }
  }

  rotate() {
    if (this.status !== "playing" || !this.cur) return;
    const rotated = rotateCW(this.cur.m);
    for (const dx of [0, -1, 1, -2, 2]) {
      if (!this.collide(rotated, this.cur.x + dx, this.cur.y)) {
        this.cur.m = rotated;
        sfx("swing");
        this.cur.x += dx;
        return;
      }
    }
  }

  softDrop() {
    if (this.status !== "playing" || !this.cur) return;
    if (!this.collide(this.cur.m, this.cur.x, this.cur.y + 1)) {
      this.cur.y += 1;
      this.score += 1;
      this.acc = 0;
      this.emit();
    } else {
      this.lock();
    }
  }

  hardDrop() {
    if (this.status !== "playing" || !this.cur) return;
    while (!this.collide(this.cur.m, this.cur.x, this.cur.y + 1)) {
      this.cur.y += 1;
      this.score += 2;
    }
    sfx("drop");
    this.lock();
  }

  /** dt: 지난 프레임 이후 밀리초 */
  tick(dt: number) {
    if (this.status !== "playing") return;
    this.acc += dt;
    const interval = Math.max(90, 800 - (this.level - 1) * 70);
    while (this.acc >= interval && this.status === "playing") {
      this.acc -= interval;
      this.step();
    }
  }

  private step() {
    if (!this.cur) return;
    if (!this.collide(this.cur.m, this.cur.x, this.cur.y + 1)) this.cur.y += 1;
    else this.lock();
  }

  private colorOf(type: string): string {
    return this.theme.colors[TYPES.indexOf(type)];
  }

  private lock() {
    const p = this.cur;
    if (!p) return;
    const color = this.colorOf(p.type);
    p.m.forEach((row, r) =>
      row.forEach((v, c) => {
        if (!v) return;
        const by = p.y + r;
        const bx = p.x + c;
        if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) this.board[by][bx] = color;
      }),
    );

    let cleared = 0;
    this.board = this.board.filter((row) => {
      const full = row.every(Boolean);
      if (full) cleared += 1;
      return !full;
    });
    while (this.board.length < ROWS) {
      this.board.unshift(Array.from({ length: COLS }, () => null as Cell));
    }
    if (cleared > 0) {
      sfx(cleared >= 4 ? "power" : "clear");
      this.score += LINE_SCORE[cleared] * this.level;
      this.lines += cleared;
      this.level = this.info.startLevel + Math.floor(this.lines / 10);
    }

    this.acc = 0;
    this.spawn();
    this.emit();
  }

  private spawn() {
    const type = this.nextType;
    this.nextType = this.takeFromBag();
    const m = SHAPES[type].map((r) => [...r]);
    const piece: Piece = { type, m, x: Math.floor((COLS - m[0].length) / 2), y: 0 };
    this.cur = piece;
    if (this.collide(piece.m, piece.x, piece.y)) {
      this.status = "over";
      sfx("lose");
    }
  }

  private takeFromBag(): string {
    if (this.bag.length === 0) {
      const a = [...TYPES];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(this.pieceRand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      this.bag = a;
    }
    return this.bag.pop() as string;
  }

  private collide(m: Matrix, x: number, y: number): boolean {
    for (let r = 0; r < m.length; r++) {
      for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        const bx = x + c;
        const by = y + r;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && this.board[by][bx]) return true;
      }
    }
    return false;
  }

  private emit() {
    this.onChange?.({
      ...this.info,
      score: this.score,
      lines: this.lines,
      level: this.level,
      status: this.status,
    });
  }

  draw(ctx: CanvasRenderingContext2D) {
    const W = COLS * CELL;
    const H = ROWS * CELL;
    ctx.fillStyle = this.theme.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < COLS; x++) {
      ctx.moveTo(x * CELL + 0.5, 0);
      ctx.lineTo(x * CELL + 0.5, H);
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.moveTo(0, y * CELL + 0.5);
      ctx.lineTo(W, y * CELL + 0.5);
    }
    ctx.stroke();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const color = this.board[r][c];
        if (color) drawCell(ctx, c * CELL, r * CELL, CELL, color);
      }
    }

    const p = this.cur;
    if (!p || this.status === "idle" || this.status === "over") return;

    let gy = p.y;
    while (!this.collide(p.m, p.x, gy + 1)) gy += 1;
    const color = this.colorOf(p.type);
    p.m.forEach((row, r) =>
      row.forEach((v, c) => {
        if (!v) return;
        if (gy !== p.y) drawCell(ctx, (p.x + c) * CELL, (gy + r) * CELL, CELL, color, 0.22);
        if (p.y + r >= 0) drawCell(ctx, (p.x + c) * CELL, (p.y + r) * CELL, CELL, color);
      }),
    );
  }

  drawNext(ctx: CanvasRenderingContext2D, size: number) {
    ctx.fillStyle = this.theme.bg;
    ctx.fillRect(0, 0, size, size);
    const m = SHAPES[this.nextType];
    const cs = Math.floor(size / 5);
    let minR = 99;
    let maxR = -1;
    let minC = 99;
    let maxC = -1;
    m.forEach((row, r) =>
      row.forEach((v, c) => {
        if (!v) return;
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }),
    );
    const w = (maxC - minC + 1) * cs;
    const h = (maxR - minR + 1) * cs;
    const ox = (size - w) / 2;
    const oy = (size - h) / 2;
    const color = this.colorOf(this.nextType);
    m.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v) drawCell(ctx, ox + (c - minC) * cs, oy + (r - minR) * cs, cs, color);
      }),
    );
  }
}
