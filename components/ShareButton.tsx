"use client";

import { useState } from "react";
import { gameLang, tr } from "../lib/tr";
import { href } from "../lib/i18n/lang";

const SITE = "https://minigame.jshowcase.com";

/**
 * 결과 공유 버튼. 휴대폰에서는 공유 창(카카오톡·메시지 등)을, PC에서는 클립보드 복사를 써요.
 * 공유 문구에는 게임 주소가 붙어서 친구가 바로 같은 게임을 열 수 있어요.
 */
export default function ShareButton({ text, path }: { text: string; path: string }) {
  const [msg, setMsg] = useState("");
  const url = `${SITE}${href(gameLang(), path)}`;
  const share = async () => {
    const full = `${text}\n${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: tr("미니게임 놀이터"), text, url });
        return;
      }
      await navigator.clipboard.writeText(full);
      setMsg(tr("결과를 복사했어요. 친구에게 붙여 넣어 보세요!"));
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return; // 사용자가 공유 창을 닫음
      setMsg(tr("복사할 수 없는 환경이에요. 주소창의 링크를 공유해 주세요."));
    }
    window.setTimeout(() => setMsg(""), 3000);
  };
  return (
    <>
      <button className="btn" type="button" onClick={share}>
        {tr("📤 결과 공유")}
      </button>
      {msg && (
        <span className="muted" role="status" style={{ fontSize: 13, width: "100%", textAlign: "center" }}>
          {msg}
        </span>
      )}
    </>
  );
}
