import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BarChart3, CalendarCheck, CheckCircle2, ClipboardCheck, FileDown, ListX, Phone } from "lucide-react"
import JsonLd from "@/components/json-ld"
import { FREE_MOCKS, FREE_MOCK_DATES, FREE_MOCK_DETAIL, FREE_MOCK_TITLE, MEMBER_MOCK_EXTRA, MONTHLY_FEE } from "@/lib/about"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"

/*
 * /promo/mock — 2028 사관학교 모의고사 1·2·3회 무료 (2026-12-29 운영자 결정)
 * 일정·문구는 lib/about.ts FREE_MOCKS 에서 온다.
 * 무료 = 시험·자동 채점 점수·응시자 중 순위 / 유료(사관반·1:1) = 해설·오답 분석·멘토 리뷰 + 5·6·7월 회차 (2026-12-29 운영자 결정).
 * 1월 23일 전에 만들어야 하는 것: 실제 응시자 순위 집계(mogo-backend), 해설·오답의 회원 제한, 정답·해설 시험 종료 전 잠금.
 */

const TITLE = `${FREE_MOCK_TITLE} — 1월 23일·2월 27일·3월 27일(토) | T사관`
const DESCRIPTION = `${FREE_MOCK_DATES}. 풀고 OMR을 입력하면 바로 점수가 나오고 응시자 중 순위도 알려 드립니다. ${FREE_MOCK_DETAIL}`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: abs("/promo/mock") },
  openGraph: { url: abs("/promo/mock"), title: FREE_MOCK_TITLE, description: DESCRIPTION },
}

const STEPS = [
  { icon: FileDown, t: "시험지 받기", d: "시험 날 아침 T사관에서 국어·영어·수학 문제지 PDF를 받아 인쇄하고, 실제 1차 시간표대로 풉니다." },
  { icon: ClipboardCheck, t: "OMR 입력 → 바로 채점", d: "답만 OMR 화면에 입력하면 사관학교 1차 배점대로 과목별 점수가 바로 나옵니다." },
  { icon: BarChart3, t: "응시자 중 내 순위", d: "같은 회차를 본 응시자들의 실제 점수로 내 순위를 계산해 시험 다음 날 알려 드립니다." },
  { icon: ListX, t: "해설·오답 분석 (회원)", d: "사관반·1:1 멘토링 회원은 해설과 오답·취약 유형 분석을 받고, 멘토와 결과를 보며 다음 달 계획을 세웁니다." },
]

/** 무료 vs 회원 — 가장 큰 차이는 반 안 경쟁(2026-12-29 운영자) */
const COMPARE: [string, string, string, boolean?][] = [
  ["반 안 경쟁", "—", "같은 학교 반 친구들과 모의고사 점수·매일 학습량·체력 실기 기록을 겨룸", true],
  ["체력 실기", "실기 앱으로 혼자 측정·기록", "반 친구들과 실기 기록을 비교하며 경쟁", true],
  ["모의고사 순위", "응시자 전체 중 내 순위", "응시자 전체 순위 + 반 안 순위", true],
  ["모의고사 일정", "1월 23일 · 2월 27일 · 3월 27일 (3회)", `1~3월 + ${MEMBER_MOCK_EXTRA} (4월은 중간고사로 쉼)`],
  ["자동 채점 · 과목별 점수", "제공", "제공"],
  ["해설", "—", "제공"],
  ["오답 · 취약 유형 분석", "—", "제공"],
  ["멘토 결과 리뷰 · 다음 달 계획", "—", "제공"],
  ["비용", "무료", MONTHLY_FEE],
]

const FAQ = [
  {
    q: "정말 세 번 모두 무료인가요?",
    a: `네. ${FREE_MOCK_DATES} 세 번 모두 응시료가 없습니다. T스쿨 계정으로 로그인만 하면 됩니다.`,
  },
  {
    q: "어디서 보나요?",
    a: "집이나 학교에서 온라인으로 봅니다. 시험 날 문제지 PDF를 받아 종이에 풀고, 답은 T사관 OMR 화면에 입력합니다. 응시 방법과 시간표는 시험 전에 이 페이지에서 안내합니다.",
  },
  {
    q: "수학은 어떤 범위인가요?",
    a: "2028학년도 수능 수학 범위(대수·미적분Ⅰ·확률과 통계)에 맞췄습니다. 공통 1~22번과 확률과 통계 23~30번, 모두 30문항이며 미적분·기하 문항은 없습니다. 2028학년도 사관학교 시행계획이 나오면 문항 수와 시간을 다시 맞춥니다.",
  },
  {
    q: "무료와 회원은 무엇이 다른가요?",
    a: `가장 큰 차이는 경쟁입니다. 무료 응시자는 시험, 자동 채점 점수, 응시자 전체 중 순위를 받고, 체력 실기는 실기 앱으로 혼자 측정합니다. 사관반·1:1 멘토링 회원은 같은 학교 반 친구들과 모의고사 점수·매일 학습량·체력 실기 기록을 겨루고, 해설·오답 분석·멘토 결과 리뷰를 받으며, ${MEMBER_MOCK_EXTRA}에도 모의고사를 이어서 봅니다.`,
  },
  {
    q: "4월부터는요?",
    a: `4월은 학교 중간고사 기간이라 쉽니다. 그 뒤로는 사관반·1:1 멘토링 회원이 ${MEMBER_MOCK_EXTRA}, 매달 넷째 주 토요일에 이어서 봅니다. 사관반은 월 1회 모의고사 응시가 의무입니다.`,
  },
  {
    q: "결과를 두고 상담받을 수 있나요?",
    a: "이 페이지의 「응시 알림·상담 요청」으로 연락처를 남기면 시험 안내와 결과 상담 연락을 드립니다.",
  },
]

export default function PromoMockPage() {
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["2028 사관학교 모의고사 무료", "/promo/mock"],
          ]),
          ...FREE_MOCKS.map((m) => ({
            "@type": "EducationEvent",
            "@id": abs(`/promo/mock#round-${m.round}`),
            name: `2028 사관학교 모의고사 ${m.round}회 (무료)`,
            startDate: m.iso,
            eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
            location: { "@type": "VirtualLocation", url: abs("/promo/mock") },
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "KRW", url: abs("/promo/mock") },
            organizer: { "@id": abs("/#organization") },
          })),
          faqPage(FAQ),
        )}
      />
      <main className="bg-white">
        {/* 히어로 */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-900 py-16 text-white">
          <div className="container mx-auto max-w-5xl px-6">
            <p className="text-sm font-bold text-emerald-200">2028 사관학교 모의고사 · 1·2·3회 무료</p>
            <h1 className="mt-3 text-4xl font-black leading-tight md:text-5xl">
              사관학교 모의고사,
              <br />세 번 무료로 봅니다
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-slate-200">
              매달 넷째 주 토요일. 풀고 답만 입력하면 바로 점수가 나오고, 응시자 중 내 순위도 알려 드립니다.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {FREE_MOCKS.map((m) => (
                <div key={m.round} className="rounded-2xl border border-white/20 bg-white/10 p-5">
                  <p className="text-sm font-bold text-emerald-200">{m.round}회 · 무료</p>
                  <p className="mt-1 flex items-center gap-2 text-2xl font-black">
                    <CalendarCheck className="h-6 w-6" />
                    <time dateTime={m.iso}>{m.text}</time>
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#apply" data-tskool-consult="expert" className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-4 text-lg font-bold text-white hover:bg-amber-600">
                <Phone className="h-5 w-5" /> 응시 알림·상담 요청
              </a>
              <Link href="/mock/past" className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-6 py-4 text-lg font-bold text-white hover:bg-white/20">
                그전에 기출로 연습하기 <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 흐름 */}
        <section className="border-b border-gray-100 py-16">
          <div className="container mx-auto max-w-5xl px-6">
            <p className="text-sm font-bold text-emerald-700">응시부터 결과까지</p>
            <h2 className="mt-1 text-3xl font-bold text-gray-900">풀면 바로 점수, 다음 날 순위</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.t} className="rounded-2xl border border-gray-200 p-5">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">{i + 1}</span>
                    <s.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-gray-900">{s.t}</h3>
                  <p className="mt-2 text-sm text-gray-700">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 무료 vs 회원 */}
        <section className="border-b border-gray-100 py-16">
          <div className="container mx-auto max-w-5xl px-6">
            <p className="text-sm font-bold text-emerald-700">무료 vs 회원</p>
            <h2 className="mt-1 text-3xl font-bold text-gray-900">가장 큰 차이는 경쟁입니다</h2>
            <p className="mt-3 text-gray-700">
              무료로는 혼자 풀고 혼자 잽니다. 사관반·1:1 멘토링 회원은 같은 학교를 준비하는 반 친구들과 모의고사 점수, 매일 학습량, 체력 실기 기록을 겨룹니다. 매일 비교되는 상대가 있어야 방학에도 공부량과 체력이 떨어지지 않습니다.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                ["모의고사", "매달 반 안 순위"],
                ["학습량", "매일 플랜 달성 비교"],
                ["체력 실기", "실기 기록 비교"],
              ].map(([t, d]) => (
                <div key={t} className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5">
                  <p className="text-xs font-bold text-emerald-700">회원끼리 경쟁</p>
                  <p className="mt-1 text-xl font-black text-gray-900">{t}</p>
                  <p className="mt-1 text-sm text-gray-700">{d}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold"></th>
                    <th scope="col" className="px-4 py-3 font-bold">무료 응시 (1·2·3회)</th>
                    <th scope="col" className="px-4 py-3 font-bold text-emerald-700">사관반 · 1:1 멘토링 회원</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {COMPARE.map(([k, free, member, key]) => (
                    <tr key={k} className={key ? "bg-emerald-50/60" : undefined}>
                      <th scope="row" className="px-4 py-3 font-bold text-gray-900">{k}</th>
                      <td className="px-4 py-3 text-gray-700">{free}</td>
                      <td className={`px-4 py-3 font-semibold ${key ? "text-emerald-800" : "text-gray-900"}`}>{member}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 시험 구성 */}
        <section className="border-b border-gray-100 bg-gray-50 py-16">
          <div className="container mx-auto max-w-5xl px-6">
            <h2 className="text-3xl font-bold text-gray-900">시험은 이렇게 구성됩니다</h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">과목</th>
                    <th scope="col" className="px-4 py-3 font-bold">구성</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <th scope="row" className="px-4 py-4 font-bold text-gray-900">국어</th>
                    <td className="px-4 py-4 text-gray-700">사관학교 1차 형식 30문항</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-4 font-bold text-gray-900">영어</th>
                    <td className="px-4 py-4 text-gray-700">사관학교 1차 형식 30문항</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-4 font-bold text-gray-900">수학</th>
                    <td className="px-4 py-4 text-gray-700">
                      30문항 — 공통 1~22번 + 확률과 통계 23~30번. 2028학년도 수능 수학 범위(대수·미적분Ⅰ·확률과 통계)에 맞춰 미적분·기하 문항을 뺐습니다.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-gray-700">
              {[
                "시험 날 아침에 문제지를 열고, 해설은 시험이 끝난 뒤 회원에게 열립니다.",
                "답은 OMR 화면에 입력하면 바로 채점됩니다.",
                "2028학년도 사관학교 시행계획이 나오면 문항 수와 시간을 다시 맞춥니다.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 기출 */}
        <section className="border-b border-gray-100 py-16">
          <div className="container mx-auto max-w-5xl px-6">
            <p className="text-sm font-bold text-emerald-700">모의고사 사이에는 기출로</p>
            <h2 className="mt-1 text-3xl font-bold text-gray-900">사관학교 1차 기출 5개년도 2028 범위로 풉니다</h2>
            <p className="mt-3 text-gray-700">
              2022~2026학년도 사관학교 1차 기출은 지금과 같은 형식(공통 + 선택)이라, 수학에서 확률과 통계를 고르면 미적분·기하를 뺀 2028 범위로 풀 수 있습니다. 풀고 OMR을 입력하면 바로 채점되고, 회원은 오답·분석까지 받습니다.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 p-6">
                <p className="text-xs font-bold text-gray-500">누구나</p>
                <h3 className="mt-1 text-lg font-bold text-gray-900">기출 응시와 자동 채점</h3>
                <p className="mt-2 text-sm text-gray-700">T스쿨 계정으로 로그인하면 2022~2026 기출을 풀고 바로 채점받습니다.</p>
                <Link href="/mock/past" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:underline">
                  기출 풀기 <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 p-6">
                <p className="text-xs font-bold text-emerald-700">사관반 · 1:1 멘토링 회원</p>
                <h3 className="mt-1 text-lg font-bold text-gray-900">기출 오답·분석 + 멘토 관리</h3>
                <p className="mt-2 text-sm text-gray-700">
                  기출과 월례 모의고사 결과를 바탕으로 멘토가 오답과 약한 유형을 짚고, 다음 주 계획에 반영합니다. 월 33만원, 3개월 단위 등록.
                </p>
                <Link href="/promo/ban" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:underline">
                  사관반 안내 <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 다음 단계 */}
        <section className="border-b border-gray-100 py-16">
          <div className="container mx-auto max-w-5xl px-6">
            <h2 className="text-3xl font-bold text-gray-900">3회 뒤에는 회원으로 7월까지 이어집니다</h2>
            <p className="mt-3 text-gray-700">
              4월은 학교 중간고사로 쉬고, 사관반·1:1 멘토링 회원은 {MEMBER_MOCK_EXTRA}에 모의고사를 이어서 봅니다. 사관반은 월 1회 모의고사가 의무이고, 반 안에서 점수와 체력 실기 기록을 비교하며 멘토가 매주 점검합니다.
            </p>
            <Link href="/promo/ban" className="mt-6 inline-flex items-center gap-2 font-bold text-emerald-700 hover:underline">
              사관반 안내 보기 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16">
          <div className="container mx-auto max-w-3xl px-6">
            <h2 className="mb-6 text-3xl font-bold text-gray-900">자주 묻는 질문</h2>
            <div className="divide-y divide-gray-200 rounded-2xl border border-gray-200">
              {FAQ.map((f) => (
                <details key={f.q} className="p-5" open>
                  <summary className="cursor-pointer list-none text-base font-bold text-gray-900">{f.q}</summary>
                  <p className="mt-2 text-sm leading-relaxed text-gray-700">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 신청 */}
        <section id="apply" className="bg-gradient-to-br from-emerald-700 to-slate-900 py-16 text-center text-white">
          <div className="container mx-auto max-w-3xl px-6">
            <h2 className="text-3xl font-bold">1월 23일, 첫 회차에서 만나요</h2>
            <p className="mt-3 text-emerald-100">연락처를 남기면 시험 안내와 사관반 상담 연락을 드립니다.</p>
            <a href="#apply" data-tskool-consult="expert" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-4 text-lg font-bold text-white hover:bg-amber-600">
              <Phone className="h-5 w-5" /> 응시 알림·상담 요청
            </a>
          </div>
        </section>
      </main>
    </>
  )
}
