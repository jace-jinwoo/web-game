import type { Metadata } from "next";
import { SITE_NAME } from "../../lib/seo";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: `${SITE_NAME}의 개인정보 처리, 쿠키와 광고(구글 애드센스) 이용에 관한 안내예요.`,
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <main className="container">
      <article className="guide">
        <h1>개인정보처리방침</h1>
        <p>{SITE_NAME}(이하 "사이트")는 이용자의 개인정보를 소중히 다루며, 아래와 같이 안내해요.</p>
        <h2>수집하는 정보</h2>
        <p>사이트는 회원가입이 없으며, 이름·연락처 등 개인정보를 직접 수집하지 않아요.</p>
        <h2>브라우저 저장소</h2>
        <p>
          최고 기록, 전적 등은 이용자 기기의 브라우저 저장소(localStorage)에만 저장되고 서버로 전송되지 않아요. 브라우저
          설정에서 언제든 삭제할 수 있어요.
        </p>
        <h2>광고와 쿠키</h2>
        <p>
          사이트는 구글 애드센스를 통해 광고를 표시할 수 있어요. 구글을 포함한 제3자 광고 업체는 쿠키를 사용해 이용자의
          이전 방문 기록을 바탕으로 광고를 제공할 수 있어요. 이용자는{" "}
          <a href="https://adssettings.google.com">구글 광고 설정</a>에서 맞춤 광고를 끄거나{" "}
          <a href="https://www.aboutads.info">aboutads.info</a>에서 제3자 맞춤 광고를 거부할 수 있어요.
        </p>
        <h2>문의</h2>
        <p>
          방침에 관한 문의는 <a href="https://github.com/jace-jinwoo/web-game/issues">GitHub 이슈</a>로 남겨 주세요.
        </p>
      </article>
    </main>
  );
}
