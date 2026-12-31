"use client";

import { tr } from "../../lib/tr";
import type { ReactNode } from "react";

export const LEVELS = [
  { key: "easy", label: tr("쉬움") },
  { key: "normal", label: tr("보통") },
  { key: "hard", label: tr("어려움") },
] as const;
export type LevelKey = (typeof LEVELS)[number]["key"];

export function LevelTabs({ value, onChange, labels = LEVELS }: { value: string; onChange: (k: LevelKey) => void; labels?: readonly { key: LevelKey; label: string }[] }) {
  return (
    <div className="tabs" role="group" aria-label={tr("난이도")}>
      {labels.map((l) => (
        <button key={l.key} type="button" className={`tab ${value === l.key ? "on" : ""}`} aria-pressed={value === l.key} onClick={() => onChange(l.key)}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function Stats({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="stats">
      {items.map(([k, v]) => (
        <span className="stat" key={k}>
          {k} <b>{v}</b>
        </span>
      ))}
    </div>
  );
}

/** 승/무/패 기록 (기기에 저장) */
export function loadWLD(slug: string): [number, number, number] {
  try {
    const v = JSON.parse(localStorage.getItem(`minigames:${slug}:wld`) || "[0,0,0]");
    if (Array.isArray(v) && v.length === 3) return v as [number, number, number];
  } catch {
    /* 무시 */
  }
  return [0, 0, 0];
}
export function saveWLD(slug: string, idx: 0 | 1 | 2): [number, number, number] {
  const v = loadWLD(slug);
  v[idx]++;
  try {
    localStorage.setItem(`minigames:${slug}:wld`, JSON.stringify(v));
  } catch {
    /* 무시 */
  }
  return v;
}

export const shuffle = <T,>(a: T[]) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
