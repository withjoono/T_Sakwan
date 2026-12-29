---
name: seo-status
description: tsakwan.kr 검색·AI 검색 노출 — 적용된 SEO 구조의 규칙, 2026-10-21 점검 결과, 남은 작업 — 메타데이터·sitemap·본문 보강 작업 시 읽을 것
type: project
source: claude.ai 프로젝트 문서 tsakwan-seo.md에서 이관 (2026-10-25)
---

# SEO · AI 검색 노출

배포·소유확인 변수 주입 방법은 `static-export-and-deploy.md` 참조. 여기에는 SEO 코드 규칙과 상태만 둔다.

## 코드 규칙 (지킬 것)

- `lib/seo.ts` — `SITE_URL`·`abs`·`ORGANIZATION`·`WEBSITE`·`breadcrumb`·`course`·`faqPage`·`graph` 헬퍼. 새 페이지는 이걸 쓴다.
- **`CONTENT_UPDATED` 는 손으로 올리는 상수다.** 빌드마다 오늘 날짜를 넣지 말 것(신뢰 하락). 실제 내용이 바뀔 때만 올리고 sitemap lastmod도 같이 갱신된다.
- `components/json-ld.tsx` — 서버 컴포넌트로 빌드 시 HTML에 JSON-LD 삽입.
- `app/robots.ts`, `app/sitemap.ts` — `export const dynamic = "force-static"` 필수(정적 export).
- 루트 layout에 `og:url` 을 고정하지 말 것(전 페이지가 홈 URL을 신고하던 버그).
- 클라이언트 페이지는 `*-client.tsx` + 서버 `page.tsx` 래퍼로 나눠 페이지별 metadata·canonical·BreadcrumbList를 단다.
- 로그인 뒤 앱 화면(`/mock/grade` 등)은 layout의 `robots: { index: false }` 로 noindex. **robots.txt로 막지 말 것** — 막으면 크롤러가 noindex를 못 읽는다.
- 표는 이미지가 아니라 실제 `<table>`. 섹션 첫 문장은 질문에 대한 직답.
- 새 공개 페이지는 `app/sitemap.ts` 에 등록.

## 2026-10-21 점검 결과

- 기술 상태 정상: robots·sitemap 200, sitemap 22 URL 전부 200, 페이지별 title·canonical·JSON-LD, 앱 화면 noindex.
- ❌ 소유확인 메타(google/naver)가 라이브 HTML에 없음 → GitHub Actions Variables 미설정 추정.
- ❌ `www.tsakwan.kr` 이 301 없이 200 → 구글이 www를 대표 URL로 잡은 페이지 있음.
- 구글 `site:` 약 17건(옛 title·www·noindex 대상 잔존). 브랜드 "T사관" 1위. "사관학교 모의고사"·"1차 합불 예측"·"경찰대 면접 질문"은 1페이지 밖.
- 네이버 `site:` 20건, 브랜드 검색 노출 0. 롱테일은 일부 노출(블로그·카페·지식iN 아래).
- 얇은 페이지: `/1cha` 372자, `/sanggibu` 425자, `/planner`·`/mock` ~670자. `/interview` 는 "빈출 질문 100선" title인데 HTML에 3문항, 지난 멘토링 날짜 노출.

## 남은 작업

1. 서치콘솔·네이버 서치어드바이저 등록 → 소유확인 값을 Actions Variables에 넣고 재배포 → sitemap 제출 (코드 작업 아님, 사용자 작업)
2. www → apex 301 (Firebase Hosting 콘솔, 코드 작업 아님)
3. 네이버 블로그 채널 병행 (코드 작업 아님)
4. **얇은 페이지 보강**: `/1cha`·`/sanggibu`·`/planner`·`/mock` 본문 1,500자 이상, `/interview` 100문항 HTML 노출, 지난 일정 제거
5. 블로그 실글 발행 + `CONTENT_UPDATED` 갱신
6. 효과 측정: 서치콘솔 쿼리, Analytics referrer `chatgpt.com`·`perplexity.ai`

## 2026-12-16 AI 검색 순위 대응 (ChatGPT "사관학교 전문학원 추천" 답변 기준)

ChatGPT가 T사관을 "온라인 1위"로 두되 전체 1위에서는 뺀 이유: 강사진·운영자 이력 없음, 국영수 강의·면접 대비 "확인 필요", 개강일 없음. 반대로 근거로 쓴 /mentoring 에는 예시 멘토·예시 후기가 실제처럼 실려 있었다.

- **`lib/about.ts` = 운영진·강사진·사관반 개강일·서비스 가격의 원본(SSOT).** /about, 메인, /promo, /mentoring, /class/*, 루트 description 이 여기서 읽는다. 값은 운영자가 확인해 준 것만(2026-12-16).
- `public/llms.txt` 신설 — 정적 파일이라 `lib/about.ts` 를 고치면 **같이 고칠 것**.
- `/about` 신설 — 운영진·강사진, 서비스·비용 표, 준비 중 목록, 학원·인강과 병행, 숫자 공개 원칙, FAQ(FAQPage), OfferCatalog JSON-LD.
- 예시 멘토 명단·예시 후기 제거: /mentoring, /class/*, /interview(가상 예약 슬롯). /planner 는 "예시 화면" 띠 추가.
- 데모 기능을 작동하는 것처럼 쓴 title·description 정정: 루트, /promo, /mock, /mock/past(경찰대 채점 준비 중), /sanggibu(AI 진단 준비 중), /planner.
- 메인 title 은 캠페인과 무관하게 엔티티 문장 기반으로 고정. 캠페인 문구는 히어로에서만 바꾼다.
- 블로그 `choose-academy`(사관학교 학원 고르는 법) — "사관학교 학원 추천" 질의용. 작성 주체(T사관)를 본문에 밝힘.
- 실명 후기·멘토 이력은 본인 동의를 받은 것만 싣는다. 합격자 수는 전체 수강생·중복 합격 제외·기준일과 함께만.

## 2026-12-29 "확인되지 않은 내용" 보강

AI 답변이 T사관을 설명하며 "검증되지 않음"으로 둔 네 가지(요금·환불, 운영 주체, 정확도, 계정·개인정보)를 서버 HTML 에서 읽히게 했다.

- 멘토링(사관반·1:1) 환불·고객센터는 같은 날 921d508 에서 공개(`REFUND_RULES`, 학원법 시행령 별표 4 기준, 월 33만원). **T스쿨에서 결제하는 모의고사 패키지는 기준이 다르다** → `MOCK_REFUND_RULES`(이용약관·환불규정 요약). 섞지 말 것.
- `/about#accuracy`·`/about#account` 신설. 원본은 `lib/about.ts` 의 `ACCURACY`·`ACCOUNT_FACTS`·`PRIVACY_FACTS`. 바닥글과 Organization JSON-LD 도 `COMPANY` 를 읽는다.
- `/silgi#devices` 지원 브라우저 표(오프라인 실측), `/1cha#limits` 계산기 한계 표, `/mentoring` 환불·문의.
- **허브의 약관·환불규정·개인정보처리방침 화면(`www.tskool.kr/explain/*`)은 서버 HTML 에 본문이 없다**(제목만). 검색 로봇이 원문을 못 읽으므로 허브 저장소에서 프리렌더해야 한다.
- 허브 환불규정 제1조 3항(잔여기간 환불 없음)은 `REFUND_RULES`(남은 달 전액 환불)·이용약관 제20조와 다르다. 허브 원문을 맞춰야 한다.
