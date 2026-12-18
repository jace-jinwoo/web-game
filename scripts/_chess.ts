import { chessInit, perft, bestMove, apply, status, legalMoves, type CState } from "../src/board/chess";
const s = chessInit();
console.log("perft1..3", perft(s,1), perft(s,2), perft(s,3), "(20, 400, 8902)");
let t = Date.now(); console.log("perft4", perft(s, 4), "(197281)", Date.now()-t, "ms");
// Kiwipete position
const kp = "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R";
const b: string[] = []; for (const ch of kp.replace(/\//g,"")) { if (/\d/.test(ch)) for (let i=0;i<+ch;i++) b.push(""); else b.push(ch); }
const k: CState = { b, turn: "w", castle: "KQkq", ep: -1, half: 0 };
console.log("kiwipete perft1,2,3", perft(k,1), perft(k,2), perft(k,3), "(48, 2039, 97862)");
// AI timing and play vs random
let st = chessInit(); let mx = 0; let res: string | null = null;
for (let ply = 0; ply < 200 && !(res = status(st)); ply++) {
  let m; if (st.turn === "b") { const t0 = Date.now(); m = bestMove(st, 3)!; mx = Math.max(mx, Date.now() - t0); } else { const ms = legalMoves(st); m = ms[Math.floor(Math.random()*ms.length)]; }
  st = apply(st, m);
}
console.log("AI d3 vs random:", res, "turn", st.turn, "max ms", mx);
