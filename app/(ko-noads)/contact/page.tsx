import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, SITE_NAME, pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata(
  "/contact",
  "문의하기",
  `${SITE_NAME} 이용 중 오류 제보, 게임 제안, 광고·제휴, 개인정보 관련 문의 방법을 안내해요.`,
);

export default function Contact() {
  return (
    <main className="container">
      <article className="guide">
        <h1>문의하기</h1>
        <p>
          {SITE_NAME}를 이용하면서 불편한 점이나 궁금한 점이 있으면 아래 방법으로 알려 주세요. 보내 주신 의견은 게임을
          고치고 새 게임을 만드는 데 소중히 쓰여요.
        </p>
        <h2>연락 방법</h2>
        <ul>
          <li>
            이메일: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> (오류 제보, 게임 제안, 광고·제휴, 개인정보, 저작권 문의)
          </li>
          <li>
            전화: <a href={`tel:${COMPANY.phone}`}>{COMPANY.phone}</a> (평일 10:00~18:00)
          </li>
        </ul>
        <h2>운영 회사</h2>
        <ul>
          <li>회사: {COMPANY.name}</li>
          <li>대표자: {COMPANY.ceo}</li>
          <li>사업자등록번호: {COMPANY.bizNo}</li>
        </ul>
        <h2>오류를 제보할 때 알려 주시면 좋은 정보</h2>
        <ul>
          <li>어떤 게임에서 문제가 생겼는지 (예: 스도쿠 어려움 단계)</li>
          <li>사용한 기기와 브라우저 (예: 아이폰 사파리, 윈도우 크롬)</li>
          <li>어떤 순서로 했을 때 문제가 생기는지, 화면에 나온 메시지</li>
        </ul>
        <h2>답변 안내</h2>
        <p>보통 영업일 기준 3일 안에 확인해 답변드려요. 게임 제안은 검토 후 업데이트에 반영될 수 있어요.</p>
        <p>
          개인정보 처리에 관한 내용은 <Link href="/privacy">개인정보처리방침</Link>, 이용 조건은{" "}
          <Link href="/terms">이용약관</Link>을 참고해 주세요.
        </p>
      </article>
    </main>
  );
}
