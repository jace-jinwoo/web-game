"use client";

import { tr } from "../../lib/tr";
import { useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { Stats } from "./common";
import { sfx } from "../play/sound";

const COLORS = ["#ef5350", "#ffa726", "#ffee58", "#66bb6a", "#42a5f5", "#5c6bc0", "#ab47bc", "#ec407a"];

export default function Hanoi({ slug, name }: { slug: string; name: string }) {
  const [disks, setDisks] = useState(4);
  const [pegs, setPegs] = useState<number[][]>(() => [[4, 3, 2, 1], [], []]);
  const [sel, setSel] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const done = pegs[2].length === disks;
  const { best, submit } = useBest(`minigames:${slug}:${disks}:best`, "min");
  const min = 2 ** disks - 1;

  const reset = (d = disks) => {
    setDisks(d);
    setPegs([Array.from({ length: d }, (_, i) => d - i), [], []]);
    setSel(null);
    setMoves(0);
  };
  const tap = (p: number) => {
    if (done) return;
    if (sel === null) {
      if (pegs[p].length) {
        sfx("pick");
        setSel(p);
      }
      return;
    }
    if (sel === p) return setSel(null);
    const from = pegs[sel];
    const to = pegs[p];
    const disk = from[from.length - 1];
    if (to.length && to[to.length - 1] < disk) {
      sfx("bad");
      setSel(null);
      return;
    }
    const np = pegs.map((x) => x.slice());
    np[sel].pop();
    np[p].push(disk);
    sfx("place");
    setPegs(np);
    setSel(null);
    const m = moves + 1;
    setMoves(m);
    if (np[2].length === disks) submit(m);
  };

  return (
    <div className="stack">
      <div className="tabs">
        {[3, 4, 5, 6, 7].map((d) => (
          <button key={d} type="button" className={`tab ${disks === d ? "on" : ""}`} onClick={() => reset(d)}>
            {tr("원판 {0}개", d)}
          </button>
        ))}
      </div>
      <Stats items={[[tr("이동"), moves], [tr("최소"), min], [tr("내 최고"), best ?? "-"]]} />
      <p className="muted small" style={{ margin: 0 }}>{tr("기둥을 눌러 맨 위 원판을 집고, 옮길 기둥을 누르세요. 큰 원판은 작은 원판 위에 못 올려요.")}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, maxWidth: 560, margin: "0 auto", width: "100%" }}>
        {pegs.map((peg, p) => (
          <button key={p} type="button" onClick={() => tap(p)} aria-label={tr("{0}번 기둥, 원판 {1}개{2}", p + 1, peg.length, sel === p ? tr(", 선택됨") : "")} style={{ position: "relative", height: 40 + disks * 26, background: sel === p ? "rgba(255,183,77,.2)" : "var(--panel2)", border: "1px solid var(--line)", borderRadius: 12, padding: 0, display: "flex", flexDirection: "column-reverse", alignItems: "center", gap: 2, paddingBottom: 8 }}>
            <span style={{ position: "absolute", bottom: 8, top: 14, width: 6, background: "#8d6e63", borderRadius: 3 }} />
            {peg.map((d, k) => (
              <span key={d} style={{ position: "relative", height: 22, width: `${24 + (d / disks) * 70}%`, background: COLORS[(d - 1) % 8], borderRadius: 8, transform: sel === p && k === peg.length - 1 ? "translateY(-12px)" : undefined }} />
            ))}
          </button>
        ))}
      </div>
      {done && <Result title={moves === min ? tr("🏆 최소 횟수로 완성!") : tr("🎉 완성!")} onRetry={() => reset(Math.min(7, disks + (moves === min ? 1 : 0)))} retryLabel={moves === min && disks < 7 ? tr("원판 하나 더") : tr("다시 하기")} share={{ text: tr("{0} 원판 {1}개를 {2}번(최소 {3}) 만에!", name, disks, moves, min), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}번 이동 (최소 {1}번)", moves, min)}</p></Result>}
    </div>
  );
}
