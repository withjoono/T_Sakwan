/**
 * T사관이 "누가·무엇을·얼마에" 하는지 — /about, /mentoring, /promo, 메인, llms.txt 가 함께 쓰는 원본.
 *
 * AI 검색(ChatGPT·Gemini·Google AI 개요)이 학원·서비스를 비교할 때 인용하는 근거는
 * 운영자 경력, 강사진, 개강일, 가격이다. 여기 값은 운영자가 직접 확인해 준 것만 쓴다.
 * - 운영진·강사진: 2026-12-16 운영자 답변
 * - 국영수 선생님 명단(TEACHERS): 2026-12-17 운영자 지정 — 국어 박다운, 수학 박준혁·박은우, 영어 윤희송
 *   · 박은우 이력: T논술 강사진 원본(Nonsul teachers/teachers.json)
 *   · 박준혁 이력: 운영자 드라이브 '이력서' 폴더 메모(박준혁쌤.txt)
 *   · 박다운·윤희송: 이력 미수령 → 이름·과목만. 이력을 받으면 career 에 추가(지어내지 말 것)
 *   · 사진: public/teachers/*.webp (360×360). 윤희송 사진 없음 → 이름 첫 글자
 * - 사관반 개강일: 2026-12-16 운영자 답변
 * - 사관반 비용: 2026-12-29 운영자 답변 — "월 33만원, 3개월 단위", 강의 없이 관리·컨설팅. 총액(99만원)으로 쓰지 말 것.
 *   1개월만 등록하는 가격은 미정 → 쓰지 않음. 정원은 미정
 * - 가격: 2026-12-29 운영자 결정 — 합격생 1:1 멘토링·사관반 모두 "월 33만원, 3개월 단위"로 통일(기존 멘토링 월 48만원 폐지)
 * - 사관반 운영: 2026-12-29 추가 — 월 1회 모의고사 의무 응시, 체력 실기 기록(실기 앱)·반 안 비교, 멘토 상담
 * - 모의고사 가격: lib/sakwan/mock-products.ts
 *
 * public/llms.txt 는 정적 파일이라 이 값을 자동으로 읽지 않는다. 여기를 고치면 llms.txt 도 같이 고칠 것.
 */

/** AI가 그대로 인용하도록 홈·/promo·/about·llms.txt·Organization JSON-LD 에 같은 문장을 쓴다. */
export const ENTITY_SENTENCE =
  "T사관은 육사·해사·공사·국간사·경찰대 준비생이 1차 기출과 모의고사를 온라인으로 풀고 바로 채점·분석받으며, 학교별 사관반과 합격생 1:1 멘토링으로 매일의 계획과 생기부를 관리받는 사관학교·경찰대 준비 플랫폼입니다."

/** 짧은 버전 — description·카드용 */
export const ENTITY_SHORT =
  "사관학교·경찰대 1차 기출 자동 채점, T사관 모의고사, 학교별 사관반, 합격생 1:1 멘토링을 한 곳에서."

export type TeamMember = { role: string; who: string; detail: string }

export const TEAM: TeamMember[] = [
  {
    role: "운영",
    who: "아이엔지 사관학원 원장",
    detail: "사관학교 입시 학원을 20년 넘게 운영해 왔습니다.",
  },
  {
    role: "국어 · 영어 · 수학",
    who: "국어 박다운 · 수학 박준혁·박은우 · 영어 윤희송 선생님",
    detail: "사관학교 1차 필기(국어·영어·수학) 수업을 7~8년 해 온 전문 선생님들입니다. 수업은 멘토링과 별도로, 주로 주말에 엽니다.",
  },
  {
    role: "2차 면접",
    who: "육군·해군·공군사관학교 출신 선생님",
    detail: "사관학교를 직접 졸업한 선생님이 2차 면접 준비를 맡습니다.",
  },
  {
    role: "멘토링 (사관반 · 1:1)",
    who: "사관학교에 합격한 대학생 멘토",
    detail: "사관학교에 합격한 대학생 멘토가 계획·플래너·상담·생기부를 관리합니다. 1:1 멘토링은 주 1회 화상으로 플래너 실행, 주간 학습 테스트, 체력 준비 상태를 점검합니다.",
  },
]

export type Teacher = {
  key: string
  name: string
  subject: "국어" | "수학" | "영어"
  /** public/ 기준 경로. 없으면 이름 첫 글자로 대신한다 */
  img?: string
  /** 학력 등 한 줄 요약 */
  sub?: string
  /** 확인된 이력만. 비어 있으면 화면에 이력 칸을 그리지 않는다 */
  career: string[]
}

/** 사관학교 1차 국어·수학·영어 강사진 — 과목 순서(국어 → 수학 → 영어)대로 보여 준다 */
export const TEACHERS: Teacher[] = [
  { key: "park-daun", name: "박다운", subject: "국어", img: "/teachers/park-daun.webp", career: [] },
  {
    key: "park-junhyuk",
    name: "박준혁",
    subject: "수학",
    img: "/teachers/park-junhyuk.webp",
    career: ["대치 아이엔지 학원 논구술", "대치 페렐만 수학", "박기호논술 수리논술"],
  },
  {
    key: "park-eunwoo",
    name: "박은우",
    subject: "수학",
    img: "/teachers/park-eunwoo.webp",
    sub: "서강대학교 공과대학 졸업",
    career: ["현 과학고등학교 수학 · 물리·화학·생명 AP 지도", "현 제시문(수학·과학) 면접 전문 강사"],
  },
  { key: "yoon-heesong", name: "윤희송", subject: "영어", career: [] },
]

/** "국어 박다운, 수학 박준혁·박은우, 영어 윤희송" — 문장·FAQ·llms.txt 용 */
export const TEACHERS_TEXT = (["국어", "수학", "영어"] as const)
  .map((s) => `${s} ${TEACHERS.filter((t) => t.subject === s).map((t) => t.name).join("·")}`)
  .join(", ")

/** 운영사 — components/site-footer.tsx 사업자 정보와 같게 유지 */
export const COMPANY = {
  name: "(주)거북스쿨",
  ceo: "강준호",
  address: "서울시 성북구 화랑로 211 성북구 기술창업센터 105호",
  phone: "042-484-3356",
  /** 고객센터 — 푸터 연락처와 같게 유지 */
  phones: ["042-484-3356", "010-2518-7139"],
  bizNo: "772-87-02782",
}

export type BanStart = { label: string; iso: string; text: string }

/** 2028학년도 대비 겨울방학 사관반 개강일 */
export const BAN_STARTS: BanStart[] = [
  { label: "1차 개강", iso: "2026-12-28", text: "2026년 12월 28일" },
  { label: "2차 개강", iso: "2027-01-04", text: "2027년 1월 4일" },
]

export const BAN_STARTS_TEXT = BAN_STARTS.map((s) => `${s.label} ${s.text}`).join(" · ")

/** 사관반에서 하는 일 — /about·/promo·llms.txt 공통 */
export const BAN_ACTIVITIES = [
  "멘토와 겨울방학 전체 계획 수립",
  "매일 플랜을 올리고 반 안에서 학습량 경쟁",
  "멘토 선생님의 주 1회 플래너 검사와 상담",
  "월 1회 사관 1차 형식 모의고사 의무 응시 · 반 안에서 점수 비교",
  "체력 실기 기록은 T사관 실기 앱으로 남기고 반 안에서 서로 비교",
  "지원 학교 기준 생기부 관리",
]

/** 비용 — 사관반·1:1 멘토링 공통. 총액이 아니라 월 단가로 쓰고 3개월 단위 등록임을 함께 쓴다 */
export const MONTHLY_FEE = "월 33만원 (3개월 단위 등록)"
export const BAN_FEE = MONTHLY_FEE
export const BAN_FEE_DETAIL = "월 33만원이며 3개월 단위로 등록합니다. 사관학교에 합격한 대학생 멘토의 계획 수립·플래너 검사·상담, 월 1회 모의고사(의무), 체력 실기 기록 비교, 생기부 관리가 포함된 멘토링 비용입니다. 국어·영어·수학 수업은 전문 선생님이 별도로 진행합니다."

/** 수업 — 멘토링과 별도. 시간표·수업료는 공지 전(2026-12-29) → 정해지면 CLASS_SCHEDULE·CLASS_FEE 를 채운다 */
export const CLASS_INFO = {
  title: "국어·영어·수학 수업",
  who: "사관학교 1차 수업 7~8년 전문 선생님",
  when: "주로 주말",
  schedule: "",
  fee: "",
  note: "멘토링(월 33만원)과 별도로 운영합니다. 수업 시간표와 수업료는 확정되는 대로 이 페이지에 공지합니다.",
}

/** 환불 규정 — 멘토링(사관반·1:1). 학원법 시행령 [별표 4] 교습비등 반환기준을 따른다(2026-12-29 게시) */
export const REFUND_RULES = [
  "시작 전에 취소하면 낸 금액을 모두 돌려드립니다.",
  "그만두겠다고 알린 달은 그 달 기간을 기준으로 계산합니다. 1/3이 지나기 전이면 그 달 금액의 2/3, 1/2이 지나기 전이면 1/2을 돌려드리고, 1/2이 지난 뒤에는 그 달 금액은 돌려드리지 않습니다.",
  "아직 시작하지 않은 다음 달부터의 금액은 모두 돌려드립니다.",
  "환불은 신청한 날을 기준으로 계산해 5일 안에 처리합니다.",
]
export const REFUND_EXAMPLE =
  "예) 3개월(월 33만원)을 등록하고 첫 달 1주일 만에 그만두면, 첫 달 33만원의 2/3인 22만원과 남은 두 달 66만원을 더해 88만원을 돌려드립니다."

export type Offer = {
  name: string
  what: string
  price: string
  /** schema.org Offer.price — 숫자만. 무료는 "0". 미정이면 undefined */
  priceValue?: string
  href: string
}

/** 지금 실제로 이용할 수 있는 것만. 준비 중인 기능은 PREPARING 으로 따로 둔다. */
export const OFFERS: Offer[] = [
  {
    name: "사관학교 1차 기출 온라인 응시·OMR 자동 채점",
    what: "2022~2026학년도 5개년 국어·영어·수학 기출을 실제 정답표·배점표로 채점하고 과목별 결과와 오답을 보여 줍니다.",
    price: "무료 (T스쿨 계정)",
    priceValue: "0",
    href: "/mock/past",
  },
  {
    name: "T사관 모의고사 (국어·영어·수학, 해설 포함)",
    what: "사관학교 1차 형식의 자체 모의고사 5회. 문제지·답지·해설 PDF와 온라인 채점.",
    price: "1회 무료 · 5회 패키지 180,000원",
    priceValue: "180000",
    href: "/mock/tsagwan",
  },
  {
    name: "성적·취약 유형·오답 분석",
    what: "응시 결과로 과목별 정답률, 회차별 추이, 취약 유형, 오답을 정리합니다.",
    price: "무료 (응시하면 자동)",
    priceValue: "0",
    href: "/mock",
  },
  {
    name: "1차 합불 예측",
    what: "1차 시험 직후 가채점 원점수를 입력하면 서버가 표준점수로 환산해 모집단위별로 판정합니다.",
    price: "무료",
    priceValue: "0",
    href: "/1cha",
  },
  {
    name: "합격생 1:1 멘토링",
    what: "주 1회 화상 관리(플래너 실행·주간 학습 테스트·체력 준비) + 월 1회 학부모 상담 + 월 1회 학생 상담.",
    price: MONTHLY_FEE,
    priceValue: "330000",
    href: "/mentoring",
  },
  {
    name: "2028 겨울방학 사관반",
    what: `육사·해사·공사·국간사·경찰대 반별 운영. ${BAN_ACTIVITIES.join(", ")}.`,
    price: `${BAN_FEE} · ${BAN_STARTS_TEXT}`,
    priceValue: "330000",
    href: "/promo/ban",
  },
  {
    name: "2027 학교별 전형 안내",
    what: "육사·해사·공사·국간사·경찰대 모집요강 원문을 기준으로 일정·정원·1차·2차·체력·학생부 반영을 정리했습니다.",
    price: "무료",
    priceValue: "0",
    href: "/admission",
  },
]

/** 아직 준비 중 — "지금 된다"고 쓰지 않는다 */
export const PREPARING = [
  "경찰대 1차 기출 자동 채점 (정답표 확보 후 공개)",
  "T스쿨 스터디플래너의 겨울방학 플랜 기능",
  "생기부 PDF 업로드 AI 진단",
]
