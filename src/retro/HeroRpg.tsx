"use client";

import { tr } from "../../lib/tr";
import { useCallback, useEffect, useRef, useState } from "react";
import { SCROLL_KEYS, gameKeyOk } from "../../lib/utils";
import ShareButton from "../../components/ShareButton";
import { sfx } from "../play/sound";
import { ARMORS, POTION, RN, WEAPONS, atk, def, fightTurn, makeFloor, makeMob, mhp, mmp, need, newHero, readHero, stepTo, type Cmd, type Floor, type Hero, type Mob } from "./rpg";

const ICON = ["", "", "", "🎁", "🪜", "👑", "⛲"];
const THEME = [["#c8e6c9", "#5d8a5e"], ["#d7ccc8", "#6d4c41"], ["#cfd8dc", "#455a64"], ["#ffccbc", "#8e3b22"]];

export default function HeroRpg({ slug, name }: { slug: string; name: string }) {
  const [h, setH] = useState<Hero | null>(null);
  const [f, setF] = useState<Floor | null>(null); // null 이면 마을
  const [mob, setMob] = useState<{ m: Mob; at: number } | null>(null);
  const [log, setLog] = useState<string[]>([tr("마을에 도착했어요. 장비를 갖추고 던전으로 떠나 보세요!")]);
  const [shake, setShake] = useState<"" | "me" | "mob">("");
  const [ending, setEnding] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const walk = useRef<ReturnType<typeof setTimeout> | null>(null);
  const KEY = `minigames:${slug}:save`;
  const say = (...s: string[]) => setLog((l) => [...s.reverse(), ...l].slice(0, 6));

  useEffect(() => {
    let v: Hero | null = null;
    try {
      v = readHero(localStorage.getItem(KEY));
    } catch {
      /* 무시 */
    }
    setH(v ?? newHero());
    if (v) setLog([tr("다시 왔군요! 레벨 {0} 용사, {1}층까지 갈 수 있어요", v.lv, v.max)]);
    return () => {
      if (walk.current) clearTimeout(walk.current);
    };
  }, [KEY]);
  useEffect(() => {
    if (!h) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(h));
      localStorage.setItem(`minigames:${slug}:best`, String(h.max));
    } catch {
      /* 저장소를 못 쓰는 환경 */
    }
  }, [h, KEY, slug]);

  const enter = (n: number) => {
    sfx("start");
    setF(makeFloor(n));
    setMob(null);
    say(tr("{0}층에 들어왔어요{1}", n, n % 5 === 0 ? tr(". 강한 기운이 느껴져요…") : ""));
  };
  const town = (m: string) => {
    setF(null);
    setMob(null);
    say(m);
  };

  /** 한 칸 이동하고 그 칸의 일을 처리해요. 계속 걸어도 되면 true */
  const step = useCallback(
    (to: number): boolean => {
      if (!f || !h || mob || f.t[to] === 1) return false;
      const v = f.t[to];
      if (v === 2 || v === 5) {
        const m = makeMob(f.floor, v === 5);
        setMob({ m, at: to });
        say(tr("{0} {1}이(가) 나타났어요!", m.e, m.n));
        sfx(v === 5 ? "boom" : "power");
        return false;
      }
      if (v === 4) {
        const n = f.floor + 1;
        setH({ ...h, max: Math.max(h.max, n) });
        enter(n);
        return false;
      }
      const t = f.t.slice();
      t[to] = 0;
      setF({ ...f, t, me: to });
      if (v === 3) {
        const g = 15 + f.floor * 12 + Math.floor(Math.random() * 10 * f.floor);
        if (Math.random() < 0.35) {
          setH({ ...h, potion: h.potion + 1 });
          say(tr("보물 상자에서 물약을 찾았어요!"));
        } else {
          setH({ ...h, gold: h.gold + g });
          say(tr("보물 상자에서 금화 {0}개를 찾았어요!", g));
        }
        sfx("coin");
        return false;
      }
      if (v === 6) {
        setH({ ...h, hp: mhp(h), mp: mmp(h) });
        say(tr("맑은 샘물을 마셔 체력과 마력이 가득 찼어요!"));
        sfx("ok");
        return false;
      }
      sfx("move");
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [f, h, mob],
  );
  const stepRef = useRef(step);
  stepRef.current = step;
  const fRef = useRef(f);
  fRef.current = f;
  const goTo = (c: number) => {
    if (walk.current) clearTimeout(walk.current);
    const next = () => {
      const cur = fRef.current;
      if (!cur) return;
      const s = stepTo(cur, c);
      if (s === null || !stepRef.current(s)) return;
      walk.current = setTimeout(next, 110);
    };
    next();
  };

  const cmd = useCallback(
    (c: Cmd) => {
      if (!h || !mob || !f) return;
      const r = fightTurn(h, mob.m, c);
      if (!r) {
        sfx("bad");
        return say(c === "potion" ? (h.potion ? tr("체력이 이미 가득해요") : tr("물약이 없어요")) : c === "cure" && h.hp >= mhp(h) ? tr("체력이 이미 가득해요") : tr("마력이 모자라요"));
      }
      sfx(r.end === "win" ? (r.up ? "level" : "coin") : r.took > r.dealt ? "hurt" : "hit");
      setShake(r.dealt ? "mob" : r.took ? "me" : "");
      setTimeout(() => setShake(""), 200);
      say(...r.log);
      if (r.end === "lose") {
        const lost = Math.floor(h.gold * 0.3);
        setH({ ...r.h, hp: mhp(r.h), mp: mmp(r.h), gold: h.gold - lost });
        sfx("lose");
        return town(tr("마을 사람들이 구해 줬어요. 금화 {0}개를 잃었어요", lost));
      }
      setH(r.h);
      if (r.end === "win") {
        const t = f.t.slice();
        t[mob.at] = mob.m.boss ? 4 : 0;
        setF({ ...f, t, me: mob.m.boss ? f.me : mob.at });
        setMob(null);
        if (mob.m.boss && f.floor === 10 && !r.h.won) {
          setH({ ...r.h, won: true });
          setEnding(true);
          sfx("win");
        }
      } else if (r.end === "run") setMob(null);
      else setMob({ ...mob, m: r.m });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [h, mob, f],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!f || ending || !gameKeyOk(e)) return;
      if (mob) {
        const k = (["hit", "fire", "cure", "potion", "run"] as Cmd[])[Number(e.key) - 1];
        if (k && !e.repeat) cmd(k);
        else if (SCROLL_KEYS.has(e.key) && e.key !== " ") e.preventDefault();
        return;
      }
      const d = ({ ArrowUp: -RN, w: -RN, ArrowDown: RN, s: RN, ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 } as Record<string, number>)[e.key];
      if (d === undefined) return;
      e.preventDefault();
      if (walk.current) clearTimeout(walk.current);
      const x = f.me % RN;
      const to = f.me + d;
      if (to < 0 || to >= RN * RN || (d === -1 && !x) || (d === 1 && x === RN - 1)) return;
      step(to);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [f, mob, step, cmd, ending]);

  if (!h) return <div className="game-loading">{tr("용사를 깨우는 중…")}</div>;
  const inn = 5 + h.lv * 4;
  const buy = (cost: number, next: Partial<Hero>, m: string) => {
    if (h.gold < cost) {
      sfx("bad");
      return say(tr("금화가 모자라요"));
    }
    sfx("coin");
    setH({ ...h, ...next, gold: h.gold - cost });
    say(m);
  };
  const gauge = (v: number, m: number, col: string) => (
    <span style={{ display: "block", height: 9, borderRadius: 5, background: "var(--panel2)", overflow: "hidden" }}>
      <span style={{ display: "block", height: "100%", width: `${Math.max(0, Math.min(100, (v / m) * 100))}%`, background: col, transition: "width .2s" }} />
    </span>
  );
  const th = f ? THEME[Math.min(3, Math.floor((f.floor - 1) / 3))] : THEME[0];
  const nw = WEAPONS[h.w + 1];
  const na = ARMORS[h.a + 1];

  return (
    <div className="stack">
      <div className="panel" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 16px", fontSize: 14 }}>
        <b>{tr("🧙 레벨 {0}", h.lv)}</b>
        <span style={{ textAlign: "right" }}>🪙 {h.gold} · 🧪 {h.potion}</span>
        <span>{tr("체력 {0}/{1}", h.hp, mhp(h))}{gauge(h.hp, mhp(h), "#ef5350")}</span>
        <span>{tr("마력 {0}/{1}", h.mp, mmp(h))}{gauge(h.mp, mmp(h), "#42a5f5")}</span>
        <span className="muted small">⚔️ {Math.round(atk(h))} {WEAPONS[h.w][0]} · 🛡️ {Math.round(def(h))} {ARMORS[h.a][0]}</span>
        <span className="small">{tr("경험치 {0}/{1}", h.exp, need(h.lv))}{gauge(h.exp, need(h.lv), "#ffca28")}</span>
      </div>
      {ending ? (
        <div className="result stack">
          <h2>{tr("🏆 마왕을 물리쳤어요!")}</h2>
          <p style={{ margin: 0 }}>{tr("레벨 {0} 용사가 세상을 구했어요. 11층부터는 끝없이 깊어지는 고대 던전이 열려요.", h.lv)}</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button type="button" className="btn primary" onClick={() => setEnding(false)}>{tr("모험 계속하기")}</button>
            <ShareButton text={tr("{0}에서 레벨 {1}로 마왕을 물리쳤어요!", name, h.lv)} path={`/${slug}`} />
          </div>
        </div>
      ) : !f ? (
        <div className="stack">
          <div className="panel" style={{ textAlign: "center", fontSize: 40, background: "linear-gradient(#b3e5fc,#c5e1a5)" }} aria-hidden>🏘️🌳🧙🏰</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
            <button type="button" className="btn" onClick={() => buy(h.gold < inn ? 0 : inn, { hp: mhp(h), mp: mmp(h) }, tr("푹 쉬었어요. 체력과 마력이 가득!"))}>{tr("🛏️ 여관 ({0})", h.gold < inn ? tr("무료") : `${inn}`)}</button>
            <button type="button" className="btn" onClick={() => buy(POTION.price, { potion: h.potion + 1 }, tr("물약을 샀어요"))}>{tr("🧪 물약 ({0})", POTION.price)}</button>
            <button type="button" className="btn" disabled={!nw} onClick={() => nw && buy(nw[2], { w: h.w + 1 }, tr("{0}을(를) 장비했어요!", nw[0]))}>⚔️ {nw ? `${nw[0]} +${nw[1]} (${nw[2]})` : tr("최고 무기")}</button>
            <button type="button" className="btn" disabled={!na} onClick={() => na && buy(na[2], { a: h.a + 1 }, tr("{0}을(를) 장비했어요!", na[0]))}>🛡️ {na ? `${na[0]} +${na[1]} (${na[2]})` : tr("최고 갑옷")}</button>
          </div>
          <div className="row" style={{ justifyContent: "center" }}>
            <button type="button" className="btn primary" onClick={() => enter(h.max)}>{tr("🗝️ {0}층으로 출발", h.max)}</button>
            {h.max > 1 && (
              <label className="row" style={{ gap: 6 }}>
                <span className="muted small">{tr("다른 층")}</span>
                <select className="field" style={{ width: "auto", flex: "0 0 auto", padding: "8px 10px", fontSize: 15 }} value="" onChange={(e) => e.target.value && enter(Number(e.target.value))} aria-label={tr("다른 층으로 가기")}>
                  <option value="">{tr("고르기")}</option>
                  {Array.from({ length: h.max }, (_, i) => <option key={i} value={i + 1}>{tr("{0}층", i + 1)}</option>)}
                </select>
              </label>
            )}
          </div>
        </div>
      ) : (
        <div className="stack">
          <div style={{ position: "relative", maxWidth: 420, width: "100%", margin: "0 auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${RN}, 1fr)`, borderRadius: 12, overflow: "hidden", border: `4px solid ${th[1]}` }} aria-label={tr("{0}층 지도", f.floor)}>
              {f.t.map((v, i) => (
                <button key={i} type="button" tabIndex={-1} onClick={() => goTo(i)} aria-label={v === 1 ? tr("벽") : v === 2 ? tr("몬스터") : v === 3 ? tr("보물 상자") : v === 4 ? tr("계단") : v === 5 ? tr("보스") : v === 6 ? tr("샘물") : i === f.me ? tr("나") : tr("길")} style={{ aspectRatio: "1", padding: 0, border: "none", borderRadius: 0, background: v === 1 ? th[1] : th[0], boxShadow: v === 1 ? "inset 0 -5px 0 rgba(0,0,0,.25)" : "inset 0 0 0 1px rgba(0,0,0,.04)", fontSize: "clamp(16px,6vw,28px)", lineHeight: 1, cursor: v === 1 ? "default" : "pointer" }}>
                  {i === f.me ? "🧙" : v === 2 ? ["🟢", "🕷️", "💀", "👺"][Math.min(3, Math.floor((f.floor - 1) / 3))] : ICON[v]}
                </button>
              ))}
            </div>
            {mob && (
              <div className="stack" style={{ position: "absolute", inset: 0, background: "rgba(15,18,38,.94)", color: "#fff", borderRadius: 12, padding: 14, boxSizing: "border-box", justifyContent: "space-between", textAlign: "center", gap: 6 }}>
                <b>{mob.m.boss ? "👑 " : ""}{mob.m.n}</b>
                <div style={{ fontSize: mob.m.boss ? 104 : 78, lineHeight: 1.1, transform: shake === "mob" ? "translateX(8px) rotate(5deg)" : shake === "me" ? "translateY(12px) scale(1.1)" : undefined, transition: "transform .08s" }}>{mob.m.e}</div>
                <span className="small">{tr("체력 {0}/{1}", mob.m.hp, mob.m.max)}{gauge(mob.m.hp, mob.m.max, "#ef5350")}</span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  <button type="button" className="btn primary" onClick={() => cmd("hit")}>{tr("1. ⚔️ 공격")}</button>
                  <button type="button" className="btn" onClick={() => cmd("fire")} disabled={h.mp < 5}>{tr("2. 🔥 불꽃 베기 (5)")}</button>
                  <button type="button" className="btn" onClick={() => cmd("cure")} disabled={h.mp < 6}>{tr("3. ✨ 치유 (6)")}</button>
                  <button type="button" className="btn" onClick={() => cmd("potion")} disabled={!h.potion}>{tr("4. 🧪 물약 ({0})", h.potion)}</button>
                  <button type="button" className="btn" onClick={() => cmd("run")} disabled={mob.m.boss} style={{ gridColumn: "span 2" }}>{tr("5. 🏃 도망가기")}</button>
                </div>
              </div>
            )}
          </div>
          <div className="row" style={{ justifyContent: "center" }}>
            <span className="stat">🗺️ <b>{f.floor}</b>{tr("층")}</span>
            <button type="button" className="btn small" disabled={!!mob || !h.potion || h.hp >= mhp(h)} onClick={() => { setH({ ...h, potion: h.potion - 1, hp: Math.min(mhp(h), h.hp + POTION.heal + h.lv * 4) }); sfx("ok"); say(tr("물약을 마셨어요")); }}>{tr("🧪 물약 마시기")}</button>
            <button type="button" className="btn small" disabled={!!mob} onClick={() => town(tr("마을로 돌아왔어요"))}>{tr("🏘️ 마을로")}</button>
          </div>
        </div>
      )}
      <div className="panel small" role="log" aria-live="polite" style={{ minHeight: 96 }}>
        {log.map((l, i) => <div key={i} style={{ opacity: i ? 0.65 : 1, fontWeight: i ? 400 : 700 }}>{l}</div>)}
      </div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="muted small">{tr("방향키·칸 누르기로 이동. 자동으로 저장돼요.")}</span>
        {confirmNew ? (
          <span className="row" style={{ gap: 6 }}>
            <span className="small">{tr("정말 처음부터?")}</span>
            <button type="button" className="btn small" onClick={() => { setH(newHero()); town(tr("새로운 모험이 시작됐어요!")); setEnding(false); setConfirmNew(false); }}>{tr("네, 새로 시작")}</button>
            <button type="button" className="btn small" onClick={() => setConfirmNew(false)}>{tr("아니요")}</button>
          </span>
        ) : (
          <button type="button" className="btn small" onClick={() => setConfirmNew(true)}>{tr("처음부터")}</button>
        )}
      </div>
    </div>
  );
}
