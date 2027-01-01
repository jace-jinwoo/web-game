import type { Metadata } from "next";
import Link from "next/link";
import { GAMES } from "../../../lib/games";
import { GROUPS, GUIDES } from "../../../lib/seoContent";
import { AUTHOR, COMPANY, CONTENT_UPDATED, SITE_NAME, pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata(
  "/about",
  "사이트 소개",
  `${SITE_NAME}는 설치·가입 없이 브라우저에서 바로 즐기는 무료 온라인 미니게임 모음이에요. 만든 이유, 운영 방침, 게임 구성을 소개합니다.`,
);

export default function About() {
  return (
    <main className="container">
      <article className="guide">
        <h1>{SITE_NAME} 소개</h1>
        <p>
          {SITE_NAME}는 쉬는 시간에 부담 없이 한 판 할 수 있는 무료 온라인 미니게임을 모아 둔 사이트예요. 알까기·몬스터 키우기 같은
          추억의 게임, 오락실 게임, 보드게임, 퍼즐, 두뇌 서바이벌 게임, 스낵 게임, 상식·세계 수도·초성 퀴즈까지 게임 {GAMES.length}종을 PC와
          스마트폰 브라우저에서 바로 즐길 수 있어요.
        </p>
        <h2>만든 이유</h2>
        <p>
          짧은 쉬는 시간에 게임 하나 하려고 앱을 설치하고 가입하는 일은 번거로워요. {SITE_NAME}는 주소 하나만 열면 바로
          시작하고, 한 화면에 게임 하나만 집중할 수 있도록 만들었어요. 광고나 팝업이 게임을 가리지 않도록 화면 구성에도 신경 써요.
        </p>
        <h2>게임은 이렇게 만들어요</h2>
        <ul>
          <li>체커·사목·만칼라·장기·세균전·포격전의 컴퓨터 상대는 실제로 수를 계산하는 인공지능이라, 난이도에 따라 실력이 달라져요.</li>
          <li>지뢰찾기·네모로직·10 만들기·15 퍼즐은 찍지 않고도 풀 수 있는 판만 골라서 내보내요.</li>
          <li>스도쿠·낱말 크로스·틀린그림찾기는 열 때마다 컴퓨터가 새 판을 만들어, 같은 문제를 외워서 풀 수 없어요.</li>
          <li>스도쿠는 정답이 하나뿐인지, 색 채우기는 제한 횟수 안에 풀 수 있는지 자동으로 검사한 판만 보여 줘요.</li>
          <li>초성퀴즈·행맨·딱 한마디·스무고개의 낱말과 문제는 직접 모으고 다듬은 데이터예요.</li>
          <li>배경음악과 효과음은 음원 파일 없이 브라우저가 바로 연주하는 자작곡이에요. 게임 화면 아래에서 따로 끄고 켤 수 있어요.</li>
          <li>모든 게임에는 규칙, 조작법, 공략 팁, 자주 묻는 질문을 정리한 설명 글이 함께 있어요.</li>
        </ul>
        <h2>운영 방침</h2>
        <ul>
          <li>모든 게임은 무료이고, 회원가입이나 앱 설치가 필요 없어요.</li>
          <li>최고 기록과 전적은 사용 중인 기기의 브라우저에만 저장돼요. 서버로 보내지 않아요.</li>
          <li>사이트 운영 비용을 위해 구글 애드센스 광고가 표시될 수 있으며, 게임 판과 조작 버튼에서 떨어진 곳에만 둬요.</li>
          <li>오류 제보와 게임 제안을 받아 꾸준히 고치고 새 게임을 추가해요.</li>
        </ul>
        <h2>게임 목록</h2>
        {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((k) => (
          <div key={k}>
            <h3>{GROUPS[k].title}</h3>
            <ul className="guide-links">
              {GAMES.filter((g) => GUIDES[g.slug]?.group === k).map((g) => (
                <li key={g.slug}>
                  <Link href={`/${g.slug}`}>
                    {g.emoji} {g.title}
                  </Link>{" "}
                  – {g.tagline}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <h2>만든 사람</h2>
        <p>
          {SITE_NAME}는 {AUTHOR}가 직접 기획하고 만들어 운영해요. 오류 제보, 게임 제안, 제휴 문의는{" "}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> 또는 <Link href="/contact">문의하기</Link> 페이지를 이용해 주세요.
        </p>
        <p className="muted small">최종 업데이트: {CONTENT_UPDATED}</p>
      </article>
    </main>
  );
}
