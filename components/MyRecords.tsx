"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { exportRecords, getDaily, getStreak, importRecords, todayKST, type Streak } from "../lib/daily";
import { GAME_LIST } from "../lib/slugs";
import { QUIZ_TOPICS } from "../src/quiz/slugs";

/** 새 게임들의 기록(localStorage 'minigames:<slug>:…')을 모두 찾아 보여 줘요 */
const LEVEL: Record<string, string> = { easy: "쉬움", normal: "보통", hard: "어려움" };
const NAME = Object.fromEntries(GAME_LIST.map(([s, t, e]) => [s, `${e} ${t}`]));
/** 퀴즈의 주제별 기록 → 어느 게임의 어떤 주제인지 */
const TOPIC = Object.fromEntries(Object.entries(QUIZ_TOPICS).flatMap(([g, ts]) => ts.slice(1).map(([id, t]) => [id, { g, t }])));
const FMT: Record<string, (v: number) => string> = {
  "1to50": (v) => `${(v / 100).toFixed(2)}초`,
  "ten-seconds": (v) => `${(v / 1000).toFixed(3)}초 차이`,
  minesweeper: (v) => `${v}초`,
  nonogram: (v) => `${v}초`,
  maze: (v) => `${v}초`,
  "fifteen-puzzle": (v) => `${v}번 이동`,
  hanoi: (v) => `${v}번 이동`,
  solitaire: (v) => `${v}번 이동`,
};
type Rec = { key: string; label: string; href: string; text: string };
function scanRecords(known: Set<string>): Rec[] {
  const out: Rec[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      const m = key.match(/^minigames:([^:]+):(?:(.+):)?(best|wld)$/);
      if (!m || known.has(key) || !(NAME[m[1]] || TOPIC[m[1]])) continue;
      const [, id, sub, kind] = m;
      const topic = TOPIC[id];
      const slug = topic?.g ?? id;
      const raw = localStorage.getItem(key) ?? "";
      const sub2 = topic ? ` (${topic.t})` : sub ? ` (${LEVEL[sub] ?? (/^\d+$/.test(sub) ? `원판 ${sub}개` : sub)})` : "";
      let text = "";
      if (kind === "wld") {
        try {
          const [w, d, l] = JSON.parse(raw);
          text = `${w}승 ${d}무 ${l}패`;
        } catch {
          continue;
        }
      } else {
        const v = Number(raw);
        if (!Number.isFinite(v)) continue;
        text = (FMT[slug] ?? ((n: number) => `최고 ${n.toLocaleString()}`))(v);
      }
      out.push({ key, label: `${NAME[slug]}${sub2}${kind === "wld" ? " 전적" : ""}`, href: `/${slug}`, text });
    }
  } catch {
    /* 저장소를 못 쓰는 환경 */
  }
  return out.sort((a, b) => a.label.localeCompare(b.label, "ko"));
}

/** 최고 기록 키와 보여 줄 이름 */
const BESTS: { key: string; label: string; href: string; unit: (v: number) => string }[] = [
  { key: "minigames:sudoku:best:easy", label: "스도쿠 쉬움 (최단 시간)", href: "/sudoku", unit: (v) => `${Math.floor(v / 60)}분 ${v % 60}초` },
  { key: "minigames:sudoku:best:normal", label: "스도쿠 보통 (최단 시간)", href: "/sudoku", unit: (v) => `${Math.floor(v / 60)}분 ${v % 60}초` },
  { key: "minigames:sudoku:best:hard", label: "스도쿠 어려움 (최단 시간)", href: "/sudoku", unit: (v) => `${Math.floor(v / 60)}분 ${v % 60}초` },
  { key: "minigames:reaction:best", label: "반응속도 (가장 빠른 기록)", href: "/reaction", unit: (v) => `${v}ms` },
  { key: "minigames:blocks:best", label: "블록 쌓기 (최고 점수)", href: "/blocks", unit: (v) => `${v.toLocaleString()}점` },
  { key: "minigames:shooter:best", label: "비행기 슈팅 (최고 점수)", href: "/shooter", unit: (v) => `${v.toLocaleString()}점` },
  { key: "minigames:breakout:best", label: "벽돌깨기 (최고 점수)", href: "/breakout", unit: (v) => `${v.toLocaleString()}점` },
  { key: "minigames:memory:best:easy", label: "메모리카드 쉬움 (최소 시도)", href: "/memory", unit: (v) => `${v}번` },
  { key: "minigames:memory:best:normal", label: "메모리카드 보통 (최소 시도)", href: "/memory", unit: (v) => `${v}번` },
  { key: "minigames:memory:best:hard", label: "메모리카드 어려움 (최소 시도)", href: "/memory", unit: (v) => `${v}번` },
];

export default function MyRecords() {
  const [s, setS] = useState<Streak | null>(null);
  const [bests, setBests] = useState<Record<string, number>>({});
  const [others, setOthers] = useState<Rec[]>([]);
  const [week, setWeek] = useState<{ date: string; sudoku: boolean; cho: boolean }[]>([]);
  const [code, setCode] = useState("");
  const [restore, setRestore] = useState("");
  const [msg, setMsg] = useState("");

  const load = () => {
    setS(getStreak());
    const b: Record<string, number> = {};
    for (const it of BESTS) {
      try {
        const v = window.localStorage.getItem(it.key);
        if (v !== null && Number.isFinite(Number(v))) b[it.key] = Number(v);
      } catch {
        /* 무시 */
      }
    }
    setBests(b);
    setOthers(scanRecords(new Set(BESTS.map((x) => x.key))));
    const days: { date: string; sudoku: boolean; cho: boolean }[] = [];
    const now = Date.now();
    for (let i = 6; i >= 0; i--) {
      const date = todayKST(new Date(now - i * 86400_000));
      days.push({ date, sudoku: !!getDaily("sudoku", date), cho: !!getDaily("choseong", date) });
    }
    setWeek(days);
  };
  useEffect(load, []);

  const doExport = async () => {
    const c = exportRecords();
    setCode(c);
    try {
      await navigator.clipboard.writeText(c);
      setMsg("백업 코드를 복사했어요. 메모장이나 메신저 '나에게 보내기'에 붙여 넣어 보관하세요.");
    } catch {
      setMsg("아래 백업 코드를 길게 눌러 복사해 보관하세요.");
    }
  };
  const doImport = () => {
    try {
      const n = importRecords(restore);
      setMsg(`기록 ${n}개를 되돌렸어요.`);
      setRestore("");
      load();
    } catch {
      setMsg("백업 코드가 올바르지 않아요. 복사한 코드를 그대로 붙여 넣어 주세요.");
    }
  };

  return (
    <div className="stack">
      <section className="panel stack">
        <h2 style={{ margin: 0 }}>🔥 연속 기록</h2>
        <p style={{ margin: 0 }}>
          지금 <b>{s?.current ?? 0}일</b> 연속 · 최장 <b>{s?.best ?? 0}일</b> · 지금까지 <b>{s?.totalDays ?? 0}일</b> 플레이
        </p>
        <div className="week">
          {week.map((d) => (
            <div key={d.date} className="week-day">
              <span className="muted small">{d.date.slice(5)}</span>
              <span title="오늘의 스도쿠">{d.sudoku ? "🔢" : "·"}</span>
              <span title="오늘의 초성퀴즈">{d.cho ? "🔤" : "·"}</span>
            </div>
          ))}
        </div>
        <p className="muted small" style={{ margin: 0 }}>
          하루에 한 게임 이상 하면 연속 기록이 이어져요. <Link href="/sudoku#daily">오늘의 스도쿠</Link> ·{" "}
          <Link href="/choseong#daily">오늘의 초성퀴즈</Link>
        </p>
      </section>

      <section className="panel stack">
        <h2 style={{ margin: 0 }}>🏆 최고 기록</h2>
        <ul className="guide-links" style={{ margin: 0 }}>
          {BESTS.filter((b) => bests[b.key] !== undefined).map((b) => (
            <li key={b.key}>
              <Link href={b.href}>{b.label}</Link> – {b.unit(bests[b.key])}
            </li>
          ))}
          {others.map((r) => (
            <li key={r.key}>
              <Link href={r.href}>{r.label}</Link> – {r.text}
            </li>
          ))}
          {!BESTS.some((b) => bests[b.key] !== undefined) && !others.length && <li className="muted">아직 기록이 없어요. 게임을 끝내면 여기에 모여요.</li>}
        </ul>
      </section>

      <section className="panel stack">
        <h2 style={{ margin: 0 }}>💾 기록 백업·복원</h2>
        <p className="muted" style={{ margin: 0 }}>
          기록은 로그인 없이 이 기기의 브라우저에만 저장돼요. 브라우저 데이터를 지우거나 기기를 바꾸기 전에 백업 코드를 만들어
          두면, 다른 기기에서 그대로 되돌릴 수 있어요. 백업 코드는 서버로 보내지 않아요.
        </p>
        <div className="row">
          <button className="btn primary" type="button" onClick={doExport}>
            백업 코드 만들기
          </button>
        </div>
        {code && <textarea className="code-box" readOnly value={code} rows={3} onFocus={(e) => e.currentTarget.select()} aria-label="백업 코드" />}
        <textarea
          className="code-box"
          rows={3}
          placeholder="다른 기기에서 만든 백업 코드를 붙여 넣으세요"
          value={restore}
          onChange={(e) => setRestore(e.target.value)}
          aria-label="복원할 백업 코드"
        />
        <div className="row">
          <button className="btn" type="button" onClick={doImport} disabled={!restore.trim()}>
            기록 되돌리기
          </button>
        </div>
        {msg && (
          <p role="status" style={{ margin: 0 }}>
            {msg}
          </p>
        )}
      </section>
    </div>
  );
}
