/**
 * IndexNow 제출: 운영 사이트의 sitemap.xml 주소들을 네이버·Bing에 바로 알려요.
 * 사용: node scripts/indexnow.mjs  (환경 변수 SITE_URL 로 주소를 바꿀 수 있어요)
 * 결과는 표준 출력과 indexnow-result.md 에 남겨요.
 */
import { readdirSync, writeFileSync } from "node:fs";

const SITE = (process.env.SITE_URL || "https://stellular-pothos-6d79c8.netlify.app").replace(/\/$/, "");
const host = new URL(SITE).host;
const keyFile = readdirSync("public").find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) throw new Error("public/ 에 IndexNow 키 파일(<32자리>.txt)이 없어요.");
const key = keyFile.replace(".txt", "");
const keyLocation = `${SITE}/${keyFile}`;
const ENDPOINTS = {
  네이버: "https://searchadvisor.naver.com/indexnow",
  Bing: "https://www.bing.com/indexnow",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1) 배포가 끝나 키 파일이 열릴 때까지 기다리기 (최대 15분)
let live = false;
for (let i = 0; i < 30 && !live; i++) {
  try {
    const r = await fetch(`${keyLocation}?check=${Date.now()}`, { cache: "no-store" });
    live = r.status === 200 && (await r.text()).trim() === key;
  } catch {}
  if (!live) await sleep(30_000);
}
if (!live) throw new Error(`키 파일이 열리지 않아요: ${keyLocation}`);
await sleep(Number(process.env.EXTRA_WAIT_MS ?? 60_000)); // 새 배포가 CDN에 퍼질 시간

// 2) 사이트맵에서 주소 모으기
const sm = await (await fetch(`${SITE}/sitemap.xml`, { cache: "no-store" })).text();
const urlList = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (!urlList.length) throw new Error("sitemap.xml 에서 주소를 찾지 못했어요.");

// 3) 제출
const lines = [`### IndexNow 제출 결과 (${new Date().toISOString()})`, "", `- 주소 ${urlList.length}개 · 키 파일: ${keyLocation}`, "", "| 대상 | 응답 코드 | 의미 |", "|---|---|---|"];
const MEANING = { 200: "OK (접수)", 202: "Accepted (접수, 키 확인 대기)", 400: "요청 형식 오류", 403: "키 확인 실패", 422: "주소·키 불일치", 429: "요청이 너무 잦음" };
let ok = true;
for (const [name, ep] of Object.entries(ENDPOINTS)) {
  let code = "ERR";
  let body = "";
  try {
    const r = await fetch(ep, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation, urlList }),
    });
    code = r.status;
    body = (await r.text()).slice(0, 200).replace(/\s+/g, " ");
  } catch (e) {
    body = String(e);
  }
  if (code !== 200 && code !== 202) ok = false;
  lines.push(`| ${name} | ${code} | ${MEANING[code] ?? body ?? ""} |`);
}
lines.push("", "<details><summary>제출한 주소</summary>", "", ...urlList.map((u) => `- ${u}`), "", "</details>");
const md = lines.join("\n");
console.log(md);
writeFileSync("indexnow-result.md", md);
if (!ok) process.exitCode = 1;
