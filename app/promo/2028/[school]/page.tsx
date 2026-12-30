import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarRange,
  Check,
  ClipboardCheck,
  FileText,
  Flag,
  Info,
  ListChecks,
  ShieldCheck,
  Swords,
  Target,
  Timer,
} from "lucide-react"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import { ADMISSION_UPDATED, DISCLAIMER, SCHOOL_LIST, getSchool } from "@/lib/admission"
import type { AdmissionSchool } from "@/lib/admission"
import { PROMO_2028, PROMO_2028_SLUGS, WINTER_CLASS, Y2028_STATUS } from "@/lib/promo-2028"
import "../y2028.css"

/*
 * /promo/2028/[school] — 학교별 2028학년도 대비 종합 랜딩 (2026-12-29)
 *
 * 문구 원칙
 * - 전형 숫자는 전부 lib/admission(각 학교 2027학년도 모집요강 원문)에서 읽는다. 이 파일에 숫자를 쓰지 않는다.
 * - 2028학년도 시행계획은 5개 기관 모두 미공개다(2026-12-29 확인). 확정분은 경찰대 학생부 5등급제 한 건뿐.
 * - 홍보는 실제로 작동하는 기능만: 1차 기출 OMR 채점, T사관 모의고사(1회 무료), 성적 분석, 1차 환산점수 계산기.
 *   플래너·생기부 AI 진단은 "준비 중"으로 표기한다. 합격선 자료가 없으므로 "합격 판정"이라고 쓰지 않는다.
 * - 사관반 비용·개강일은 lib/promo-2028.ts 의 WINTER_CLASS 한 곳에서만 고친다.
 */

export function generateStaticParams() {
  return PROMO_2028_SLUGS.map((school) => ({ school }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ school: string }>
}): Promise<Metadata> {
  const { school } = await params
  const s = getSchool(school)
  if (!s || !PROMO_2028[s.slug]) return {}

  const path = `/promo/2028/${s.slug}`
  const title = `2028 ${s.name} 준비 — 겨울방학부터 1차까지 | T사관`
  const description = `2028학년도 ${s.name} 준비를 겨울방학부터 시작하는 방법. ${PROMO_2028[s.slug].tagline} 2027학년도 요강 기준 핵심 수치, 1차까지의 로드맵, 기출 자동채점·전용 모의고사·${PROMO_2028[s.slug].classLabel}을 한 페이지에 정리했습니다.`

  return {
    title,
    description,
    alternates: { canonical: abs(path) },
    openGraph: { url: abs(path), title, description },
  }
}

/** 2028학년도 전형 일정은 미공개다. 단계 이름과 할 일만 적고 날짜는 2027학년도 기준이라고 밝힌다. */
type Step = { when: string; title: string; body: string; now?: boolean }

function roadmap(s: AdmissionSchool): Step[] {
  const applyStep =
    s.slug === "police"
      ? {
          when: "봄 (2027년 예상)",
          title: "원서접수 — 가장 먼저 온다",
          body: `경찰대는 2027학년도에 5월에 접수를 마감했습니다(${s.applyPeriod}). 사관학교 접수가 열리기 전에 끝나므로, 쓸지 말지를 봄에 정해 둬야 합니다.`,
        }
      : {
          when: "초여름 (2027년 예상)",
          title: "원서접수",
          body: `2027학년도에는 ${s.applyPeriod} 였습니다. 사관학교 4곳이 같은 기간에 접수하고, 1차는 한 곳만 응시할 수 있습니다.`,
        }

  return [
    {
      when: "지금 · 겨울방학",
      title: "1차 국·영·수와 생기부를 동시에 잡는다",
      body: "2028학년도 시행계획이 나오기 전이지만, 1차 필기 과목과 학생부 반영은 해마다 유지돼 온 틀입니다. 지금 미루면 3학년 1학기에 둘 다 밀립니다.",
      now: true,
    },
    {
      when: "3월 ~ 5월",
      title: "시행계획 확인 · 3학년 1학기 내신",
      body: "2028학년도 시행계획이 공고되면 모집인원·배점·내신 환산표부터 확인합니다. 학생부는 3학년 1학기까지 반영되므로 이 학기가 마지막 기회입니다.",
    },
    applyStep,
    {
      when: "8월 첫 주 (2027년 예상)",
      title: "1차 필기",
      body: `2027학년도에는 ${s.examDate}에 육사·해사·공사·국간사·경찰대가 같은 날 1차를 치렀습니다. 하루에 한 곳만 응시할 수 있습니다.`,
    },
    {
      when: "9월 ~ 10월",
      title: "2차 시험 — 체력·신체검사·면접",
      body: `${s.short}의 체력 기준은 「${s.fitness.cutoff}」입니다. 1차 발표 후에 준비를 시작하면 늦는 항목이라 겨울에 미리 올려 둡니다.`,
    },
    {
      when: "11월 ~ 12월",
      title: "수능 · 최종 선발",
      body: "우선선발에서 떨어져도 종합선발에서 수능으로 다시 겨룹니다. 2028학년도 수능은 선택과목 없는 통합형으로 치릅니다.",
    },
  ]
}

type UseItem = {
  icon: typeof ClipboardCheck
  title: string
  body: string
  href?: string
  label?: string
  soon?: boolean
}

const USES: UseItem[] = [
  {
    icon: ClipboardCheck,
    title: "1차 기출 자동채점",
    body: "사관학교 공통 1차 기출 2022~2026학년도 5개년을 실제 정답표·배점표로 채점합니다. OMR에 답만 옮기면 과목별 점수가 바로 나옵니다.",
    href: "/mock/past",
    label: "기출 풀어 보기",
  },
  {
    icon: Target,
    title: WINTER_CLASS.mockTitle,
    body: `1차 시험 형식의 국어·영어·수학을 매달 넷째 주 토요일에 봅니다(${WINTER_CLASS.mockDates}). 세 번 모두 무료이고, 자동 채점 점수와 응시자 중 순위를 받습니다.`,
    href: "/promo/mock",
    label: "무료 모의고사 안내",
  },
  {
    icon: Timer,
    title: "1차 환산점수 계산기",
    body: "가채점 원점수를 넣으면 표준점수로 환산해 내 위치를 보여 줍니다. 합격선 자료는 아직 모으는 중이라 합불 판정은 하지 않습니다.",
    href: "/1cha",
    label: "환산점수 확인",
  },
  {
    icon: FileText,
    title: "학교별 전형 안내",
    body: "2027학년도 모집요강 원문을 기준으로 일정·정원·배점·내신 환산표·체력 과락선·신체검사까지 정리해 두었습니다. 요강에 없는 값은 없다고 적습니다.",
    href: "/admission",
    label: "5개 기관 비교",
  },
  {
    icon: Timer,
    title: "체력 실기 기록 앱",
    body: "오래달리기·윗몸일으키기 같은 종목 기록을 음성으로 남기고 배점표로 바로 환산합니다. 인터넷 없이도 입력·채점이 됩니다.",
    href: "/silgi",
    label: "실기 앱 보기",
  },
  {
    icon: FileText,
    title: "학년도별 입시 결과",
    body: "2027·2026·2025학년도 선발 결과를 학교별로 정리했습니다. 출처와 확인일을 함께 적어 둡니다.",
    href: "/admission/results",
    label: "입시 결과 보기",
  },
  {
    icon: ListChecks,
    title: "스터디플래너",
    body: "반 안에서 매일 플랜을 세우고 서로 비교하는 화면을 준비하고 있습니다. 겨울방학 플랜 기능이 먼저 열립니다.",
    soon: true,
  },
  {
    icon: ShieldCheck,
    title: "생기부 AI 진단",
    body: "학생부를 올리면 지원 학교 기준으로 비는 부분을 짚어 주는 기능을 준비하고 있습니다. 지금은 멘토 선생님이 직접 봐 드립니다.",
    soon: true,
  },
]

function commonFaq(s: AdmissionSchool) {
  const p = PROMO_2028[s.slug]
  return [
    {
      q: `2028학년도 ${s.name} 모집요강은 언제 나오나요?`,
      a:
        `${Y2028_STATUS.checkedAt} 기준으로 아직 공고되지 않았습니다. 사관학교·경찰대는 통상 입학 전년도 봄에 시행계획을 올립니다(육사 2027학년도분은 2025년 3월 공고). 공고되는 대로 이 페이지와 학교별 전형 안내에 반영합니다.` +
        (s.y2028.confirmed.length > 0
          ? ` 다만 ${s.short}는 2027학년도 요강에 2028학년도 변경사항을 미리 고지해 둔 항목이 있습니다. 위 「확정 고지」를 확인하세요.`
          : ""),
    },
    {
      q: "시행계획이 안 나왔는데 지금 준비해도 되나요?",
      a: "1차 필기 과목(국어·영어·수학)과 8월 첫 주 시험이라는 틀은 여러 해 유지돼 왔습니다. 바뀔 수 있는 것은 모집인원·배점·내신 환산표 쪽이고, 겨울방학에 할 공부는 그것과 무관합니다. 다만 2028학년도부터 내신이 5등급제로, 수능이 통합형으로 바뀌므로 환산표는 그대로일 거라고 가정하지 마세요.",
    },
    {
      q: "사관학교가 통합되면 2028학년도 입시도 바뀌나요?",
      a: Y2028_STATUS.integration + " 그래서 T사관의 반도 2028학년도까지는 학교별로 운영합니다.",
    },
    {
      q: `${p.classLabel}은 무엇을 하나요?`,
      a: `${s.name}를 준비하는 학생들이 한 반에 모입니다. 멘토 선생님과 방학 계획을 세우고, 매일 플랜을 올리고, 반 안에서 서로 비교하며, 주 1회 플래너를 검사받습니다. 방학 중에는 사관학교 1차 형식 시험을 치르고 점수를 겨룹니다. 생기부도 멘토 선생님이 함께 점검합니다.`,
    },
  ]
}

export default async function Promo2028SchoolPage({
  params,
}: {
  params: Promise<{ school: string }>
}) {
  const { school } = await params
  const s = getSchool(school)
  const p = s ? PROMO_2028[s.slug] : undefined
  if (!s || !p) notFound()

  const faq = [...commonFaq(s), ...p.faq]
  const steps = roadmap(s)
  const confirmed = s.y2028.confirmed
  const classMeta: [string, string][] = (
    [
      ["반", p.classLabel],
      ["대상", `2028학년도 ${s.name} 준비생`],
      ["비용", WINTER_CLASS.fee],
      ["개강", WINTER_CLASS.openings],
      ["모의고사", WINTER_CLASS.mockTitle],
      ["관리", "멘토 선생님 · 주 1회 플래너 검사"],
    ] as [string, string][]
  ).filter(([, v]) => v)

  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["T사관 서비스 소개", "/promo"],
            ["2028 학교별 준비", "/promo/2028"],
            [`${s.short} 2028 준비`, `/promo/2028/${s.slug}`],
          ]),
          faqPage(faq),
        )}
      />
      <main>
        {/* ===== HERO ===== */}
        <section className="pm-hero">
          <div>
            <p className="eyebrow">
              <span />
              2028학년도 대비 · {s.name}
            </p>
            <h1>
              {s.short} 준비,
              <br />
              <em>이번 겨울방학에 갈립니다.</em>
            </h1>
            <p className="pm-hero-lead">{p.tagline}</p>
            <div className="pm-actions">
              <a className="solid-link" href="/mentoring" data-tskool-consult="expert">
                {p.classLabel} 상담하기 <ArrowRight size={18} />
              </a>
              <Link className="quiet-link" href={`/admission/${s.slug}`}>
                {s.short} 전형 자세히 <ArrowUpRight size={17} />
              </Link>
            </div>
            <div className="pm-proof">
              <div>
                <b>{s.quotaTotal.split(" ")[0]}</b>
                <span>2027학년도 모집정원</span>
              </div>
              <div>
                <b>{s.examDate}</b>
                <span>2027학년도 1차 필기 — 5개 기관 동시</span>
              </div>
              <div>
                <b>미공개</b>
                <span>2028학년도 시행계획 ({Y2028_STATUS.checkedAt} 확인)</span>
              </div>
            </div>
          </div>

          <div className="pms-ticket" aria-label={`${s.short} 2027학년도 요강 핵심`}>
            <div className="pms-ticket-top">
              <span>{s.cohort.endsWith("기") ? `${s.cohort} · 2027학년도 기준` : "2027학년도 기준"}</span>
              <Flag size={18} />
            </div>
            <h2>{s.short}, 숫자로 먼저</h2>
            <p className="pms-ticket-sub">2028학년도 요강이 나오기 전까지 유일한 공식 기준입니다</p>
            <dl>
              {s.keyFacts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <Link className="pms-ticket-cta" href={`/admission/${s.slug}`}>
              요강 원문 기준 전형 안내 <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* ===== 다른 학교로 ===== */}
        <section className="pm-section">
          <div className="pm-wrap">
            <div className="y28-schools">
              {SCHOOL_LIST.map((o) => (
                <Link
                  key={o.slug}
                  href={`/promo/2028/${o.slug}`}
                  aria-current={o.slug === s.slug ? "page" : undefined}
                >
                  {o.icon} {o.short} 2028
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ===== 2028 현재 상황 ===== */}
        <section id="status" className="pm-section">
          <div className="pm-wrap">
            <div className="pm-head-row">
              <div>
                <p className="eyebrow">
                  <span />
                  2028 STATUS
                </p>
                <h2 className="pm-h2">2028학년도, 지금 확정된 것과 아닌 것</h2>
                <p className="pm-lead">
                  확정되지 않은 것을 확정된 것처럼 적지 않습니다. 아래는 {Y2028_STATUS.checkedAt} 기준으로 각 학교가 공표한
                  문서에서 확인되는 내용입니다.
                </p>
              </div>
            </div>

            <div className="y28-status">
              <h3>
                <AlertTriangle size={18} color="#a56850" />
                {Y2028_STATUS.headline}
              </h3>
              <p>{Y2028_STATUS.body}</p>
              <p>{Y2028_STATUS.integration}</p>
              <div className="y28-badges">
                {confirmed.length > 0 ? (
                  <span className="y28-badge fixed">
                    <Check size={13} /> {s.short} 확정 고지 {confirmed.length}건
                  </span>
                ) : (
                  <span className="y28-badge">{s.short} 요강에 2028 언급 없음</span>
                )}
                <span className="y28-badge">내신 5등급제 전환</span>
                <span className="y28-badge">통합형 수능 첫 해</span>
              </div>
            </div>

            {confirmed.length > 0 && (
              <div className="y28-status" style={{ marginTop: 14, borderColor: "rgba(21,128,61,0.3)", background: "rgba(21,128,61,0.05)" }}>
                <h3>
                  <Check size={18} color="#15803d" />
                  {s.short} — 2028학년도 확정 고지
                </h3>
                <ul>
                  {confirmed.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="y28-status" style={{ marginTop: 14, borderColor: "rgba(28,52,75,0.16)", background: "rgba(28,52,75,0.04)" }}>
              <h3>
                <Info size={18} color="#1c344b" />
                시행계획이 나오면 가장 먼저 볼 것
              </h3>
              <ul>
                {[...s.y2028.pending, ...Y2028_STATUS.common].map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ===== 이 학교 준비의 핵심 ===== */}
        <section id="focus" className="pm-section">
          <div className="pm-wrap">
            <div className="pm-head-row">
              <div>
                <p className="eyebrow">
                  <span />
                  WHY {s.short}
                </p>
                <h2 className="pm-h2">{s.short} 준비에서 다른 학교와 갈리는 세 가지</h2>
                <p className="pm-lead">{s.distinctive}</p>
              </div>
              <Link href={`/admission/${s.slug}`}>
                전형 안내 전체 <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="pms-grid">
              {p.focus.map((f) => (
                <article className="pms-card" key={f.title}>
                  <div className="pms-card-top">
                    <span className="pms-icon">
                      <Target size={20} />
                    </span>
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </article>
              ))}
            </div>
            <div className="y28-facts" style={{ marginTop: 16 }}>
              {s.keyFacts.slice(0, 4).map((f) => (
                <div className="y28-fact" key={f.label}>
                  <span>{f.label}</span>
                  <b>{f.value}</b>
                  {f.note && <small>{f.note}</small>}
                </div>
              ))}
            </div>
            <p className="pms-src" style={{ marginTop: 10 }}>
              위 수치는 전부 {s.sourceDoc} 기준입니다. 2028학년도 수치는 시행계획 공고 후 갱신합니다.
            </p>
          </div>
        </section>

        {/* ===== 로드맵 ===== */}
        <section id="roadmap" className="pm-section">
          <div className="pm-wrap">
            <div className="pm-head-row">
              <div>
                <p className="eyebrow">
                  <span />
                  ROADMAP
                </p>
                <h2 className="pm-h2">겨울방학에서 2028학년도 최종 선발까지</h2>
                <p className="pm-lead">
                  날짜는 2027학년도 전형 기준입니다. 2028학년도 일정은 시행계획이 공고되면 이 표부터 고칩니다.
                </p>
              </div>
            </div>
            <div className="pm-timeline">
              {steps.map((st) => (
                <div className={`pm-tl${st.now ? " now" : ""}`} key={st.title}>
                  <p className="pm-tl-when">{st.when}</p>
                  <h4>{st.title}</h4>
                  <p>{st.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== T사관으로 할 수 있는 것 ===== */}
        <section id="tools" className="pm-section">
          <div className="pm-wrap">
            <div className="pm-head-row">
              <div>
                <p className="eyebrow">
                  <span />
                  WHAT YOU CAN USE
                </p>
                <h2 className="pm-h2">지금 바로 쓸 수 있는 것</h2>
                <p className="pm-lead">
                  준비 중인 기능은 준비 중이라고 적습니다. 아래 네 가지는 오늘 로그인해서 바로 쓸 수 있습니다.
                </p>
              </div>
            </div>
            <div className="y28-use">
              {USES.map(({ icon: Icon, title, body, href, label, soon }) => (
                <article key={title}>
                  <span className="pms-icon">
                    <Icon size={20} />
                  </span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                  {soon ? (
                    <span className="y28-soon">준비 중</span>
                  ) : (
                    <Link href={href ?? "/mock"}>
                      {label} <ArrowUpRight size={14} />
                    </Link>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== 사관반 ===== */}
        <section id="class" className="pm-section">
          <div className="pm-wrap">
            <div className="pm-mentor">
              <div>
                <p className="eyebrow">
                  <span />
                  {p.classLabel} · 겨울방학 모집
                </p>
                <h2>
                  {s.short}를 준비하는 학생들끼리,
                  <br />
                  매일 플랜을 세우고 겨룹니다.
                </h2>
                <p>
                  혼자 세운 계획은 하루 밀려도 아무도 모릅니다. {p.classLabel}에서는 같은 학교를 노리는 친구들의 플랜과 달성
                  정도가 나란히 보이고, 멘토 선생님이 주 1회 플래너를 검사합니다.
                </p>
                <ul className="y28-class-meta">
                  {classMeta.map(([k, v]) => (
                    <li key={k}>
                      <span>{k}</span>
                      <b>{v}</b>
                    </li>
                  ))}
                </ul>
                {WINTER_CLASS.applyHref ? (
                  <a
                    className="solid-link"
                    href={WINTER_CLASS.applyHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ marginTop: 18 }}
                  >
                    {p.classLabel} 신청하기 <ArrowRight size={18} />
                  </a>
                ) : (
                  <a
                    className="solid-link"
                    href="/mentoring"
                    data-tskool-consult="expert"
                    style={{ marginTop: 18 }}
                  >
                    {p.classLabel} 상담 요청 <ArrowRight size={18} />
                  </a>
                )}
              </div>
              <ul>
                {WINTER_CLASS.pillars.map((t) => (
                  <li key={t}>
                    <span>
                      <Check size={14} />
                    </span>
                    <b>{t}</b>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pm-features" style={{ marginTop: 24 }}>
              <div className="pm-feature">
                <div className="pm-feature-copy">
                  <span className="pm-feature-label">
                    <Swords size={14} />
                    {p.classLabel} · 겨울방학에 먼저 잡는 것
                  </span>
                  <h3>{s.short} 기준으로 방학 계획을 세웁니다</h3>
                  <p>
                    1차 필기 공부는 사관학교 4곳이 같지만, 체력 종목·학생부 반영·2차 일정은 학교마다 다릅니다. 그래서 계획은
                    지원 학교를 기준으로 세웁니다.
                  </p>
                  <ul>
                    {p.winterFocus.map((t) => (
                      <li key={t}>
                        <Check size={15} />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <Link className="quiet-link" href="/promo/ban">
                    사관반 운영 방식 자세히 <ArrowUpRight size={17} />
                  </Link>
                </div>
                <div className="pm-feature-visual">
                  <div className="y28-status" style={{ background: "#fff" }}>
                    <h3>
                      <CalendarRange size={18} color="#a56850" />
                      {s.short} 요강 핵심 기준
                    </h3>
                    <ul>
                      <li>체력: {s.fitness.cutoff}</li>
                      <li>{s.keyFacts[3]?.label}: {s.keyFacts[3]?.value}</li>
                      <li>{s.keyFacts[4]?.label}: {s.keyFacts[4]?.value}</li>
                    </ul>
                    <p>{s.sourceDoc} 기준입니다. 2028학년도 기준은 시행계획 공고 후 갱신합니다.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section id="faq" className="pm-section">
          <div className="pm-wrap">
            <div className="pm-head-row">
              <div>
                <p className="eyebrow">
                  <span />
                  FAQ
                </p>
                <h2 className="pm-h2">{s.short} 2028 준비, 자주 묻는 질문</h2>
              </div>
            </div>
            <div className="pm-faq">
              {faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ===== 마무리 ===== */}
        <section className="pm-final">
          <Flag size={30} color="#a56850" style={{ margin: "0 auto 18px" }} />
          <h2>
            시행계획은 봄에 나옵니다.
            <br />
            공부는 지금 시작합니다.
          </h2>
          <p>
            2028학년도 {s.name} 준비에서 겨울방학은 1차 공부와 생기부를 함께 손볼 수 있는 마지막 긴 구간입니다.
          </p>
          <div className="pm-actions">
            <a className="solid-link" href="/mentoring" data-tskool-consult="expert">
              {p.classLabel} 상담하기 <ArrowRight size={18} />
            </a>
            <Link className="quiet-link" href="/promo/mock">
              무료 모의고사 일정 보기 <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>

        {/* ===== 출처 ===== */}
        <section className="pm-section">
          <div className="pm-wrap">
            <div className="y28-source">
              <p>
                <b>출처</b> — {s.sourceDoc}. 학교 홈페이지:{" "}
                <a href={s.homepage.url} target="_blank" rel="noopener noreferrer">
                  {s.homepage.label}
                </a>
                {s.contact ? ` · ${s.contact}` : ""}
              </p>
              <p>
                <b>2028학년도 확인일</b> — {Y2028_STATUS.checkedAt}. 다섯 기관의 입학 공지·모집요강 게시판에서 2028학년도
                시행계획·모집요강이 올라오지 않은 것을 확인했습니다.
              </p>
              <p>{DISCLAIMER}</p>
              <p>전형 데이터 갱신일 {ADMISSION_UPDATED}</p>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
