"use client";

import { tr } from "../../lib/tr";
import { useEffect, useRef, useState } from "react";
import { Ready, SnackResult, press, useRecord, useTimed } from "./common";
import { sfx } from "../play/sound";
import { gameKeyOk } from "../../lib/utils";

export default function TapSpeed({ slug, name }: { slug: string; name: string }) {
  const t = useTimed(10);
  const [n, setN] = useState(0);
  const c = useRef(0);
  const { best, save, isNew } = useRecord(slug);
  useEffect(() => {
    if (t.phase === "over") save(c.current);
  }, [t.phase, save]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.key === " " || e.key === "z" || e.key === "x") && t.phase === "play" && !e.repeat && gameKeyOk(e)) {
        e.preventDefault();
        c.current++;
        sfx("tick");
        setN(c.current);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [t.phase]);
  const start = () => {
    c.current = 0;
    setN(0);
    t.start();
  };
  if (t.phase === "ready") return <Ready title={tr("10초 연타")} desc={tr("10초 동안 버튼을 최대한 많이 누르세요. PC는 스페이스·Z·X 키도 돼요.")} onStart={start} best={best} unit={tr("번")} />;
  return (
    <div className="stack">
      <div className="stats">
        <span className="stat">⏱️ <b>{t.left.toFixed(1)}</b></span>
        <span className="stat">{tr("초당")}{" "}<b>{(n / Math.max(0.1, 10 - t.left)).toFixed(1)}</b>{tr("번")}</span>
      </div>
      <button type="button" {...press(() => { if (t.phase === "play") { c.current++; setN(c.current); sfx("tick"); } })} style={{ width: "min(80vw, 300px)", aspectRatio: "1", borderRadius: "50%", margin: "0 auto", border: "none", background: "radial-gradient(circle at 35% 30%, #ff8a80, #d50000)", color: "#fff", fontSize: 56, fontWeight: 900, touchAction: "manipulation", userSelect: "none", transform: n % 2 ? "scale(.97)" : undefined }}>
        {n}
      </button>
      {t.phase === "over" && <SnackResult name={name} slug={slug} score={n} unit={tr("번")} best={best} isNew={isNew} onRetry={start} title={n >= 80 ? tr("⚡ 번개 손가락!") : undefined} />}
    </div>
  );
}
