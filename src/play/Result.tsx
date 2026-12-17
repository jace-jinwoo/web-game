"use client";

import type { ReactNode } from "react";
import ShareButton from "../../components/ShareButton";

/** 모든 새 게임이 함께 쓰는 결과 화면 */
export default function Result({
  title,
  children,
  onRetry,
  retryLabel = "다시 하기",
  share,
  extra,
}: {
  title: string;
  children?: ReactNode;
  onRetry: () => void;
  retryLabel?: string;
  share?: { text: string; path: string };
  extra?: ReactNode;
}) {
  return (
    <div className="result stack" role="status">
      <h2>{title}</h2>
      {children}
      <div className="row" style={{ justifyContent: "center" }}>
        <button className="btn primary" type="button" onClick={onRetry} autoFocus>
          {retryLabel}
        </button>
        {share && <ShareButton text={share.text} path={share.path} />}
        {extra}
      </div>
    </div>
  );
}
