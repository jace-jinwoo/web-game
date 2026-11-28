"use client";

import Link from "next/link";

/** 예상하지 못한 오류가 나도 빈 화면 대신 돌아갈 길을 보여줘요. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="container center stack" style={{ paddingTop: 80 }}>
      <h1>앗, 문제가 생겼어요 😵</h1>
      <p className="muted">잠시 후 다시 시도하거나 메뉴로 돌아가 주세요.</p>
      <div className="row" style={{ justifyContent: "center" }}>
        <button className="btn primary" onClick={reset}>
          다시 시도
        </button>
        <Link href="/" className="btn">
          메뉴로
        </Link>
      </div>
    </main>
  );
}
