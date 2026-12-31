"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import Result from "../play/Result";
import { sfx } from "../play/sound";
import { FORMS, GRADUATE, HAND, NEED, clash, doAct, formOf, newPet, petHp, readPet, rival, tick, train, type Act, type Hand, type Line, type Pet } from "./monster";

type Battle = { name: string; power: number; hp: number; max: number; my: number; myMax: number; log: string; end: "" | "win" | "lose"; next: Hand };

export default function MonsterRaise({ slug, name }: { slug: string; name: string }) {
  const [p, setP] = useState<Pet | null>(null);
  const [dex, setDex] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [bounce, setBounce] = useState(0);
  const [bar, setBar] = useState<number | null>(null); // 훈련 막대 위치
  const [fight, setFight] = useState<Battle | null>(null);
  const [evo, setEvo] = useState("");
  const barT = useRef(0);
  const KEY = `minigames:${slug}:save`;
  const DEX = `minigames:${slug}:dex`;

  // 불러오기 + 시간 흐름
  useEffect(() => {
    let pet: Pet | null = null;
    try {
      pet = readPet(localStorage.getItem(KEY), Date.now());
      const d = JSON.parse(localStorage.getItem(DEX) ?? "[]");
      if (Array.isArray(d)) setDex(d.map(String));
    } catch {
      /* 무시 */
    }
    const back = !!pet && Date.now() - pet.last > 10 * 60000;
    setP(tick(pet ?? newPet(Date.now()), Date.now()));
    setMsg(back ? tr("돌아왔군요! 기다리고 있었어요") : pet ? tr("오늘도 잘 부탁해요") : tr("신비한 알이에요. 따뜻하게 품어 주세요"));
    const id = setInterval(() => !document.hidden && setP((x) => x && tick(x, Date.now())), 1000);
    const vis = () => !document.hidden && setP((x) => x && tick(x, Date.now()));
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [KEY, DEX]);

  // 저장 + 진화 알림
  const stage = p?.stage;
  const prev = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!p) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* 저장소를 못 쓰는 환경 */
    }
  }, [p, KEY]);
  useEffect(() => {
    if (!p || stage === undefined) return;
    const f = formOf(p);
    if (prev.current !== undefined && stage > prev.current) {
      setEvo(tr("{0} {1}(으)로 자랐어요!", f.e, tr(f.n)));
      sfx("win");
      setTimeout(() => setEvo(""), 2600);
    }
    prev.current = stage;
    if (stage >= 1)
      setDex((d) => {
        if (d.includes(f.n)) return d;
        const n = [...d, f.n];
        try {
          localStorage.setItem(DEX, JSON.stringify(n));
          localStorage.setItem(`minigames:${slug}:best`, String(n.length));
        } catch {
          /* 무시 */
        }
        return n;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // 훈련 막대가 좌우로 왔다 갔다
  const training = bar !== null;
  useEffect(() => {
    if (!training) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      barT.current = (Math.sin(((now - t0) / 1000) * 4.2) + 1) / 2;
      setBar(barT.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [training]);

  if (!p) return <div className="game-loading">{tr("알을 가져오는 중…")}</div>;
  const f = formOf(p);
  const act = (a: Act) => {
    const r = doAct(p, a);
    setP(r.p);
    setMsg(r.msg);
    if (r.ok) setBounce((b) => b + 1);
    sfx(!r.ok ? "bad" : a === "feed" || a === "snack" ? "eat" : a === "wash" ? "splash" : a === "heal" ? "power" : a === "play" ? "jump" : "ok");
  };
  const ready = () => {
    if (p.stage === 0) return tr("먼저 알을 깨워 주세요");
    if (p.sleeping) return tr("자고 있어요");
    if (p.sick) return tr("아파서 할 수 없어요. 약을 주세요");
    if (p.energy < 15) return tr("기운이 없어요. 재워 주세요");
    if (p.hunger < 10) return tr("배가 고파요. 밥을 주세요");
    return "";
  };
  const guard = (f2: () => void) => {
    const no = ready();
    if (!no) return f2();
    setMsg(no);
    sfx("bad");
  };
  const hit = () => {
    const acc = 1 - Math.abs(barT.current - 0.5) * 2;
    const r = train(p, acc);
    setP(r.p);
    setBar(null);
    setBounce((b) => b + 1);
    setMsg(tr("{0} 힘 +{1}", r.gain === 3 ? tr("완벽한 훈련!") : r.gain === 2 ? tr("좋은 훈련!") : tr("훈련 완료"), r.gain));
    sfx(r.gain === 3 ? "power" : "hit");
  };
  const startFight = () => {
    const r = rival(p.wins);
    setP({ ...p, energy: Math.max(0, p.energy - 15) });
    setFight({ name: r.name, power: r.power, hp: petHp(r.power), max: petHp(r.power), my: petHp(p.power), myMax: petHp(p.power), log: tr("공격은 기술을, 기술은 막기를, 막기는 공격을 이겨요!"), end: "", next: Math.floor(Math.random() * 3) as Hand });
  };
  const turn = (h: Hand) => {
    if (!fight || fight.end) return;
    const [a, b] = clash(h, fight.next, p.power, fight.power);
    const my = Math.max(0, fight.my - a);
    const hp = Math.max(0, fight.hp - b);
    sfx(b > a ? "hit" : a > b ? "hurt" : "knock");
    const end = hp <= 0 ? "win" : my <= 0 ? "lose" : "";
    if (end === "win") setP({ ...p, wins: p.wins + 1, exp: p.exp + 10, joy: Math.min(100, p.joy + 15), power: p.power + 1, care: { ...p.care, fire: p.care.fire + 1 } });
    if (end === "lose") setP({ ...p, exp: p.exp + 4, joy: Math.max(0, p.joy - 8) });
    setFight({ ...fight, my, hp, end, log: tr("나 {0} vs {1} → {2}", HAND[h], HAND[fight.next], b > a ? tr("{0} 피해를 줬어요!", b) : a > b ? tr("{0} 피해를 입었어요", a) : tr("서로 {0}·{1} 피해", a, b)), next: Math.floor(Math.random() * 3) as Hand });
  };
  const graduate = () => {
    setP(newPet(Date.now(), p.gen + 1));
    prev.current = 0;
    setMsg(tr("{0}대째 친구가 모험을 떠나며 새 알을 남겼어요. 새 알은 처음부터 조금 더 튼튼해요!", p.gen));
    sfx("level");
  };
  const gauge = (label: string, v: number, col: string) => (
    <div style={{ display: "grid", gridTemplateColumns: "72px 1fr 34px", gap: 8, alignItems: "center", fontSize: 14 }}>
      <span>{label}</span>
      <span style={{ height: 10, borderRadius: 6, background: "var(--panel2)", overflow: "hidden" }}>
        <span style={{ display: "block", height: "100%", width: `${v}%`, background: v < 20 ? "#ef5350" : col }} />
      </span>
      <b style={{ textAlign: "right" }}>{Math.round(v)}</b>
    </div>
  );
  const need = p.stage < 4 ? NEED[p.stage] : GRADUATE;
  const mood = p.sick ? "🤒" : p.sleeping ? "💤" : p.hunger < 25 ? "🍚?" : p.clean < 25 ? "🫧?" : p.joy < 25 ? "😢" : p.joy > 75 ? "💖" : "";
  const all: Line[] = ["fire", "leaf", "bolt"];

  if (fight)
    return (
      <div className="stack">
        <div className="panel stack" style={{ textAlign: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {([[`${f.e} ${p.name || tr(f.n)}`, fight.my, fight.myMax, p.power], [fight.name, fight.hp, fight.max, fight.power]] as const).map(([n, v, m, pow], i) => (
              <div key={i} className="stack" style={{ gap: 6 }}>
                <div style={{ fontSize: 56, transform: i ? undefined : "scaleX(-1)" }}>{n.split(" ")[0]}</div>
                <b>{n.split(" ").slice(1).join(" ")}</b>
                <span style={{ height: 12, borderRadius: 6, background: "var(--panel2)", overflow: "hidden" }}>
                  <span style={{ display: "block", height: "100%", width: `${(v / m) * 100}%`, background: "#66bb6a", transition: "width .2s" }} />
                </span>
                <span className="muted small">{tr("체력 {0} · 힘 {1}", v, pow)}</span>
              </div>
            ))}
          </div>
          <p role="status" style={{ margin: 0 }}>{fight.log}</p>
          {!fight.end && (
            <div className="row" style={{ justifyContent: "center" }}>
              {([0, 1, 2] as Hand[]).map((h) => (
                <button key={h} type="button" className="btn primary" onClick={() => turn(h)}>{HAND[h]}</button>
              ))}
            </div>
          )}
        </div>
        {fight.end && (
          <Result title={fight.end === "win" ? tr("🎉 대결 승리!") : tr("😢 졌지만 잘 싸웠어요")} onRetry={() => setFight(null)} retryLabel={tr("돌아가기")} share={fight.end === "win" ? { text: tr("{0}: {1} {2}(이)가 {3}에게 이겼어요!", name, f.e, p.name || tr(f.n), fight.name), path: `/${slug}` } : undefined}>
            <p style={{ margin: 0 }}>{fight.end === "win" ? tr("성장 +10, 힘 +1") : tr("성장 +4 — 훈련하고 다시 도전해 보세요")}</p>
          </Result>
        )}
      </div>
    );
  return (
    <div className="stack">
      <div style={{ borderRadius: 24, padding: 14, background: "linear-gradient(135deg,#ffb74d,#f06292)", maxWidth: 440, width: "100%", margin: "0 auto", boxSizing: "border-box" }}>
        <div style={{ position: "relative", height: 210, borderRadius: 14, background: p.sleeping ? "#37474f" : "linear-gradient(#dcedc8,#aed581)", color: "#1b2a12", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", boxShadow: "inset 0 0 0 4px rgba(0,0,0,.15)" }}>
          <span style={{ position: "absolute", left: 12, top: 10, fontWeight: 800, fontSize: 13, color: p.sleeping ? "#fff" : undefined }}>{tr("{0}대 · {1}", p.gen, p.name ? `${p.name} (${tr(f.n)})` : tr(f.n))}</span>
          <span style={{ position: "absolute", right: 12, top: 10, fontWeight: 800, fontSize: 13, color: p.sleeping ? "#fff" : undefined }}>{tr("⚔️ {0} · 🏅 {1}승", p.power, p.wins)}</span>
          <span key={bounce} className="pet-hop" style={{ fontSize: 60 + p.stage * 10, filter: p.sleeping ? "brightness(.7)" : undefined }}>{f.e}</span>
          {mood && <span style={{ position: "absolute", left: "62%", top: "24%", fontSize: 26 }}>{mood}</span>}
          {p.clean < 30 && p.stage > 0 && <span style={{ position: "absolute", left: "18%", bottom: 16, fontSize: 28 }}>💩</span>}
          {evo && <span style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,.88)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 22, textAlign: "center", padding: 12 }}>✨ {evo}</span>}
        </div>
      </div>
      <p role="status" style={{ margin: 0, textAlign: "center", fontWeight: 700 }}>{msg}</p>
      {p.stage === 0 ? (
        <button type="button" className="btn primary" onClick={() => act("warm")}>{tr("🔥 알 품어 주기")}</button>
      ) : training ? (
        <div className="panel stack" style={{ textAlign: "center" }}>
          <span>{tr("막대가 가운데 초록 칸에 올 때 누르세요!")}</span>
          <span style={{ position: "relative", height: 26, borderRadius: 13, background: "linear-gradient(90deg,#ef5350,#ffca28 35%,#66bb6a 47%,#66bb6a 53%,#ffca28 65%,#ef5350)" }}>
            <span style={{ position: "absolute", top: -4, bottom: -4, width: 6, borderRadius: 3, background: "#fff", boxShadow: "0 0 4px #000", left: `calc(${bar! * 100}% - 3px)` }} />
          </span>
          <button type="button" className="btn primary" onClick={hit} autoFocus>{tr("💥 지금!")}</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {([[tr("🍚 밥"), () => act("feed")], [tr("🍪 간식"), () => act("snack")], [tr("⚽ 놀기"), () => act("play")], [tr("🫧 씻기"), () => act("wash")], [p.sleeping ? tr("☀️ 깨우기") : tr("🌙 재우기"), () => act("sleep")], [tr("💊 약"), () => act("heal")], [tr("🏋️ 훈련"), () => guard(() => setBar(0))], [tr("⚔️ 대결"), () => guard(startFight)]] as [string, () => void][]).map(([t, go]) => (
            <button key={t} type="button" className="btn" onClick={go} style={{ padding: "12px 4px", fontSize: 14 }}>{t}</button>
          ))}
        </div>
      )}
      <div className="panel stack" style={{ gap: 8 }}>
        {gauge(tr("🍚 포만감"), p.hunger, "#ffa726")}
        {gauge(tr("😊 행복"), p.joy, "#ec407a")}
        {gauge(tr("🫧 청결"), p.clean, "#29b6f6")}
        {gauge(tr("⚡ 기운"), p.energy, "#ffee58")}
        {gauge(tr("🌱 성장"), Math.min(100, (p.exp / need) * 100), "#66bb6a")}
        {p.stage >= 4 && p.exp >= GRADUATE && <button type="button" className="btn primary" onClick={graduate}>{tr("🎒 모험 보내고 새 알 받기")}</button>}
      </div>
      {p.stage > 0 && (
        <label className="row" style={{ gap: 8 }}>
          <span className="muted small">{tr("이름")}</span>
          <input className="field" style={{ flex: "0 1 180px", fontSize: 15, padding: "8px 12px" }} maxLength={8} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder={tr("이름 지어 주기")} aria-label={tr("몬스터 이름")} />
        </label>
      )}
      <details className="panel small">
        <summary>{tr("도감 {0}/10 — 돌보는 방법에 따라 다르게 자라요", dex.length)}</summary>
        <div className="row" style={{ marginTop: 8 }}>
          {[{ n: "아기 몽글이", e: "🐣" }, ...all.flatMap((l) => FORMS[l])].map((x) => (
            <span key={x.n} className="stat" style={{ opacity: dex.includes(x.n) ? 1 : 0.45 }}>{dex.includes(x.n) ? `${x.e} ${tr(x.n)}` : "❔ ???"}</span>
          ))}
        </div>
      </details>
      <p className="muted small" style={{ margin: 0 }}>{tr("자동으로 저장돼요. 창을 닫아도 아주 천천히만 배고파지고, 떠나거나 죽지 않아요.")}</p>
    </div>
  );
}
