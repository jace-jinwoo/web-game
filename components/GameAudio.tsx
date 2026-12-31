"use client";

import type { Lang } from "../lib/i18n/lang";
import { uiTr } from "../lib/i18n/ui";
import { useEffect, useSyncExternalStore } from "react";
import { moodOf } from "../src/play/moods";
import { bgm, getSoundPrefs, onSoundPrefs, setSoundPrefs, sfx, sfxWithin, suspendAudio, unlockAudio } from "../src/play/sound";

const SERVER = { bgm: true, sfx: true };

/** 게임 화면의 소리 담당: 처음 누를 때 배경음악을 켜고, 버튼 기본음을 내고, 소리 켜기·끄기 버튼을 보여 줘요 */
export default function GameAudio({ slug, group, lang = "ko" }: { slug: string; group?: string; lang?: Lang }) {
  const tr = uiTr(lang);
  const prefs = useSyncExternalStore(onSoundPrefs, getSoundPrefs, () => SERVER);
  const mood = moodOf(slug, group);

  useEffect(() => {
    const area = document.querySelector<HTMLElement>(".shell-body");
    if (!area) return;
    let started = false;
    const wake = () => {
      if (!unlockAudio() || started) return;
      started = true;
      if (mood) bgm.start(slug, mood);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (!(t instanceof Node) || t === document.body || area.contains(t)) wake();
    };
    // 버튼마다 따로 정한 효과음이 없으면 기본 '톡' 소리를 내요
    const onClick = (e: MouseEvent) => {
      const b = (e.target as Element | null)?.closest?.("button");
      if (b && !b.disabled) window.setTimeout(() => !sfxWithin(90) && sfx("tap"), 0);
    };
    // 결과 화면이 나타나면 제목을 보고 어울리는 소리를 내요 (모든 게임 공통)
    const seen = new WeakSet<Element>();
    const ob = new MutationObserver(() => {
      const r = area.querySelector(".result:not([data-quiet])");
      if (!r || seen.has(r)) return;
      seen.add(r);
      const h = r.querySelector("h2")?.textContent ?? "";
      sfx(/⭕/u.test(h) ? "ok" : /❌/u.test(h) ? "bad" : /🎉|🎊|🏆|🧀|🎯|승리/u.test(h) ? "win" : /😢|😭|😵|💥|🤖|패배/u.test(h) ? "lose" : "end");
    });
    ob.observe(area, { childList: true, subtree: true });
    const onVis = () => suspendAudio(document.hidden);
    area.addEventListener("pointerdown", wake, true);
    area.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey, true);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      area.removeEventListener("pointerdown", wake, true);
      area.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("visibilitychange", onVis);
      ob.disconnect();
      bgm.stop();
    };
  }, [slug, mood]);

  return (
    <div className="sound-btns" role="group" aria-label={tr("소리 설정")}>
      {mood && (
        <button type="button" className={prefs.bgm ? "on" : ""} aria-pressed={prefs.bgm} onClick={() => setSoundPrefs({ bgm: !prefs.bgm })}>
          {tr("🎵 배경음악 {0}", prefs.bgm ? tr("켬") : tr("끔"))}
        </button>
      )}
      <button
        type="button"
        className={prefs.sfx ? "on" : ""}
        aria-pressed={prefs.sfx}
        onClick={() => {
          unlockAudio();
          setSoundPrefs({ sfx: !prefs.sfx });
          sfx("tap");
        }}
      >
        {tr("{0} 효과음 {1}", prefs.sfx ? "🔊" : "🔇", prefs.sfx ? tr("켬") : tr("끔"))}
      </button>
    </div>
  );
}
