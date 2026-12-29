import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ClipboardCheck, FileText, ListChecks, Mic, ShieldCheck, Snowflake, Swords, Target, Trophy, Users } from "lucide-react"
import Navigation from "@/components/navigation"
import { SCHOOL_LIST } from "@/lib/admission"
import { abs } from "@/lib/seo"
import { BAN_STARTS_TEXT, ENTITY_SENTENCE, FREE_MOCKS, TEAM } from "@/lib/about"
import { TeacherStrip } from "@/components/teacher-cards"

export const metadata: Metadata = {
  // title·description 은 캠페인이 바뀌어도 "T사관이 무엇인가"(엔티티 문장)를 유지한다 — AI 검색이 홈을 대표 설명으로 쓴다.
  title: "T사관 — 사관학교·경찰대 준비 플랫폼 | 1차 기출 채점·모의고사·사관반·합격생 멘토링",
  description: `${ENTITY_SENTENCE} 2028 겨울방학 사관반 ${BAN_STARTS_TEXT}.`,
  alternates: { canonical: abs("/") },
  openGraph: {
    url: abs("/"),
    title: "T사관 — 2028 사관반 12월 28일 개강 | 사관학교·경찰대 준비",
    description:
      "육사·해사·공사·국간사·경찰대반. 매일 학습 경쟁, 멘토 플래너 검사, 사관 모의고사, 생기부 관리.",
  },
}

const SCHOOL_CODES: Record<string, string> = { army: "KMA", navy: "KNA", airforce: "KAFA", nursing: "AFNA", police: "KNPU" }
const tools = [
  { icon: BookOpen, label: "모의고사", title: "실전처럼 풀고, 정확하게 점검", body: "기출과 T사관 모의고사로 시험에 익숙해지세요.", href: "/mock", action: "모의고사 시작" },
  { icon: Target, label: "1차 합불예측", title: "내 점수에서 다음 목표까지", body: "가채점 점수를 표준점수로 바꾸고 제출자 가운데 위치를 확인하세요.", href: "/1cha", action: "내 성적 확인" },
  { icon: CalendarDays, label: "학습관리", title: "오늘의 공부를 내일의 실력으로", body: "플래너와 오답 정리로 나만의 공부 흐름을 만드세요.", href: "/planner", action: "플래너 열기" },
]
const BAN_HREF = "/promo/ban"
const BANS = [
  { name: "육사반", school: "육군사관학교" },
  { name: "해사반", school: "해군사관학교" },
  { name: "공사반", school: "공군사관학교" },
  { name: "국간사반", school: "국군간호사관학교" },
  { name: "경찰대반", school: "경찰대학" },
]
const BAN_PILLARS = [
  { icon: Swords, label: "매일 · 학습 관리", title: "같은 학교 준비생끼리 매일 겨룹니다", body: "매일 아침 플랜을 올리고 끝낸 분량을 기록합니다. 반 친구들의 학습량이 서로 보여 방학에도 긴장이 풀리지 않습니다." },
  { icon: ClipboardCheck, label: "주 1회 · 멘토", title: "멘토 선생님이 플래너를 검사합니다", body: "겨울방학 계획을 멘토와 함께 세우고, 매주 계획과 실제를 확인해 밀린 분량과 다음 주 계획을 정리합니다." },
  { icon: Trophy, label: "월 1회 · 모의고사 의무", title: "한 달에 한 번, 모의고사는 꼭 봅니다", body: "사관학교 1차와 같은 국어·영어·수학 모의고사를 매달 반드시 응시하고 반 안에서 점수를 비교합니다. 체력 실기 기록도 실기 앱으로 남겨 서로 비교합니다." },
  { icon: FileText, label: "방학 내내 · 생기부", title: "지원 학교에 맞춰 생기부를 관리합니다", body: "사관학교·경찰대도 학생부를 봅니다. 멘토 선생님이 지원 학교 기준으로 채울 부분을 점검하고 3학년 1학기로 연결합니다." },
]
const BAN_FLOW = [
  { when: "지금", title: "사관반 신청", body: "목표 학교 반을 고릅니다." },
  { when: "12/28 · 1/4", title: "개강 · 겨울방학 계획 수립", body: "멘토와 방학 전체 분량을 정합니다." },
  { when: "겨울방학", title: "매일 경쟁 · 주간 검사", body: "플랜 → 기록 → 비교 → 주 1회 검사." },
  { when: "매월", title: "사관 모의고사 (의무)", body: "한 달에 한 번 1차 형식 시험으로 점수 확인." },
  { when: "봄 → 1차", title: "원서접수 · 1차 시험", body: "경찰대 5월, 사관 6월 접수(2027 기준)." },
]

export default function HomePage() {
  return <><Navigation /><main className="home-redesign">
    <section className="home-hero">
      <div className="home-hero-copy">
        <p className="eyebrow"><span />2028학년도 사관학교 · 경찰대 · 사관반 12/28 · 1/4 개강</p>
        <h1>2028 사관반,<br /><em>이번 겨울방학부터</em> 시작합니다.</h1>
        <p className="home-lead">육사·해사·공사·국간사·경찰대반으로 나눠 같은 목표의 친구들과 매일 학습량을 겨룹니다.<br className="hidden sm:block" /> 멘토 선생님이 겨울방학 계획과 플래너, 모의고사, 생기부까지 함께 관리합니다.</p>
        <div className="home-actions"><Link className="solid-link" href={BAN_HREF}>사관반 모집 안내 <ArrowRight size={18} /></Link><Link className="quiet-link" href="/promo/start">먼저 모의 1회 무료로 풀어보기 <ArrowUpRight size={17} /></Link></div>
        <div className="home-assurances"><span><Check size={15} />매일 학습 경쟁</span><span><Check size={15} />주 1회 멘토 플래너 검사</span><span><Check size={15} />사관 모의고사</span><span><Check size={15} />생기부 관리</span></div>
      </div>
      <div className="hero-stage">
        <img className="hero-stage-mascot" src="/mascot/hero-salute.webp" alt="전투복을 입고 경례하는 T사관 거북쌤" width={657} height={1100} />
        <p className="hero-stage-tag"><Snowflake size={15} />충성! 겨울방학 사관반에서 만나요</p>
      </div>
    </section>
    <section className="home-tools" id="free-mock" aria-label="무료 모의고사">
      <div className="section-heading"><div><p className="eyebrow">FREE · 2028 사관학교 모의고사</p><h2>1·2·3회, 세 번 무료로 봅니다.</h2></div><p>매달 넷째 주 토요일. 풀고 답만 입력하면 바로 채점되고,<br />오답과 분석이 T사관에 쌓입니다.</p></div>
      <div className="tool-grid">{FREE_MOCKS.map(m => <Link key={m.round} href="/promo/mock" className="home-tool"><div className="tool-top"><span><CalendarDays size={24} /></span><ArrowUpRight size={19} /></div><p className="tool-label">{m.round}회 · 무료</p><h3>{m.text}</h3><p>국어·영어·수학 · 수학은 2028 범위 30문항</p></Link>)}</div>
    </section>
    <section className="home-tools" id="team" aria-label="운영진과 강사진">
      <div className="section-heading"><div><p className="eyebrow">WHO WE ARE · 운영진과 강사진</p><h2>20년 사관학교 입시 학원의 경험이 함께합니다.</h2></div><p>아이엔지 사관학원 원장과 사관 수업 7~8년 국영수 강사진,<br />육·해·공사 출신 면접 선생님, 합격생 멘토가 봅니다.</p></div>
      <div className="tool-grid home-ban-grid">{TEAM.map(m => <Link key={m.role} href="/about" className="home-tool"><div className="tool-top"><span><Users size={24} /></span><ArrowUpRight size={19} /></div><p className="tool-label">{m.role}</p><h3>{m.who}</h3><p>{m.detail}</p></Link>)}</div>
      <TeacherStrip />
    </section>
    <section className="home-tools home-ban" id="ban">
      <div className="section-heading"><div><p className="eyebrow">WHAT WE DO · 겨울방학 사관반</p><h2>사관반에서 하는 4가지</h2></div><p>혼자 하는 방학 계획은 일주일을 못 갑니다.<br />반과 멘토가 끝까지 붙잡습니다.</p></div>
      <div className="tool-grid home-ban-grid">{BAN_PILLARS.map(t => <Link key={t.title} href={BAN_HREF} className="home-tool"><div className="tool-top"><span><t.icon size={24} /></span><ArrowUpRight size={19} /></div><p className="tool-label">{t.label}</p><h3>{t.title}</h3><p>{t.body}</p></Link>)}</div>
      <div className="home-ban-classes">
        <p>모집 반</p>
        <ul>{BANS.map(b => <li key={b.name}><b>{b.name}</b><span>{b.school}</span></li>)}</ul>
        <Link className="solid-link" href={BAN_HREF}>내 학교 반 신청 안내 <ArrowRight size={18} /></Link>
      </div>
      <ol className="home-ban-flow">{BAN_FLOW.map((f, i) => <li key={f.title} className={i === 0 ? "now" : ""}><span>{f.when}</span><b>{f.title}</b><small>{f.body}</small></li>)}</ol>
    </section>
    <section className="home-goal">
      <div className="goal-board goal-board-wide">
        <div className="goal-board-intro"><div className="goal-board-top"><span>YOUR NEXT CHAPTER</span><ShieldCheck size={22} /></div>
        <h2>어떤 미래를<br />준비하고 있나요?</h2><p>목표 학교의 모집요강부터 확인해 보세요.</p></div>
        <div className="goal-schools">{SCHOOL_LIST.map((s, i) => <Link href={`/admission/${s.slug}`} key={s.slug}><span className="goal-index">0{i + 1}</span><span>{s.name}</span><ArrowUpRight size={17} /></Link>)}</div>
        <div className="goal-board-bottom"><span className="status-dot" />2027학년도 전형안내</div>
        <img className="goal-mascot" src="/mascot/guide.webp" alt="" width={343} height={489} />
      </div>
    </section>
    <section className="home-uniforms" aria-label="T사관 마스코트 — 육군·공군·해군 제복">
      <div className="home-uniforms-frame">
        <img src="/mascot/uniforms-trio.webp" alt="육군·공군·해군 제복을 입고 경례하는 T사관 거북이 마스코트" width={1600} height={938} />
        <div className="home-uniforms-copy"><p className="eyebrow"><span />THE UNIFORM YOU WANT</p><h2>입고 싶은 제복이<br />정해졌나요?</h2></div>
        <ul className="home-uniforms-labels"><li>육군</li><li>공군</li><li>해군</li></ul>
      </div>
    </section>
    <section className="home-tools"><div className="section-heading"><div><p className="eyebrow">TOOLS · 사관반이 쓰는 도구</p><h2>지금 바로 써 볼 수 있습니다.</h2></div><p>사관반 학생들이 매일 쓰는 모의고사·채점·플래너를<br />로그인만 하면 먼저 써 볼 수 있습니다.</p></div>
      <div className="tool-grid">{tools.map(t => <Link key={t.href} href={t.href} className="home-tool"><div className="tool-top"><span><t.icon size={24} /></span><ArrowUpRight size={19} /></div><p className="tool-label">{t.label}</p><h3>{t.title}</h3><p>{t.body}</p><strong>{t.action}<ArrowRight size={16} /></strong></Link>)}</div>
    </section>
    <section className="home-tools" id="silgi" aria-label="체력검정 실기 기록 앱">
      <div className="section-heading"><div><p className="eyebrow">NEW · 체력검정 실기 기록 앱</p><h2>체력검정, 말로 기록하고 점수까지.</h2></div><p>“김민수 팔굽혀펴기 45개.” 말하면 목표 학교 배점표로<br />등급·점수·과락을 계산하고 날짜별 추이를 그립니다.</p></div>
      <div className="grid items-center gap-8 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <ul className="space-y-3 text-[15px] leading-relaxed">
            {[
              ["육사 5종목 · 해사 · 공사 · 국간사 · 경찰대", "학교마다 다른 종목과 2027 요강 배점표·과락선으로 바로 채점합니다."],
              ["날짜별 기록과 추이 그래프", "오래달리기가 몇 초 줄었는지, 만점선까지 얼마 남았는지 한눈에 봅니다."],
              ["T스쿨 로그인으로 내 기록", "이름 없이 “윗몸일으키기 60개”만 말해도 내 기록으로 쌓입니다."],
              ["홈 화면에 설치 · 무료", "앱스토어 없이 이 사이트에서 설치하고, 운동장에서 인터넷 없이도 기록합니다."],
            ].map(([t, b]) => <li key={t} className="flex gap-3"><Mic size={20} className="mt-1 shrink-0 text-primary" aria-hidden="true" /><span><b className="text-foreground">{t}</b><br /><span className="text-muted-foreground">{b}</span></span></li>)}
          </ul>
          <div className="home-actions mt-7"><a className="solid-link" href="/silgi/app">실기 앱 열기 <ArrowRight size={18} /></a><Link className="quiet-link" href="/silgi">사용법·학교별 기준 보기 <ArrowUpRight size={17} /></Link></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <img src="/images/silgi/record.webp" alt="사관 실기 측정 화면 — 말한 기록을 등급·점수로 확인하는 카드" width={780} height={1560} loading="lazy" className="w-full rounded-3xl border border-border shadow-lg" />
          <img src="/images/silgi/trend.webp" alt="사관 실기 기록 추이 화면 — 총점과 오래달리기 기록이 날짜별로 좋아지는 그래프" width={780} height={1500} loading="lazy" className="mt-10 w-full rounded-3xl border border-border shadow-lg" />
          <p className="col-span-2 text-center text-xs text-muted-foreground">실제 앱 화면 · 예시 기록</p>
        </div>
      </div>
    </section>
    <section id="schools" className="home-school-section"><div className="section-heading"><div><p className="eyebrow">FIND YOUR SCHOOL</p><h2>같은 꿈, 다른 준비.</h2></div><Link href="/admission">5개 학교 비교하기 <ArrowUpRight size={17} /></Link></div>
      <div className="school-grid">{SCHOOL_LIST.map((s,i) => <article key={s.slug} className="school-card" data-school={s.slug}><img className="school-card-photo" src={`/schools/${s.slug}.webp`} alt={`${s.name} 전경`} width={640} height={400} loading="lazy" /><div className="school-card-top"><span className="school-code">{SCHOOL_CODES[s.slug]}</span><span>0{i+1}</span></div><h3>{s.name}</h3><p>{s.quotaTotal}</p><div className="school-card-detail">{s.distinctive}</div><div className="school-card-links"><Link href={`/admission/${s.slug}`}>전형안내 <ArrowUpRight size={15} /></Link><Link href={`/class/${s.slug}`}>{s.short}반 보기</Link></div></article>)}</div>
    </section>
    <section className="home-next"><div className="home-next-heading"><img className="home-next-photo" src="/mascot/salute-officer.webp" alt="정복을 입고 경례하는 T사관 거북이 마스코트" width={1000} height={570} loading="lazy" /><p className="eyebrow">BEYOND THE FIRST EXAM</p><h2>필기 다음의 준비도,<br />함께 이어갑니다.</h2><p>학생부부터 면접까지 목표에 맞게 준비하세요.</p></div><div className="home-next-links">{[{title:"학생부 관리",desc:"학교생활과 진로의 흐름을 정리하세요.",href:"/sanggibu"},{title:"멘토링",desc:"목표 학교를 향한 준비를 상담하세요.",href:"/mentoring"},{title:"2차 면접 준비",desc:"지원 동기부터 나만의 답변까지.",href:"/interview"}].map(x=><Link href={x.href} key={x.href}><div><h3>{x.title}</h3><p>{x.desc}</p></div><ArrowUpRight size={22}/></Link>)}</div></section>
    <section className="home-closing"><img className="home-closing-mascot" src="/mascot/field-sticker.webp" alt="전투복 차림의 T사관 거북쌤" width={451} height={700} loading="lazy" /><h2>목표 학교가 정해졌다면, 겨울방학은 사관반에서.</h2><Link className="solid-link" href={BAN_HREF}>사관반 모집 안내 보기 <ArrowRight size={18}/></Link></section>
  </main></>
}
