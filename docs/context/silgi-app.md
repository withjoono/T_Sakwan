# 사관 실기 — 체력검정 음성 기록 앱 (2026-12-18)

사용자 요청(음성): 사관학교 체력검정 실기를 **말로 기록**하는 별도 PWA → 날짜별 기록·추이 저장 → **로그인해서 본인 기록**으로 → **사이트에서 내려받기(설치)** → 홈페이지 홍보·검색 노출.

## 어디에 있나

| 무엇 | 위치 |
|---|---|
| 소개 페이지(색인 대상) | `app/silgi/page.tsx` → `/silgi` |
| 앱(설치형 PWA, noindex) | `public/silgi/app.html` → `/silgi/app`, `sw.js`·`manifest.webmanifest`·`icons/` |
| 원본·테스트·빌드 | `tools/silgi-pwa/` (README 참조) — `public/silgi/` 는 생성물 |
| 홍보 연결 | 메인 `#silgi` 띠, 상단 메뉴 학습관리 → 체력 실기 기록, `/admission`·`/admission/[school]` 체력검정 섹션 링크, `public/llms.txt` |
| 홍보 이미지 | `public/images/silgi/*.webp` — 실제 앱 화면 + **예시 기록**(캡션 유지) |

## 결정

- 점수는 2027 모집요강 배점표 그대로(`docs/admission/요강정리-*.md`). **공사는 종목별 배점이 요강에 없어 과락만** 판정한다.
- 로그인은 T사관 Hub SSO 를 그대로 공유한다(같은 localStorage 키). 로그인하면 기록이 계정별로 나뉘고, 처음에 목표 학교·성별을 고르면 이름 없이 말해도 내 기록이 된다.
- **계정 저장**(사용자 승인 2026-12-18): Hub `modules/sakwan` — `POST /sakwan/silgi/sync`, 테이블 `hub.sk_silgi_student`·`sk_silgi_record`(Hub `docs/context/sakwan-silgi.md`). 앱은 로그인 후 '계정에 저장'을 누른 사람만 올리고, 서버가 없으면(404) 카드를 숨긴다. 체중은 기기에만.
- 아이폰 홈 화면 앱은 Safari 와 저장 공간이 따로라 앱 안에서 한 번 더 로그인해야 한다(소개 페이지에 적어 둠).
- 별도 Firebase 사이트(서브도메인) 대신 tsakwan.kr 안 `/silgi/app` 에 둔다 — 같은 출처라 로그인 공유·자동 배포가 그대로 된다. `cleanUrls`·`trailingSlash:false` 때문에 첫 화면을 `app.html` 로 두었다(`/silgi/` 루트에 두면 서비스워커 범위가 어긋난다).
- 유료 검색광고(네이버·구글 키워드 광고)는 광고 계정에서 집행해야 한다. 이 리포에서는 검색 노출(메타·JSON-LD SoftwareApplication·FAQPage·사이트맵·llms.txt)만 했다.
