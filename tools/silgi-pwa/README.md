# 사관 실기 — 체력검정 음성 기록 PWA (원본)

`/silgi/app` 에 올라가는 앱의 **원본**이다. 배포되는 파일은 `public/silgi/`(app.html·sw.js·manifest·icons)이고,
**손으로 고치지 않는다** — 여기를 고친 뒤 다시 만든다.

```bash
node tools/silgi-pwa/test/core.test.js   # 배점표·말 해석 테스트 (132개)
node tools/silgi-pwa/build.js            # → public/silgi/ 재생성 (+ dist/ 에 단독 배포판·체험판)
```

| 파일 | 내용 |
|---|---|
| `src/core.js` | 학교·종목·**2027 요강 배점표**(`TABLES`), 한국어 숫자·시간·날짜 해석, 문장 → 학생·종목·기록(`interpret`), 채점(`scoreOf`/`totalOf`) |
| `src/app.js` | 화면(측정·학생·추이·기록·기준·설정), 음성 인식(Web Speech API / 체험판은 Claude 받아쓰기), T스쿨 로그인, 저장 |
| `src/page.html` | 마크업·스타일 |
| `src/sw.js` | 오프라인 캐시 (`__START__` = 첫 화면, tsakwan.kr 에서는 `app`) |
| `assets/` | 거북쌤 아이콘 |

## 규칙

- **배점표 수치의 근거는 `docs/admission/요강정리-{육사,해사,공사,국간사}.md`.** 공사는 종목별 배점이 요강에 없어 과락만 판정한다 — 공사 홈페이지 공지 배점표를 확인한 뒤에만 `TABLES.airforce` 를 넣는다. 추정으로 채우지 않는다.
- `firebase.json` 이 `cleanUrls: true` · `trailingSlash: false` 라서 첫 화면은 `app.html` → 주소 `/silgi/app`. 서비스워커 범위는 `/silgi/`(소개 페이지 `/silgi` 는 범위 밖).
- 로그인은 T사관과 **같은 키**(`sakwan_token`/`sakwan_user`, Hub SSO `serviceId: "sakwan"`)를 쓴다. 기록은 `localStorage` 의 `sakwan-silgi-v1:u<회원ID>`(비로그인 `sakwan-silgi-v1`) — **기기 안에만** 있다. 서버 저장은 아직 없다(Hub 백엔드에 붙이려면 새 모듈·테이블이 필요).
- 앱 화면은 `noindex` + canonical `/silgi`. 검색용 본문은 `app/silgi/page.tsx`.
- 바꾸면 `build.js` 의 `VERSION` 을 올린다(서비스워커 캐시 교체).
