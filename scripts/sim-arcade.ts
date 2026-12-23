/** 아케이드 게임 로직 시뮬레이션: 가짜 캔버스 + 무작위 입력으로 오류·점수 이상을 찾아요. */
import type { ArcadeGame, Input } from "../src/play/CanvasGame";

const ctx: any = new Proxy(
  {},
  {
    get(_t, p) {
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop() {} });
      if (p === "measureText") return () => ({ width: 10 });
      return typeof p === "string" && /^[a-z]/.test(p) ? () => {} : undefined;
    },
    set() {
      return true;
    },
  },
);

const mods: Record<string, string> = {
  snake: "Snake", dodge: "Dodge", flappy: "Flappy", runner: "Runner", doodle: "Doodle",
  invaders: "Invaders", maze: "Maze", pong: "Pong", crossy: "Crossy", asteroids: "Hunt", missile: "MissileDefense",
  stack: "Stack", keepup: "KeepUp",
  alkkagi: "AlkkagiGame", waterbomb: "WaterBombGame", bubble: "Bubble", land: "Land", racer: "Racer", dance: "Dance", jelly: "Jelly", fight: "Fight", squirrel: "Squirrel",
};
const files: Record<string, string> = {
  snake: "Snake", dodge: "Dodge", flappy: "Flappy", runner: "Runner", doodle: "Doodle",
  invaders: "Invaders", maze: "MazeEater", pong: "Pong", crossy: "Crossy", asteroids: "Asteroids", missile: "Missile",
  stack: "../snack/Stack", keepup: "../snack/KeepUp",
  alkkagi: "../retro/Alkkagi", waterbomb: "../retro/WaterBomb", bubble: "../retro/BubbleShooter", land: "../retro/LandGrab", racer: "../retro/RoadRacer",
  dance: "../retro/DanceStep", jelly: "../retro/JellyPop", fight: "../retro/StreetFight", squirrel: "../retro/LadderSquirrel",
};
const KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "];

const only = process.argv.slice(2);
async function main() {
  let fail = 0;
  for (const [k, cls] of Object.entries(mods)) {
    if (only.length && !only.includes(k)) continue;
    const m: any = await import(`../src/arcade/${files[k]}.tsx`);
    const runs: string[] = [];
    for (let run = 0; run < 3; run++) {
      const g: ArcadeGame = k === "dance" ? new m[cls](run, (["easy", "normal", "hard"] as const)[run]) : new m[cls]();
      let t = 0;
      try {
        while (!g.over && t < 180) {
          const r = Math.random();
          const inp: Input = {
            left: r < 0.3, right: r > 0.7, up: r > 0.45 && r < 0.55, down: r > 0.9, action: Math.random() < 0.5,
            pressed: new Set(Math.random() < 0.15 ? [KEYS[Math.floor(Math.random() * 5)]] : []),
            tapped: Math.random() < 0.05,
            pointer: Math.random() < 0.3 ? { x: Math.random() * g.width, y: Math.random() * g.height, down: Math.random() < 0.5 } : null,
            swipe: Math.random() < 0.03 ? (["up", "down", "left", "right"] as const)[Math.floor(Math.random() * 4)] : null,
          };
          g.update(1 / 60, inp);
          if (Math.floor(t * 60) % 10 === 0) g.draw(ctx);
          g.hud?.();
          t += 1 / 60;
          if (!Number.isFinite(g.score) || g.score < 0) throw new Error(`bad score ${g.score}`);
        }
        runs.push(`${g.over ? "끝" : "생존"} ${t.toFixed(0)}s 점수${Math.floor(g.score)}`);
      } catch (e) {
        fail++;
        runs.push(`오류 @${t.toFixed(1)}s ${(e as Error).message}`);
      }
    }
    console.log(k.padEnd(11), runs.join(" | "));
  }
  if (fail) process.exit(1);
}
main();
