# 미니게임 놀이터

쉬는 시간에 가볍게 즐기는 웹 미니게임 모음입니다. (Next.js App Router + TypeScript, 순수 CSS)

## 실행 방법 (Node 20.9 이상, 권장 24)

```bash
npm install
npm run dev      # http://localhost:3000
```

배포용 빌드: `npm run build && npm start`

## 게임 목록

| 경로 | 게임 | 내용 |
|---|---|---|
| `/words` | 낱말 크로스 | 낱말 은행에서 매번 새 퍼즐 생성 (쉬움·보통·어려움) |
| `/reply` | 딱 한마디 | 상황 속 빈칸에 알맞은 말 고르기 (113개 중 5문제) |
| `/blocks` | 블록 쌓기 | 스테이지 999개 (번호마다 같은 판 재현) |
| `/strike` | 숫자 스트라이크 | 3~5자리 숫자 야구 |
| `/twenty` | 스무고개 탐정 | 주제 4개, 정체 193개 |

## 데이터 늘리기

- 낱말: `lib/wordBank.ts` 의 `RAW` 에 `낱말|힌트` 한 줄 추가
- 상황 문제: `lib/replyBank*.ts` 에 문제 추가 (첫 번째 보기가 정답)
- 스무고개: `lib/twentyData.ts` 에 질문/정체 한 줄 추가

수정 후에는 `npm run check` 로 데이터를 검사하세요.
