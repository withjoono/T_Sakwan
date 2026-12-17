# 사관 실기 — 체력검정 음성 기록 PWA

사관학교·경찰대 체력검정 기록을 **말로** 입력하면 2027학년도 각 학교 모집요강 배점표로
등급·점수·과락을 바로 계산해 학생별로 저장하는 앱입니다. 서버 없이 이 폴더만 올리면 됩니다.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 앱 전체 (화면·배점표·음성 해석이 한 파일에 들어 있음) |
| `manifest.webmanifest` | 홈 화면 설치 정보 (이름 "사관 실기", 거북쌤 아이콘) |
| `sw.js` | 오프라인 캐시 — 인터넷 없이도 열리고 기록됨 |
| `icons/` | 앱 아이콘 |
| `firebase.json` | Firebase Hosting 설정 (이 폴더를 그대로 public 으로 씀) |

## 배포 (Firebase Hosting, 별도 사이트)

```powershell
cd 이_폴더
firebase hosting:sites:create sakwan-silgi --project ts-front-479305
firebase target:apply hosting silgi sakwan-silgi --project ts-front-479305
# firebase.json 의 "hosting" 에 "target": "silgi" 추가 후
firebase deploy --only hosting:silgi --project ts-front-479305
```

배포 뒤 `silgi.tsakwan.kr` 같은 하위 도메인을 Firebase 콘솔 → Hosting → 도메인 추가에서 연결하면 됩니다.
**사이트 루트(`/`)에 올려야 합니다.** tsakwan.kr 의 하위 경로(`/silgi`)에 넣으면 그 사이트의
`trailingSlash: false` 설정 때문에 서비스워커 범위가 어긋나 오프라인이 동작하지 않습니다.

HTTPS 가 아니면 마이크와 설치가 막힙니다(로컬 확인은 `npx serve .` → `http://localhost:3000`).

## 음성 인식

- 안드로이드 Chrome·삼성 인터넷, PC Chrome·Edge: 앱 안 마이크 버튼으로 바로 인식 (구글 음성 서버를 쓰므로 인터넷 필요)
- 아이폰: iOS Safari 의 음성 인식이 기기·버전에 따라 동작이 다릅니다. 안 되면 입력창을 누르고 **키보드의 마이크(받아쓰기)** 로 말한 뒤 입력 — 같은 문장 해석기가 처리합니다.
- "계속 듣기"를 켜면 화면이 꺼지지 않고 연달아 받습니다. 알아들은 내용을 소리로 읽어 주고, 3초 뒤 자동 저장(설정에서 변경), "취소"라고 하면 되돌립니다.

## 데이터

- 기록은 **그 기기 브라우저 안에만** 저장됩니다(localStorage). 기기를 바꾸기 전에 설정 → 백업 파일 저장.
- 설정 → CSV 내보내기는 엑셀에서 바로 열립니다(측정일·이름·학교·종목·기록·등급·점수·판정·들은 말).

## 점수 기준

- 육사·해사·국간사: 2027 모집요강 배점표 원문 (T_Sakwan `docs/admission/요강정리-*.md` 와 같은 값)
- 공사: 종목별 세부 배점은 요강에 없고 홈페이지 별도 공지 → **과락(오래달리기 남 7'32" · 여 7'30" 이상)만 판정**
- 경찰대: 순환식 5'10" 이하 합격(50점)
- 배점표를 고칠 때는 `index.html` 안의 `TABLES` 를 고칩니다. 소스 저장소에서는 `src/core.js` 를 고치고 `node build.js`.
