import type { Metadata } from "next";
import MyRecords from "../../../components/MyRecords";
import { GAME_LIST } from "../../../lib/slugs";
import { QUIZ_TOPICS } from "../../../src/quiz/slugs";
import { SITE_NAME } from "../../../lib/seo";

export const metadata: Metadata = {
  title: "내 기록",
  description: `${SITE_NAME}에서 이 기기에 저장된 연속 기록, 오늘의 퍼즐, 최고 기록을 보고 백업·복원해요.`,
  alternates: { canonical: "/my" },
  robots: { index: false, follow: true },
};

const NAMES = {
  games: Object.fromEntries(GAME_LIST.map(([s, t, e]) => [s, `${e} ${t}`])),
  topics: Object.fromEntries(Object.values(QUIZ_TOPICS).flat()),
};

export default function MyPage() {
  return (
    <main className="container">
      <h1>📊 내 기록</h1>
      <MyRecords names={NAMES} />
    </main>
  );
}
