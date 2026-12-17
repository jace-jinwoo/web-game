/** 아케이드 게임 공통 도구 */
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const randInt = (a: number, b: number) => Math.floor(rand(a, b + 1));
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const hitRect = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

export function clear(ctx: CanvasRenderingContext2D, w: number, h: number, top = "#0b0e22", bottom = "#161a3a") {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size = 16, color = "#fff", align: CanvasTextAlign = "left") {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

export function emoji(ctx: CanvasRenderingContext2D, e: string, x: number, y: number, size: number) {
  ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(e, x, y);
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** 별 배경 (한 번 만들어 두고 매 프레임 그려요) */
export function makeStars(n: number, w: number, h: number) {
  return Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, s: Math.random() * 1.6 + 0.4, v: Math.random() * 30 + 10 }));
}
export function drawStars(ctx: CanvasRenderingContext2D, stars: { x: number; y: number; s: number; v: number }[], dt: number, h: number) {
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (const st of stars) {
    st.y += st.v * dt;
    if (st.y > h) st.y = 0;
    ctx.fillRect(st.x, st.y, st.s, st.s);
  }
}
