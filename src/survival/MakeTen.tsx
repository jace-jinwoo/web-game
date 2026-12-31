"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { useBest } from "../../lib/useBest";
import Result from "../play/Result";
import { Stats } from "../board/common";
import { calc, makeTenPuzzle, solveTarget, type Op } from "./logic";
import { sfx } from "../play/sound";

type Item = { v: number; label: string; id: number };
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : (Math.round(v * 100) / 100).toString());
const TIME = 120;

export default function MakeTen({ slug, name }: { slug: string; name: string }) {
  const [base, setBase] = useState<number[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [hist, setHist] = useState<Item[][]>([]);
  const [a, setA] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [solved, setSolved] = useState(0);
  const [msg, setMsg] = useState("");
  const [left, setLeft] = useState(TIME);
  const [phase, setPhase] = useState<"play" | "over">("play");
  const end = useRef(0);
  const { best, submit } = useBest(`minigames:${slug}:best`, "max");

  const load = () => {
    const n = makeTenPuzzle();
    setBase(n);
    setItems(n.map((v, i) => ({ v, label: String(v), id: i })));
    setHist([]);
    setA(null);
    setOp(null);
  };
  const restart = () => {
    setSolved(0);
    setMsg(tr("숫자 → 기호 → 숫자 순서로 눌러 계산해요. 네 숫자를 모두 써서 10을 만드세요!"));
    end.current = Date.now() + TIME * 1000;
    setLeft(TIME);
    setPhase("play");
    load();
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(restart, []);
  useEffect(() => {
    if (phase !== "play") return;
    const id = setInterval(() => {
      const l = Math.max(0, Math.round((end.current - Date.now()) / 1000));
      setLeft(l);
      if (l <= 0) {
        setPhase("over");
        submit(solved);
      }
    }, 250);
    return () => clearInterval(id);
  }, [phase, solved, submit]);

  const tapNum = (k: number) => {
    if (phase !== "play") return;
    if (a === null || op === null) return setA(k === a ? null : k);
    if (k === a) return;
    const x = items[a];
    const y = items[k];
    const v = calc(x.v, op, y.v);
    if (v === null) return setMsg(tr("0으로는 나눌 수 없어요"));
    const next = items.filter((_, i) => i !== a && i !== k);
    const made = { v, label: fmt(v), id: Date.now() };
    next.push(made);
    setHist([...hist, items]);
    setItems(next);
    setA(next.length - 1);
    setOp(null);
    if (next.length === 1) {
      if (Math.abs(v - 10) < 1e-9) {
        sfx("coin");
        setSolved((s) => s + 1);
        setMsg(tr("🎉 정답! ({0})", base.join(", ")));
        setTimeout(load, 600);
      } else {
        sfx("bad");
        setMsg(tr("{0}이 됐어요. 되돌리기로 다시 해 보세요", fmt(v)));
      }
    }
  };
  const undo = () => {
    if (!hist.length) return;
    setItems(hist[hist.length - 1]);
    setHist(hist.slice(0, -1));
    setA(null);
    setOp(null);
  };
  const skip = () => {
    setMsg(tr("풀이 예: {0} = 10", solveTarget(base)));
    end.current -= 10_000;
    load();
  };

  return (
    <div className="stack">
      <Stats items={[["⏱️", tr("{0}초", left)], [tr("성공"), solved], [tr("최고"), best ?? "-"]]} />
      <p className="muted small" role="status" style={{ margin: 0 }}>{msg}</p>
      <div className="row" style={{ justifyContent: "center", gap: 10 }}>
        {items.map((it, k) => (
          <button key={it.id} type="button" className={`cell-btn ${a === k ? "hi" : ""}`} onClick={() => tapNum(k)} style={{ width: 72, height: 72, aspectRatio: "auto", fontSize: it.label.length > 3 ? 18 : 28 }}>
            {it.label}
          </button>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "center" }}>
        {(["+", "-", "×", "÷"] as Op[]).map((o) => (
          <button key={o} type="button" className={`btn ${op === o ? "primary" : ""}`} disabled={a === null} onClick={() => setOp(o)} style={{ width: 56, fontSize: 22 }}>
            {o}
          </button>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn small" onClick={undo} disabled={!hist.length}>{tr("↩ 되돌리기")}</button>
        <button type="button" className="btn small" onClick={skip}>{tr("건너뛰기 (-10초)")}</button>
      </div>
      {phase === "over" && <Result title={tr("⏰ 시간 끝!")} onRetry={restart} share={{ text: tr("{0} 2분 동안 {1}문제 성공!", name, solved), path: `/${slug}` }}><p style={{ margin: 0 }}>{tr("{0}문제", solved)}</p></Result>}
    </div>
  );
}
