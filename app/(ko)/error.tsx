"use client";

import Link from "next/link";
import { useEffect } from "react";
import { isChunkError, reloadOnce } from "../../lib/chunkReload";

/** 예상하지 못한 오류가 나도 빈 화면 대신 돌아갈 길을 보여줘요. */
export default function ErrorPage({ error }: { error: Error & { digest?: string }; reset: () => void }) {
  // 새 배포 직후 옛 코드 조각을 못 찾는 오류면 자동으로 새로 고쳐요
  useEffect(() => {
    if (isChunkError(error)) reloadOnce();
  }, [error]);
  return (
    <main className="container center stack" style={{ paddingTop: 80 }}>
      <h1>앗, 문제가 생겼어요 😵</h1>
      <p className="muted">잠시 후 다시 시도하거나 메뉴로 돌아가 주세요.</p>
      <div className="row" style={{ justifyContent: "center" }}>
        <button className="btn primary" onClick={() => window.location.reload()}>
          다시 시도
        </button>
        <Link href="/" className="btn">
          메뉴로
        </Link>
      </div>
    </main>
  );
}
