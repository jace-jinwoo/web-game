# 미니게임 놀이터

쉬는 시간에 가볍게 즐기는 웹 미니게임 모음입니다. (Next.js App Router + TypeScript, 순수 CSS)

## 실행 방법 (Node 20.9 이상, 권장 24)

```bash
npm install
npm run dev      # http://localhost:3000
```

배포용 빌드: `npm run build && npm start`

데이터·게임 로직 검사: `npm run check` (낱말·퍼즐 데이터 검증 + 벽돌깨기·슈팅·리버시·오목 등 엔진 시뮬레이션)

## 게임 목록

| 경로 | 게임 | 내용 |
|---|---|---|
| `/words` | 낱말 크로스 | 낱말 은행에서 매번 새 퍼즐 생성 (쉬움·보통·어려움) |
| `/reply` | 딱 한마디 | 상황 속 빈칸에 알맞은 말 고르기 (113개 중 5문제) |
| `/blocks` | 블록 쌓기 | 스테이지 999개 (번호마다 같은 판 재현) |
| `/strike` | 숫자 스트라이크 | 3~5자리 숫자 야구 |
| `/twenty` | 스무고개 탐정 | 주제 4개, 정체 193개 |
| `/sudoku` | 스도쿠 | 매번 새로 만드는 유일해 퍼즐 (쉬움·보통·어려움) |
| `/memory` | 메모리카드 | 같은 그림 짝 찾기 (3단계, 최고 기록 저장) |
| `/flood` | 색 채우기 | 왼쪽 위부터 색을 번지게 해 한 색으로 통일 (항상 풀 수 있는 횟수 제한) |
| `/choseong` | 초성퀴즈 | 초성만 보고 낱말 맞히기 (낱말 137개 중 10문제) |
| `/hangman` | 행맨 | 자음·모음을 골라 낱말 맞히기 (낱말 138개) |
| `/spot` | 틀린그림찾기 | 매번 새로 생성되는 두 그림에서 다른 곳 5군데 찾기 |
| `/reaction` | 반응속도 테스트 | 초록색으로 바뀌면 누르기, 5회 평균 |
| `/shooter` | 비행기 슈팅 | 무한 웨이브 · 보스 · 아이템 |
| `/breakout` | 벽돌깨기 | 레벨별 벽돌 배치, 점점 빨라져요 |
| `/gomoku` | 오목 | 15×15, 컴퓨터와 대결 |
| `/reversi` | 리버시(오델로) | 8×8, 컴퓨터 난이도 3단계 |

## 폴더 구조

- `app/<게임>/page.tsx` : 라우트 (게임 화면을 `GameShell` 로 감싸요)
- `components/games/` : 기존 5개 게임 컴포넌트
- `src/games/<게임>/` : 새 게임들 (`logic.ts`·`engine.ts` 는 화면과 무관한 순수 로직, `*.tsx` 는 화면)

- `src/{arcade,board,snack,survival,quiz,fortress,retro}/` : 카탈로그 게임 (`lib/catalog/*.ts` 에 글, `components/GameLoader.tsx` 에 화면 등록). `retro/` 는 80~2000년대 추억의 게임
- `src/play/sound.ts` : 소리 엔진(음원 파일 없이 Web Audio 로 연주). 효과음은 `sfx("coin")`, 게임별 배경음악 분위기는 `src/play/moods.ts`, 켜기·끄기 버튼은 `components/GameAudio.tsx`
- 비슷한 게임을 합쳐서 없앤 주소는 `public/_redirects` 에서 합쳐진 게임으로 301 이동해요. 퀴즈 주제는 `src/quiz/slugs.ts` 의 `QUIZ_TOPICS`

## 데이터 늘리기

- 낱말: `lib/wordBank.ts` 의 `RAW` 에 `낱말|힌트` 한 줄 추가
- 상황 문제: `lib/replyBank*.ts` 에 문제 추가 (첫 번째 보기가 정답)
- 스무고개: `lib/twentyData.ts` 에 질문/정체 한 줄 추가
- 초성퀴즈: `src/games/choseong/data.ts` 의 `RAW` 에 `분류|정답|힌트` 한 줄 추가
- 행맨: `src/games/hangman/data.ts` 의 `RAW` 해당 분류 줄에 `|낱말` 추가

수정 후에는 `npm run check` 로 데이터를 검사하세요.

## 검색 노출 (SEO·GEO·AEO)

- 메타·공유 카드: `lib/seo.ts` (`gameMetadata`, `pageMetadata`), 게임 설명·FAQ: `lib/seoContent.ts`
- 자동 생성: `/sitemap.xml`, `/rss.xml`, `/robots.txt`(AI 크롤러 허용), `/llms.txt`·`/llms-full.txt`(AI 검색용 요약)
- IndexNow: main 에 올리면 GitHub Actions(`.github/workflows/indexnow.yml`)가 배포 완료를 기다렸다가 네이버·Bing 에 sitemap 주소를 제출하고, 결과를 "IndexNow 제출 기록" 이슈에 남겨요. 키 파일은 `public/<키>.txt`.
- 네이버 소유 확인 파일: `public/naver31fe95b8c53d5394d78b87c620d0f5a2.html` (지우지 마세요)
- 구조화 데이터: WebSite·Organization(전 페이지), ItemList·FAQPage(홈), VideoGame·HowTo·FAQPage·BreadcrumbList(게임)
- 콘텐츠를 고치면 `lib/seo.ts` 의 `CONTENT_UPDATED` 날짜도 바꿔 주세요.
- 배포: Cloudflare Workers 무료 플랜(정적 자산, 상업적 이용 가능). main 에 올리면 Workers Builds 가 `pnpm run build` → `npx wrangler deploy` 로 자동 배포해요. 설정은 `wrangler.jsonc`, 보안 헤더는 `public/_headers`, 네이버 소유 확인은 `worker/index.ts`.
- 빌드 환경 변수(선택): `NEXT_PUBLIC_SITE_URL`(주소를 바꿀 때만), `NEXT_PUBLIC_NAVER_VERIFICATION`, `NEXT_PUBLIC_BING_VERIFICATION`, `NEXT_PUBLIC_NOINDEX=1`(시험 빌드)
- `*.workers.dev` 미리보기 주소는 noindex, 옛 Netlify 주소는 운영 도메인으로 301 이동해요.

## 애드센스·콘텐츠 운영 메모

- 게임별 설명: 기본 안내 `lib/seoContent.ts` + 심화(조작법·배경·전략·FAQ·추천) `lib/gameDetails.ts`
- 게임별 검색 제목: `lib/seo.ts` 의 `SEO_TITLES`, 공유 이미지: `public/og/<slug>.png` (`scripts/make-og.py` 로 다시 만들 수 있어요)
- 필수 페이지: `/about`, `/contact`, `/privacy`(구글 광고·쿠키 고지), `/terms` — 모든 페이지 푸터에 링크
- 광고 자리: `components/AdSlot.tsx` (설명 글 중간·끝, 홈 게임 목록 아래). 게임 판·조작 버튼 근처에는 두지 않아요.
  빌드 환경 변수 `NEXT_PUBLIC_ADS_ENABLED=1` 전에는 화면에 아무것도 그리지 않아요.
- 문의: `your.jmarketer@gmail.com` (`lib/seo.ts` 의 `CONTACT_EMAIL`), 만든 사람 표기 `AUTHOR`(Jace), 법적 운영 주체 `COMPANY`(히든히어)
- 방문 통계: Cloudflare Web Analytics(쿠키 없음), 토큰은 `lib/seo.ts` 의 `CF_BEACON_TOKEN`
- 재방문 기능(로그인 없음, 기기 저장): 오늘의 스도쿠·초성퀴즈(날짜 시드), 연속 기록, `/my` 내 기록·백업 코드 (`lib/daily.ts`)
