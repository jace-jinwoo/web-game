import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY, POLICY_DATE, SITE_NAME, pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata(
  "/privacy",
  "개인정보처리방침",
  `${SITE_NAME}의 개인정보 처리, 브라우저 저장소, 구글 애드센스 광고와 쿠키 이용, 맞춤 광고 거부 방법을 안내해요.`,
);

export default function Privacy() {
  return (
    <main className="container">
      <article className="guide">
        <h1>개인정보처리방침</h1>
        <p>
          {COMPANY.name}(이하 &quot;회사&quot;)가 운영하는 {SITE_NAME}(이하 &quot;사이트&quot;)는 이용자의 개인정보를 소중히 여기며, 「개인정보 보호법」 등 관련 법령을 지켜요.
          이 방침은 사이트가 어떤 정보를 어떻게 다루는지 알려 드려요.
        </p>
        <h2>1. 수집하는 개인정보</h2>
        <p>
          사이트는 회원가입이 없고, 이름·이메일·전화번호 같은 개인정보를 직접 입력받거나 수집하지 않아요. 다만 사이트를
          운영하는 호스팅 서비스(Cloudflare)는 보안과 안정적인 운영을 위해 접속 IP 주소, 브라우저 종류, 접속 시간 같은 접속 기록을
          자동으로 남길 수 있어요.
        </p>
        <p>
          이용자가 문의나 오류 제보를 이메일로 보내면, 답변을 위해 보낸 사람의 이메일 주소와 문의 내용을 받게 돼요. 이 정보는
          답변과 오류 수정에만 쓰고, 처리를 마친 뒤 1년 안에 지워요. 법령에 따라 보관해야 하는 경우에는 그 기간 동안만 보관해요.
        </p>
        <h2>2. 브라우저 저장소(localStorage)</h2>
        <p>
          최고 기록, 연속 기록, 오늘의 퍼즐 결과, 풀던 판, 키우던 캐릭터, 소리 켜기·끄기 설정 같은 게임 정보는 이용자 기기의 브라우저 저장소에만 저장되고 서버로
          전송되지 않아요. <Link href="/my">내 기록</Link>에서 만드는 백업 코드도 이용자 기기에서만 만들어져요. 브라우저
          설정에서 사이트 데이터를 삭제하면 언제든 지울 수 있어요.
        </p>
        <h2>2-1. 방문 통계 (Cloudflare Web Analytics)</h2>
        <ul>
          <li>서비스 개선을 위해 Cloudflare Web Analytics로 방문 통계를 집계해요.</li>
          <li>쿠키나 브라우저 저장소를 쓰지 않고, 이용자를 식별하거나 다른 사이트에서 추적하지 않아요.</li>
          <li>
            방문한 페이지 주소, 유입 경로(리퍼러), 브라우저·기기 종류, 국가, 페이지 로딩 속도 같은 정보를 개인을 알아볼 수 없는
            집계 형태로만 봐요. 자세한 내용은{" "}
            <a href="https://www.cloudflare.com/web-analytics/">Cloudflare Web Analytics 안내</a>와{" "}
            <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare 개인정보처리방침</a>을 참고해 주세요.
          </li>
        </ul>
        <h2>3. 광고와 쿠키</h2>
        <ul>
          <li>사이트는 구글 애드센스를 통해 광고를 표시할 수 있어요.</li>
          <li>
            구글을 포함한 제3자 광고 업체는 쿠키를 사용해 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를
            게재할 수 있어요.
          </li>
          <li>
            구글은 광고 쿠키를 사용해 이용자의 이 사이트 및 인터넷의 다른 사이트 방문 기록에 기반한 광고를 이용자에게 제공할 수
            있어요.
          </li>
          <li>
            이용자는 <a href="https://adssettings.google.com">구글 광고 설정</a>에서 맞춤 광고를 끌 수 있고,{" "}
            <a href="https://www.aboutads.info/choices/">www.aboutads.info</a>에서 제3자 업체의 맞춤 광고 쿠키를 거부할 수
            있어요.
          </li>
          <li>
            구글이 광고에서 정보를 사용하는 방식은{" "}
            <a href="https://policies.google.com/technologies/partner-sites">구글 파트너 사이트 정책</a>에서 확인할 수 있어요.
          </li>
          <li>브라우저 설정에서 쿠키를 거부하거나 삭제할 수 있어요. 쿠키를 거부해도 게임은 그대로 이용할 수 있어요.</li>
        </ul>
        <h2>4. 개인정보의 제3자 제공</h2>
        <p>사이트는 이용자의 개인정보를 직접 보관하지 않으므로, 제3자에게 제공하거나 판매하지 않아요.</p>
        <h2>5. 아동의 개인정보</h2>
        <p>사이트는 만 14세 미만 아동을 포함한 누구의 개인정보도 직접 수집하지 않아요.</p>
        <h2>6. 개인정보 보호책임자 및 문의</h2>
        <ul>
          <li>개인정보 보호책임자: {COMPANY.name} (대표자 {COMPANY.ceo})</li>
          <li>
            이메일: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          </li>
          <li>
            연락처: <a href={`tel:${COMPANY.phone}`}>{COMPANY.phone}</a>
          </li>
        </ul>
        <p>
          개인정보 침해에 대한 신고나 상담은 개인정보분쟁조정위원회(1833-6972), 개인정보침해신고센터(국번 없이 118)에도 할 수
          있어요.
        </p>
        <h2>7. 방침 변경</h2>
        <p>
          이 방침을 바꿀 때는 이 페이지에 바뀐 내용과 시행일을 알려요. 이용 조건은 <Link href="/terms">이용약관</Link>을
          참고해 주세요.
        </p>
        <p className="muted small">
          회사: {COMPANY.name} | 대표자: {COMPANY.ceo} | 사업자등록번호: {COMPANY.bizNo} | 시행일: {POLICY_DATE}
        </p>
      </article>
    </main>
  );
}
