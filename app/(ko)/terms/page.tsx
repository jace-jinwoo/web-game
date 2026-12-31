import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, POLICY_DATE, SITE_NAME, SITE_URL, pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata(
  "/terms",
  "이용약관",
  `${SITE_NAME}(${SITE_URL.replace("https://", "")}) 서비스 이용 조건, 저작권, 광고, 면책에 관한 약관이에요.`,
);

export default function Terms() {
  return (
    <main className="container">
      <article className="guide">
        <h1>이용약관</h1>
        <p>
          이 약관은 {COMPANY.name}(이하 &quot;회사&quot;)가 운영하는 {SITE_NAME}(이하 &quot;사이트&quot;, {SITE_URL})가 제공하는 무료 온라인 미니게임 서비스의 이용 조건을
          정해요. 사이트를 이용하면 이 약관에 동의한 것으로 봐요.
        </p>
        <h2>1. 서비스 내용</h2>
        <p>
          사이트는 회원가입 없이 웹 브라우저에서 바로 즐길 수 있는 퍼즐·낱말·아케이드·보드·두뇌 게임을 무료로 제공해요.
          게임 기록은 이용자 기기의 브라우저에만 저장돼요.
        </p>
        <h2>2. 이용자의 의무</h2>
        <ul>
          <li>사이트를 정상적인 방법으로 이용하고, 자동화 도구로 과도한 요청을 보내 서비스를 방해하지 않아야 해요.</li>
          <li>사이트의 콘텐츠를 무단으로 복제·배포하거나 상업적으로 이용하지 않아야 해요.</li>
          <li>광고를 반복해서 누르는 등 부정한 방법으로 광고에 영향을 주는 행위를 하지 않아야 해요.</li>
        </ul>
        <h2>3. 저작권</h2>
        <p>
          사이트의 게임, 문제, 설명 글, 디자인에 대한 권리는 회사({COMPANY.name})에 있어요. 개인적인 학습·감상 목적의 이용과 출처를
          밝힌 링크 공유는 자유롭게 할 수 있어요.
        </p>
        <h2>4. 광고</h2>
        <p>
          사이트는 운영 비용을 위해 구글 애드센스 등 제3자 광고를 표시할 수 있어요. 광고 내용과 광고주가 제공하는 상품·서비스에
          대한 책임은 해당 광고주에게 있어요. 광고와 쿠키에 관한 자세한 내용은 <Link href="/privacy">개인정보처리방침</Link>을
          참고해 주세요.
        </p>
        <h2>5. 서비스 변경과 중단</h2>
        <p>
          회사는 더 나은 서비스를 위해 게임과 콘텐츠를 추가·변경·종료할 수 있어요. 점검이나 장애로 서비스가 잠시 멈출 수
          있으며, 브라우저 저장소를 지우면 기기에 저장된 기록도 함께 지워져요.
        </p>
        <h2>6. 면책</h2>
        <p>
          사이트는 무료로 제공되며, 게임 결과나 기록 손실, 이용 중 생긴 간접적인 손해에 대해 법령이 허용하는 범위에서 책임을
          지지 않아요. 반응속도 테스트 등의 측정값은 기기 환경에 따라 달라지는 참고용 결과예요.
        </p>
        <h2>7. 약관 변경</h2>
        <p>약관을 바꿀 때는 이 페이지에 바뀐 내용과 시행일을 알려요.</p>
        <h2>8. 문의</h2>
        <p>
          약관에 관한 문의는 <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> 또는 <Link href="/contact">문의하기</Link> 페이지의
          방법으로 보내 주세요.
        </p>
        <p className="muted small">
          회사: {COMPANY.name} | 대표자: {COMPANY.ceo} | 사업자등록번호: {COMPANY.bizNo} | 연락처: {COMPANY.phone} | 이메일: {COMPANY.email} | 시행일: {POLICY_DATE}
        </p>
      </article>
    </main>
  );
}
