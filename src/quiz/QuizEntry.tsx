"use client";

import { gameLang, tr } from "../../lib/tr";
import { useCallback, useState } from "react";
import QuizGame from "./QuizGame";
import { topicsFor } from "./slugs";

/** 퀴즈 데이터는 문제를 풀 때만 따로 내려받아요(코드 분할). 주제가 여러 개인 퀴즈는 위에서 골라요. */
export default function QuizEntry({ slug, name }: { slug: string; name: string }) {
  const lang = gameLang();
  const topics = topicsFor(slug, lang);
  const [topic, setTopic] = useState(topics?.[0][0] ?? slug);
  const load = useCallback(() => (lang === "ko" ? import("./build").then((m) => m.buildSet(topic)) : import("./buildIntl").then((m) => m.buildIntlSet(topic, lang))), [topic, lang]);
  const label = topics?.find((t) => t[0] === topic)?.[1];
  const main = topic === (topics?.[0][0] ?? slug);
  return (
    <div className="stack">
      {topics && (
        <div className="tabs" role="group" aria-label={tr("주제 고르기")} style={{ marginBottom: 0 }}>
          {topics.map(([id, t]) => (
            <button key={id} type="button" className={`tab ${topic === id ? "on" : ""}`} aria-pressed={topic === id} onClick={() => setTopic(id)}>
              {tr(t)}
            </button>
          ))}
        </div>
      )}
      {/* 기록은 예전 주소를 쓰던 때와 같은 이름(주제 이름)으로 이어져요 */}
      <QuizGame key={topic} slug={slug} recordKey={topic} seenKey={lang === "ko" ? topic : `${topic}-${lang}`} name={main || !label ? name : `${name} (${tr(label)})`} load={load} />
    </div>
  );
}
