import { GAMES } from "./games";
import { GROUPS, GUIDES, HOME_FAQ } from "./seoContent";
import { DETAILS } from "./gameDetails";
import { AUTHOR, COMPANY, CONTENT_UPDATED, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./seo";

/**
 * llms.txt (https://llmstxt.org) : ChatGPT·Claude·Perplexity 같은 AI 검색이 사이트를 빠르게 이해하도록
 * 핵심 정보를 마크다운으로 정리한 파일. 게임 데이터에서 자동으로 만들어요.
 */
const groupKeys = Object.keys(GROUPS) as (keyof typeof GROUPS)[];

function header() {
  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `- 주소: ${SITE_URL}`,
    "- 언어: 한국어",
    "- 가격: 모든 게임 무료, 회원가입·앱 설치 필요 없음",
    "- 기기: PC·스마트폰·태블릿 웹 브라우저",
    "- 기록 저장: 최고 기록과 전적은 이용자 기기의 브라우저에만 저장(서버 전송 없음)",
    `- 게임 수: ${GAMES.length}개`,
    `- 마지막 업데이트: ${CONTENT_UPDATED}`,
    `- 만든 사람: ${AUTHOR} · 문의 ${COMPANY.email}`,
    "",
  ];
}

export function llmsTxt(): string {
  const lines = header();
  for (const k of groupKeys) {
    if (!GAMES.some((x) => GUIDES[x.slug]?.group === k)) continue;
    lines.push(`## ${GROUPS[k].title}`, "", `${GROUPS[k].desc} — 모아보기: ${SITE_URL}/category/${k}`, "");
    for (const g of GAMES.filter((x) => GUIDES[x.slug]?.group === k)) {
      lines.push(`- [${g.title}](${SITE_URL}/${g.slug}): ${g.tagline}. ${g.variety}.`);
    }
    lines.push("");
  }
  lines.push(
    "## 더 보기",
    "",
    `- [게임별 규칙·공략·자주 묻는 질문 전체](${SITE_URL}/llms-full.txt)`,
    `- [사이트 소개](${SITE_URL}/about)`,
    `- [문의하기](${SITE_URL}/contact)`,
    `- [개인정보처리방침](${SITE_URL}/privacy)`,
    `- [이용약관](${SITE_URL}/terms)`,
    "",
  );
  return lines.join("\n");
}

export function llmsFullTxt(): string {
  const lines = header();
  lines.push("## 자주 묻는 질문", "");
  for (const [q, a] of HOME_FAQ) lines.push(`### ${q}`, "", a, "");
  for (const g of GAMES) {
    const guide = GUIDES[g.slug];
    lines.push(`## ${g.title}`, "", `- 주소: ${SITE_URL}/${g.slug}`);
    if (guide) lines.push(`- 분류: ${GROUPS[guide.group].title}`);
    lines.push(`- 한 줄 소개: ${g.tagline}`, `- 콘텐츠: ${g.variety}`, `- 조작: ${g.howto}`, "");
    if (!guide) continue;
    const d = DETAILS[g.slug];
    lines.push(guide.intro, "", ...(d ? d.background.flatMap((p) => [p, ""]) : []), "### 하는 방법", "");
    guide.steps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
    if (d) {
      lines.push("", "### 조작법", "", ...d.controls.pc.map((t) => `- PC: ${t}`), ...d.controls.mobile.map((t) => `- 모바일: ${t}`));
    }
    lines.push("", "### 공략 팁", "");
    [...guide.tips, ...(d?.strategy ?? [])].forEach((t) => lines.push(`- ${t}`));
    if (d) lines.push("", `추천 대상: ${d.goodFor}`);
    lines.push("", "### 자주 묻는 질문", "");
    for (const [q, a] of [...guide.faq, ...(d?.faq ?? [])]) lines.push(`- **${q}** ${a}`);
    lines.push("");
  }
  return lines.join("\n");
}
