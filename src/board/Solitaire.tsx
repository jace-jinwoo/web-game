"use client";

import { tr } from "../../lib/tr";
import { useEffect, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { Stats, shuffle } from "./common";
import { sfx } from "../play/sound";

type Card = { s: number; r: number; up: boolean }; // s 0♠ 1♥ 2♦ 3♣, r 1~13
const SUIT = ["♠", "♥", "♦", "♣"];
const RANK = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const red = (c: Card) => c.s === 1 || c.s === 2;
type Sel = { from: "waste" } | { from: "tab"; col: number; idx: number } | { from: "found"; f: number };

function deal() {
  const deck = shuffle(Array.from({ length: 52 }, (_, i) => ({ s: Math.floor(i / 13), r: (i % 13) + 1, up: false })));
  const tab: Card[][] = [];
  let k = 0;
  for (let c = 0; c < 7; c++) {
    tab.push(deck.slice(k, k + c + 1).map((x, j) => ({ ...x, up: j === c })));
    k += c + 1;
  }
  return { tab, stock: deck.slice(k), waste: [] as Card[], found: [[], [], [], []] as Card[][] };
}

export default function Solitaire({ slug, name }: { slug: string; name: string }) {
  const [st, setSt] = useState<ReturnType<typeof deal> | null>(null);
  const [sel, setSel] = useState<Sel | null>(null);
  const [hist, setHist] = useState<ReturnType<typeof deal>[]>([]);
  const [moves, setMoves] = useState(0);
  const { best, submit } = useBest(`minigames:${slug}:best`, "min");
  useEffect(() => setSt(deal()), []);
  const won = !!st && st.found.every((f) => f.length === 13);
  useEffect(() => {
    if (won) submit(moves);
  }, [won, moves, submit]);
  if (!st) return <div className="game-loading">{tr("카드 섞는 중…")}</div>;

  const picked = (s: Sel): Card[] => (s.from === "waste" ? st.waste.slice(-1) : s.from === "found" ? st.found[s.f].slice(-1) : st.tab[s.col].slice(s.idx));
  const canFound = (c: Card, f: number) => {
    if (f !== c.s) return false; // 더미마다 정해진 무늬(♠♥♦♣)만 올려요
    const top = st.found[f][st.found[f].length - 1];
    return top ? top.s === c.s && top.r === c.r - 1 : c.r === 1;
  };
  const canTab = (c: Card, col: number) => {
    const top = st.tab[col][st.tab[col].length - 1];
    return top ? top.up && red(top) !== red(c) && top.r === c.r + 1 : c.r === 13;
  };
  const undo = () => {
    const prev = hist[hist.length - 1];
    if (!prev || won) return;
    setSt(prev);
    setHist(hist.slice(0, -1));
    setSel(null);
    setMoves((m) => m + 1);
  };
  const commit = (s: Sel, to: { tab?: number; found?: number }) => {
    const cards = picked(s);
    const n = { tab: st.tab.map((x) => x.slice()), stock: st.stock, waste: st.waste.slice(), found: st.found.map((x) => x.slice()) };
    if (s.from === "waste") n.waste.pop();
    else if (s.from === "found") n.found[s.f].pop();
    else {
      n.tab[s.col] = n.tab[s.col].slice(0, s.idx);
      const last = n.tab[s.col][n.tab[s.col].length - 1];
      if (last && !last.up) n.tab[s.col][n.tab[s.col].length - 1] = { ...last, up: true };
    }
    if (to.found !== undefined) n.found[to.found].push(...cards);
    else n.tab[to.tab!].push(...cards);
    sfx(to.found !== undefined ? "coin" : "place");
    setHist((h) => [...h, st].slice(-200));
    setSt(n);
    setSel(null);
    setMoves((m) => m + 1);
  };
  const autoFound = (s: Sel) => {
    const cards = picked(s);
    if (cards.length !== 1) return false;
    for (let f = 0; f < 4; f++) if (canFound(cards[0], f)) return commit(s, { found: f }), true;
    return false;
  };
  const tapSource = (s: Sel) => {
    if (sel) {
      // 선택된 카드를 이 줄로 옮기기 시도
      if (s.from === "tab") return dropTab(s.col);
      if (s.from === "found") return dropFound(s.f);
    }
    if (picked(s).length === 0) return;
    setSel(s);
  };
  const dropTab = (col: number) => {
    if (!sel) return;
    const cards = picked(sel);
    if (sel.from === "tab" && sel.col === col) return setSel(null);
    if (cards.length && canTab(cards[0], col)) commit(sel, { tab: col });
    else setSel(null);
  };
  const dropFound = (f: number) => {
    if (!sel) return;
    const cards = picked(sel);
    if (cards.length === 1 && canFound(cards[0], f)) commit(sel, { found: f });
    else setSel(null);
  };
  const draw = () => {
    if (won || (!st.stock.length && !st.waste.length)) return;
    sfx("flip");
    setHist((h) => [...h, st].slice(-200));
    setSel(null);
    if (!st.stock.length) setSt({ ...st, stock: st.waste.slice().reverse().map((c) => ({ ...c, up: false })), waste: [] });
    else setSt({ ...st, stock: st.stock.slice(0, -1), waste: [...st.waste, { ...st.stock[st.stock.length - 1], up: true }] });
  };
  const isSel = (s: Sel) => sel && JSON.stringify(sel) === JSON.stringify(s);
  const face = (c: Card | undefined, hi = false, extra: React.CSSProperties = {}) => (
    <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-start", width: "100%", aspectRatio: "5 / 7", borderRadius: 6, padding: "2px 4px", boxSizing: "border-box", background: !c ? "transparent" : c.up ? "#fff" : "repeating-linear-gradient(45deg,#1e88e5,#1e88e5 4px,#1565c0 4px,#1565c0 8px)", border: c ? (hi ? "2px solid #ff9800" : "1px solid #bbb") : "1px dashed var(--line)", color: c && red(c) ? "#d32f2f" : "#212121", fontWeight: 800, fontSize: "clamp(11px,3.2vw,16px)", lineHeight: 1.1, ...extra }}>
      {c?.up && (<><span>{RANK[c.r]}</span><span>{SUIT[c.s]}</span></>)}
    </span>
  );
  const reset = () => {
    setSt(deal());
    setHist([]);
    setSel(null);
    setMoves(0);
  };
  const btn = { padding: 0, border: "none", background: "none", width: "100%", display: "block" } as const;

  return (
    <div className="stack">
      <Stats items={[[tr("이동"), moves], [tr("최고"), best ?? "-"]]} />
      <p className="muted small" style={{ margin: 0 }}>{tr("카드를 누르면 선택, 옮길 곳을 누르면 이동해요. 두 번 누르면 맨 위 카드가 기초 더미로 올라가요.")}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, maxWidth: 560, margin: "0 auto", width: "100%" }}>
        <button type="button" style={btn} onClick={draw} aria-label={tr("카드 뒤집기, 남은 {0}장", st.stock.length)}>
          {st.stock.length ? face({ s: 0, r: 1, up: false }) : face(undefined, false, { display: "flex", alignItems: "center", justifyContent: "center" })}
        </button>
        <button type="button" style={btn} onClick={() => (isSel({ from: "waste" }) ? autoFound({ from: "waste" }) || setSel(null) : tapSource({ from: "waste" }))} aria-label={tr("버린 카드")}>
          {face(st.waste[st.waste.length - 1], !!isSel({ from: "waste" }))}
        </button>
        <span />
        {st.found.map((f, k) => (
          <button key={k} type="button" style={btn} onClick={() => (sel ? dropFound(k) : tapSource({ from: "found", f: k }))} aria-label={tr("기초 더미 {0}", k + 1)}>
            {f.length ? face(f[f.length - 1], !!isSel({ from: "found", f: k })) : <span style={{ display: "flex", alignItems: "center", justifyContent: "center", aspectRatio: "5 / 7", border: "1px dashed var(--line)", borderRadius: 6, color: "var(--muted)" }}>{SUIT[k]}</span>}
          </button>
        ))}
        {st.tab.map((col, c) => (
          <div key={c} style={{ display: "flex", flexDirection: "column", minHeight: 120 }} onClick={() => !col.length && dropTab(c)}>
            {!col.length && face(undefined)}
            {col.map((card, i) => (
              <button
                key={i}
                type="button"
                style={{ ...btn, marginTop: i ? (card.up ? "-90%" : "-115%") : 0 }}
                disabled={!card.up}
                onClick={(e) => {
                  e.stopPropagation();
                  if (sel && !(sel.from === "tab" && sel.col === c)) return dropTab(c);
                  if (isSel({ from: "tab", col: c, idx: i }) && i === col.length - 1) return void (autoFound({ from: "tab", col: c, idx: i }) || setSel(null));
                  setSel({ from: "tab", col: c, idx: i });
                }}
                aria-label={card.up ? `${SUIT[card.s]} ${RANK[card.r]}` : tr("뒤집힌 카드")}
              >
                {face(card, !!(sel && sel.from === "tab" && sel.col === c && i >= sel.idx))}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn small" onClick={undo} disabled={!hist.length || won}>{tr("↩ 되돌리기")}</button>
        <button type="button" className="btn small" onClick={reset}>{tr("새 게임")}</button>
      </div>
      {won && <Result title={tr("🎉 모든 카드를 정리했어요!")} onRetry={reset} share={{ text: tr("{0} {1}번 만에 클리어!", name, moves), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}번 이동", moves)}</p></Result>}
    </div>
  );
}
