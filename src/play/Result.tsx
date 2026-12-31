"use client";

import { tr } from "../../lib/tr";
import type { ReactNode } from "react";
import ShareButton from "../../components/ShareButton";

/** 모든 새 게임이 함께 쓰는 결과 화면 */
export default function Result({
  title,
  children,
  onRetry,
  retryLabel = tr("다시 하기"),
  share,
  extra,
  quiet = false,
}: {
  title: string;
  children?: ReactNode;
  onRetry: () => void;
  retryLabel?: string;
  share?: { text: string; path: string };
  extra?: ReactNode;
  /** 결과 소리를 이미 낸 화면이면 true */
  quiet?: boolean;
}) {
  return (
    <div className="result stack" role="status" data-quiet={quiet || undefined}>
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
