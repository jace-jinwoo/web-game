import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container center stack" style={{ paddingTop: 80 }}>
      <h1>페이지를 찾을 수 없어요 🔍</h1>
      <p className="muted">주소가 바뀌었거나 없는 게임이에요.</p>
      <div>
        <Link href="/" className="btn primary">
          메뉴로 가기
        </Link>
      </div>
    </main>
  );
}
