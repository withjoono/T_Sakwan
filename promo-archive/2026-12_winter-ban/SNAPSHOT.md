# 2026-12_winter-ban

- 설명: 2028 겨울방학 사관반 모집 · 메인 전환 · 모의 1회 무료 · 겨울방학 플랜
- 저장일: 2026-12-01
- 기준 커밋: 027b722

## 들어 있는 파일
- app/design-system.css
- app/mock/tsagwan/page.tsx
- app/page.tsx
- app/promo/ban/ban.css
- app/promo/ban/page.tsx
- app/promo/page.tsx
- app/promo/promo-tabs.tsx
- app/promo/promo.css
- app/promo/start/page.tsx
- app/promo/winter/page.tsx
- app/promo/winter/winter.css
- app/sitemap.ts
- lib/sakwan/mock-products.ts

## 이 캠페인 구성 (2026-12)

- `/` 메인: 히어로 「2028 사관반, 이번 겨울방학부터 시작합니다」 → 사관반에서 하는 4가지 · 모집 반 5 · 신청→1차 흐름
- `/promo` : 상단 띠 배너(사관반 모집) + 히어로 아래 사관반 섹션
- `/promo/ban` 사관반 모집 상세 · `/promo/winter` 겨울방학 플랜 · `/promo/start` 기말 직후 시작 + 모의 1회 무료
- `mock-products.ts` `FREE_ROUNDS = [1]`
- 사관반 정원·비용·기간·신청 링크는 저장 시점에 미정(빈 상수)

## 복원 시 고칠 것

- 2028 → 2029, "2026 겨울방학" → "2027 겨울방학"
- 모의 1회는 "2026년 7월 시행 회차" — 새 회차가 있으면 그 회차로 바꾸고 FAQ 문구 수정
- 사관반 정원·비용·기간·신청 링크 채우기
- 캠페인이 끝나면: 메인 히어로를 평상시 문구로, `FREE_ROUNDS` 비우기, `/promo`·`/mock/tsagwan` 띠 배너 제거
