import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, CalendarDays, Download, LineChart, Mic, Smartphone, Users } from "lucide-react"
import Navigation from "@/components/navigation"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import { FITNESS_COMPARE } from "@/lib/admission"
import { AlertBox, Bullets, FaqList, Section, SubHeading, Table } from "@/app/admission/_components"

/**
 * 사관 실기 — 체력검정 음성 기록 PWA 소개 페이지.
 * 앱 자체는 정적 파일 public/silgi/app.html (원본 tools/silgi-pwa, `node tools/silgi-pwa/build.js`).
 * /silgi/app 은 Next 라우트가 아니므로 <Link> 대신 <a> 로 연다.
 */
const APP_HREF = "/silgi/app"
const UPDATED = "2026-12-29"

const TITLE = "사관학교 체력검정 기록 앱 — 말로 기록하면 2027 배점표로 점수·과락까지"
const DESC =
  "육사 5종목, 해사·공사·국간사 오래달리기·윗몸일으키기·팔굽혀펴기, 경찰대 순환식. ‘김민수 팔굽혀펴기 45개’처럼 말하면 2027 모집요강 배점표로 등급·점수·과락을 계산해 날짜별로 저장하고, 기록이 얼마나 올랐는지 추이 그래프로 보여 줍니다. 무료, 홈 화면 설치."

export const metadata: Metadata = {
  title: `${TITLE} | T사관`,
  description: DESC,
  alternates: { canonical: abs("/silgi") },
  openGraph: {
    url: abs("/silgi"),
    title: "사관학교 체력검정, 말로 기록하고 점수까지 — 사관 실기",
    description: "2027 요강 배점표로 등급·점수·과락 자동 계산, 날짜별 기록과 추이 그래프. 무료 앱.",
  },
}

const STEPS = [
  {
    icon: Mic,
    label: "1 · 말하기",
    title: "이름 · 종목 · 기록을 말합니다",
    body: "마이크를 누르고 “김민수 팔굽혀펴기 45개”, “이서연 오래달리기 6분 30초”처럼 말하면 됩니다. ‘육분 삼십초’ 같은 한글 숫자도 알아듣고, 알아들은 내용을 소리로 다시 읽어 준 뒤 3초 뒤에 저장합니다. 잘못 들었으면 “취소”라고 말하세요.",
    img: "/images/silgi/record.webp",
    w: 780,
    h: 1560,
    alt: "사관 실기 측정 화면 — 큰 마이크 버튼과 ‘김민수 팔굽혀펴기 45회, 6등급 27.5점’ 저장 확인 카드",
  },
  {
    icon: CalendarDays,
    label: "2 · 점수 계산",
    title: "목표 학교 배점표로 바로 채점합니다",
    body: "학생마다 목표 학교와 성별을 정해 두면, 같은 45회라도 해사는 해사 배점표, 국간사는 국간사 배점표로 등급과 점수를 냅니다. 과락이면 ‘불합격’으로 바로 표시하고, 같은 기록이 다른 학교 기준으로는 몇 점인지도 나란히 보여 줍니다.",
    img: "/images/silgi/score.webp",
    w: 780,
    h: 1260,
    alt: "학생 상세 화면 — 측정 날짜 선택, 총점 93/100, 종목별 기록과 등급·점수 막대",
  },
  {
    icon: LineChart,
    label: "3 · 추이",
    title: "날짜별 기록이 쌓이면 추이가 그려집니다",
    body: "측정한 날짜마다 기록이 따로 저장되고, 종목별로 첫 기록에서 지금까지 얼마나 좋아졌는지 그래프로 보여 줍니다. 오래달리기는 몇 초 줄었는지, 윗몸일으키기는 몇 회 늘었는지, 만점선과 과락선까지 얼마 남았는지 한눈에 보입니다.",
    img: "/images/silgi/trend.webp",
    w: 780,
    h: 1500,
    alt: "기록 추이 화면 — 총점 87.5→93, 오래달리기 6분52초→6분11초 41초 단축 그래프와 만점선",
  },
]

const SAY = [
  "“김민수 팔굽혀펴기 45개” — 이름 · 종목 · 기록 (한 번에 “팔굽 45 윗몸 60”처럼 여러 종목도 됩니다)",
  "“이서연 오래달리기 육분 삼십초” — 시간은 ‘6분 30초’, ‘6:30’, 한글 숫자 모두",
  "종목을 먼저 고른 뒤 “김민수 45”, “이서연 38”, “3번 50” — 한 종목을 여러 학생 연달아",
  "“어제 오래달리기 6분 12초”, “12월 10일 윗몸 57” — 지난 날짜 기록",
  "육사 “상대악력 70.5”, “교차윗몸 60”, “왕복오래달리기 72”, “10미터 9초8”, “멀리뛰기 2미터 40”",
  "경찰대 “순환식 5분 5초”",
  "“취소” 방금 기록 되돌리기 · “저장” 바로 저장 · “그만” 듣기 끝",
]

const SCHOOLS_SCORING = [
  { name: "육군사관학교", slug: "army", body: "상대악력·교차윗몸일으키기·20m 왕복오래달리기·10m 왕복달리기·제자리멀리뛰기 5종목, 종목마다 10점에서 0.25점 간격. 전 종목 만점이면 총점에 가산점 1점이 붙고, 20m 왕복오래달리기 남 40회·여 18회 이하는 불합격입니다. 상대악력은 악력(kg)을 체중으로 나눈 값이라 학생 체중을 넣어 두면 “악력 49킬로”라고 말해도 %로 바꿔 줍니다." },
  { name: "해군사관학교", slug: "navy", body: "오래달리기 40점 + 윗몸일으키기 30점 + 팔굽혀펴기 30점 = 100점. 오래달리기는 1초 미만을 버리고 21등급, 윗몸·팔굽은 16등급입니다. 2027학년도부터 체력 가산점은 폐지됐습니다." },
  { name: "공군사관학교", slug: "airforce", body: "오래달리기 65점 + 윗몸일으키기 45점 + 팔굽혀펴기 40점 = 150점. 종목별 세부 배점표는 모집요강에 없고 공사 홈페이지에 따로 공지되므로, 이 앱은 공사 지망생의 기록과 과락(남 7분 32초·여 7분 30초 이상) 여부만 보여 줍니다." },
  { name: "국군간호사관학교", slug: "nursing", body: "오래달리기 20점 + 윗몸일으키기 15점 + 팔굽혀펴기 15점 = 50점. 오래달리기 남 7분 39초·여 7분 30초 이상은 불합격입니다." },
  { name: "경찰대학", slug: "police", body: "장애물 달리기·장벽·기구 당기기/밀기·72kg 더미 끌기·방아쇠 당기기로 이어지는 순환식 체력검사 한 종목. 5분 10초 이하면 50점 합격, 넘으면 불합격입니다." },
]

/** 2026-12-29 실측: 앱을 한 번 연 뒤 서버를 끄고 다시 열어 입력·채점·저장·재실행을 확인(Playwright, 컴퓨터).
 *  음성 인식 열은 caniuse.com 의 SpeechRecognition 지원표 기준. 다시 재면 버전과 날짜를 함께 고친다. */
const DEVICES = {
  head: ["브라우저", "인터넷 없이 기록·채점", "음성 인식 (인터넷 필요)", "홈 화면 설치"],
  rows: [
    ["크롬 · 엣지 (안드로이드·윈도우·맥)", "됨 — 크로미움 161에서 확인", "됨", "브라우저 메뉴 → 앱 설치"],
    ["삼성 인터넷", "크롬과 같은 엔진(크로미움). 따로 시험하지 않음", "됨", "브라우저 메뉴 → 홈 화면에 추가"],
    ["사파리 (아이폰·아이패드·맥)", "됨 — 웹킷 27.2에서 확인", "iOS 14.5, 맥 사파리 14.1 이상. 안 되면 키보드 받아쓰기", "공유 → 홈 화면에 추가"],
    ["파이어폭스", "됨 — 파이어폭스 162에서 확인", "버전에 따라 안 됨. 키보드로 입력", "기기에 따라 다름"],
  ],
  notes: [
    "2026년 12월 29일에 앱을 한 번 연 뒤 연결을 끊고 다시 열어, 기록 입력과 채점, 저장, 다시 열었을 때 기록이 남아 있는지 확인했습니다. 컴퓨터에서 브라우저 엔진별로 시험한 결과이며 휴대폰 기종별 시험은 아닙니다.",
    "처음 한 번은 인터넷에 연결된 상태로 열어야 합니다.",
    "사파리는 오래 쓰지 않은 사이트의 저장 내용을 지울 수 있으니 홈 화면에 추가해 쓰고, 중요한 기록은 백업 파일로 저장하세요.",
  ],
}

const FAQ = [
  { q: "돈을 내야 하나요?", a: "무료입니다. 로그인 없이도 쓸 수 있고, T스쿨 계정으로 로그인하면 내 계정 기록으로 따로 저장됩니다." },
  { q: "점수는 어떤 기준으로 계산하나요?", a: "육사·해사·국간사는 각 학교 2027학년도 모집요강의 체력검정 배점표 원문 그대로, 경찰대는 순환식 5분 10초 합격 기준으로 계산합니다. 공사는 종목별 배점이 요강에 없어 과락 여부만 판정합니다. 실제 판정은 각 학교가 합니다." },
  { q: "점수 계산은 얼마나 정확한가요?", a: "육사·해사·국간사 배점표의 점수와 기준 기록 579개를 2027학년도 모집요강 정리본과 하나씩 대조해 모두 일치하는 것을 확인했습니다(2026-12-29). 공사는 종목별 배점이 요강에 없어 과락 여부만, 경찰대는 순환식 합격·불합격만 보여 줍니다." },
  { q: "어떤 휴대폰과 브라우저에서 되나요?", a: "크롬, 엣지, 사파리, 파이어폭스에서 인터넷 없이 기록하고 채점할 수 있습니다. 2026년 12월 29일에 크로미움 161, 웹킷 27.2, 파이어폭스 162로 확인했습니다. 음성 인식은 크롬·엣지·삼성 인터넷과 iOS 14.5 이상 사파리에서 되고 인터넷이 필요합니다. 안 되는 기기에서는 키보드로 입력하면 똑같이 채점됩니다." },
  { q: "기록은 어디에 저장되나요?", a: "쓰는 휴대폰이나 PC의 브라우저 안에 저장되고, 로그인하면 계정별로 나뉘어 저장됩니다. 기기를 바꾸기 전에는 설정 → 백업 파일 저장으로 옮기세요. 엑셀로 여는 CSV 내보내기도 있습니다." },
  { q: "인터넷이 없는 운동장에서도 되나요?", a: "홈 화면에 설치하면 인터넷 없이도 열리고 기록·채점이 됩니다. 다만 안드로이드 크롬의 음성 인식은 구글 음성 서버를 쓰므로 인터넷이 필요합니다. 오프라인에서는 키보드로 입력하세요." },
  { q: "아이폰에서도 음성으로 되나요?", a: "iOS는 기기와 버전에 따라 웹 음성 인식이 다르게 동작합니다. 마이크 버튼이 안 되면 입력창을 누르고 키보드의 마이크(받아쓰기)로 말한 뒤 ‘입력’을 누르세요. 같은 문장 해석기가 똑같이 처리합니다." },
  { q: "선생님이 반 학생 전체를 잴 수 있나요?", a: "네. 처음 듣는 이름은 새 학생으로 추가되고, 종목을 정해 두면 “3번 50”처럼 번호로 연달아 받을 수 있습니다. ‘계속 듣기’를 켜면 손을 대지 않고 계속 받고, 날짜별 결과를 CSV로 내보낼 수 있습니다." },
]

export default function SilgiPage() {
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["체력검정 실기 기록", "/silgi"],
          ]),
          {
            "@type": "WebApplication",
            "@id": abs("/silgi#app"),
            name: "사관 실기 — 체력검정 음성 기록",
            applicationCategory: "EducationalApplication",
            operatingSystem: "Android, iOS, Windows, macOS (웹 앱)",
            browserRequirements: "크롬, 엣지, 사파리, 파이어폭스. 음성 인식은 크롬·엣지·삼성 인터넷, iOS 14.5 이상 사파리",
            url: abs(APP_HREF),
            description: DESC,
            inLanguage: "ko-KR",
            offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
            publisher: { "@id": abs("/#organization") },
          },
          faqPage(FAQ),
        )}
      />
      <Navigation />
      <main className="admission-redesign">
        <section className="border-b border-border bg-primary text-primary-foreground">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-20">
            <div>
              <p className="text-sm font-semibold opacity-80">사관학교 · 경찰대 체력검정 · 2027 모집요강 기준 · 무료</p>
              <h1 className="mt-4 text-4xl font-black leading-[1.1] tracking-tight md:text-5xl">
                체력검정,
                <br />
                말로 기록하고 점수까지.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed opacity-90">
                “김민수 팔굽혀펴기 45개.” 말하면 목표 학교 배점표로 등급·점수·과락을 계산해 날짜별로 저장하고, 기록이 얼마나 올랐는지 추이 그래프로 보여 줍니다.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={APP_HREF} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 font-bold text-primary">
                  실기 앱 열기 <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>
                <a href="#install" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/40 px-5 font-semibold">
                  <Download className="h-5 w-5" aria-hidden="true" /> 홈 화면에 설치
                </a>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm opacity-90">
                <li>· 육사 5종목 · 해사 · 공사 · 국간사 · 경찰대</li>
                <li>· 날짜별 기록 · 추이 그래프</li>
                <li>· T스쿨 로그인으로 내 기록</li>
              </ul>
            </div>
            <figure className="mx-auto w-full max-w-[300px]">
              <img src="/images/silgi/record.webp" alt={STEPS[0].alt} width={780} height={1560} className="w-full rounded-[28px] border-4 border-white/20 shadow-2xl" />
              <figcaption className="mt-3 text-center text-xs opacity-70">실제 앱 화면 · 예시 기록</figcaption>
            </figure>
          </div>
        </section>

        <Section id="how" title="이렇게 씁니다" lead="측정하면서 말하면 끝. 채점과 정리는 앱이 합니다.">
          <div className="grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <article key={s.title} className="flex flex-col gap-3">
                <p className="flex items-center gap-2 text-sm font-bold text-primary">
                  <s.icon className="h-4 w-4" aria-hidden="true" /> {s.label}
                </p>
                <h3 className="text-xl font-bold leading-snug text-foreground">{s.title}</h3>
                <p className="text-[15px] leading-relaxed text-muted-foreground">{s.body}</p>
                <figure className="mt-auto">
                  <img src={s.img} alt={s.alt} width={s.w} height={s.h} loading="lazy" className="w-full rounded-2xl border border-border" />
                  <figcaption className="mt-2 text-xs text-muted-foreground">실제 앱 화면 · 예시 기록</figcaption>
                </figure>
              </article>
            ))}
          </div>
        </Section>

        <Section id="schools" title="학교마다 종목도, 과락선도 다릅니다" lead="같은 1,500m라도 공사와 해사의 과락선은 47초 차이입니다. 목표 학교 기준으로 재야 의미가 있습니다." tone="muted">
          <Table data={FITNESS_COMPARE} />
          <SubHeading>앱이 학교별로 계산하는 방식</SubHeading>
          <div className="grid gap-4 md:grid-cols-2">
            {SCHOOLS_SCORING.map((s) => (
              <div key={s.slug} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="text-lg font-bold text-foreground">{s.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{s.body}</p>
                <Link href={`/admission/${s.slug}#fitness`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  {s.name} 체력검정 기준 보기 <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </Section>

        <Section id="say" title="이렇게 말하면 됩니다" lead="띄어쓰기·조사·한글 숫자가 섞여도 알아듣습니다. 이름이 조금 다르게 들려도 성이 같으면 명단의 학생으로 맞춥니다.">
          <Bullets items={SAY} />
        </Section>

        <Section id="trend" title="날짜별 기록과 추이" lead="체력은 한 번 재고 끝나는 시험이 아니라 몇 달 동안 올리는 기록입니다." tone="muted">
          <div className="space-y-4 text-[15px] leading-relaxed text-muted-foreground">
            <p>
              모든 기록은 측정한 날짜와 함께 저장됩니다. 측정 화면의 측정일을 바꾸거나 “어제”, “12월 10일”처럼 날짜를 붙여 말하면 지난 날의 기록도 넣을 수 있습니다. 같은 날 같은 종목을 여러 번 쟀다면 마지막 기록을 그날 점수로 씁니다.
            </p>
            <p>
              학생 화면에서는 날짜마다 총점과 종목별 등급을 다시 볼 수 있고, ‘기록 추이’에서 종목별 그래프가 그려집니다. 그래프는 오래달리기처럼 시간이 짧을수록 좋은 종목도 위로 갈수록 좋은 기록이 되게 뒤집어 그리고, 만점선과 과락선을 점선으로 함께 표시합니다. 학생 목록에는 지난번 측정보다 총점이 몇 점 올랐는지가 붙습니다.
            </p>
          </div>
        </Section>

        <Section id="login" title="T스쿨 로그인으로 내 기록" lead="T사관 사이트와 같은 T스쿨 계정을 씁니다. 사이트에 로그인해 두었다면 앱에서도 그대로 로그인돼 있습니다.">
          <Bullets
            items={[
              "로그인하면 기록이 계정별로 따로 저장됩니다. 한 기기를 여러 명이 써도 섞이지 않습니다.",
              "처음 로그인하면 목표 학교와 성별만 고르면 됩니다. 그다음부터는 이름 없이 “윗몸일으키기 60개”만 말해도 내 기록이 됩니다.",
              "로그인 전에 남긴 기록이 있으면 내 계정으로 합칠지 물어봅니다.",
              "기록은 지금 쓰는 기기에 저장됩니다. 다른 기기로 옮길 때는 설정의 백업 파일을 쓰세요.",
            ]}
          />
        </Section>

        <Section id="install" title="홈 화면에 설치하기" lead="앱스토어 없이 이 사이트에서 바로 설치합니다. 설치하면 아이콘을 눌러 바로 열리고, 인터넷이 없어도 기록됩니다." tone="muted">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="flex items-center gap-2 text-lg font-bold text-foreground"><Smartphone className="h-5 w-5 text-primary" aria-hidden="true" /> 안드로이드 · PC (크롬·엣지·삼성 인터넷)</h3>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-muted-foreground">
                <li><a href={APP_HREF} className="font-semibold text-primary underline">실기 앱</a>을 엽니다.</li>
                <li>오른쪽 위 설정(톱니바퀴) → <b>홈 화면에 설치</b>를 누르거나, 브라우저 메뉴(⋮)에서 <b>앱 설치</b>를 고릅니다.</li>
                <li>홈 화면에 생긴 거북쌤 아이콘으로 엽니다.</li>
              </ol>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="flex items-center gap-2 text-lg font-bold text-foreground"><Smartphone className="h-5 w-5 text-primary" aria-hidden="true" /> 아이폰 · 아이패드 (Safari)</h3>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-muted-foreground">
                <li>Safari로 <a href={APP_HREF} className="font-semibold text-primary underline">실기 앱</a>을 엽니다.</li>
                <li>아래쪽 <b>공유</b> 버튼 → <b>홈 화면에 추가</b>를 누릅니다.</li>
                <li>설치한 앱에서 T스쿨 로그인을 한 번 더 해 주세요(아이폰은 홈 화면 앱의 저장 공간이 Safari와 따로입니다).</li>
              </ol>
            </div>
          </div>
          <AlertBox tone="info" title="음성 인식이 안 되는 기기에서는 입력창의 키보드 마이크(받아쓰기)로 말하면 똑같이 저장됩니다." />
        </Section>

        <Section id="devices" title="되는 기기와 브라우저" lead="인터넷 없이도 기록과 채점이 됩니다. 음성 인식만 인터넷이 필요합니다.">
          <Table data={DEVICES} />
        </Section>

        <Section id="teacher" title="사관반·선생님이 쓸 때" lead="한 반을 한꺼번에 재는 측정일에 맞춰 만들었습니다." tone="muted">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { t: "번호로 연달아", b: "종목을 ‘팔굽혀펴기’로 정해 두고 “1번 45”, “2번 38”, “3번 50”. 이름 대신 번호로 받습니다." },
              { t: "손 안 대고 계속", b: "‘계속 듣기’를 켜면 화면이 꺼지지 않고 다음 학생 기록을 계속 받습니다. 알아들은 내용을 소리로 읽어 줍니다." },
              { t: "엑셀로 정리", b: "날짜별 CSV를 내려받으면 측정일·이름·학교·종목·기록·등급·점수·판정이 한 줄씩 들어 있습니다." },
            ].map((x) => (
              <div key={x.t} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="flex items-center gap-2 text-lg font-bold text-foreground"><Users className="h-5 w-5 text-primary" aria-hidden="true" /> {x.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{x.b}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="faq" title="자주 묻는 질문">
          <FaqList items={FAQ} />
          <p className="text-xs text-muted-foreground">
            기준: 육사·해사·공사·국간사·경찰대 2027학년도 모집요강 (자료 확인 {UPDATED}). 앱의 점수는 연습용 참고값이며 실제 판정은 각 학교가 합니다.
          </p>
        </Section>

        <section className="guide-cta">
          <div className="guide-cta-inner">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">오늘 잰 기록부터 넣어 보세요</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              첫 기록이 있어야 다음 달에 얼마나 올랐는지 보입니다. 체력 준비까지 멘토가 함께 보는 <Link href="/mentoring" className="font-semibold text-primary underline">합격생 1:1 멘토링</Link>도 있습니다.
            </p>
            <a href={APP_HREF} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-6 font-bold text-primary-foreground">
              실기 앱 열기 <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>
    </>
  )
}
