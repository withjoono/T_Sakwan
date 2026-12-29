import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, CalendarCheck, CheckCircle2, Clock, ShieldCheck, Users } from "lucide-react"
import Navigation from "@/components/navigation"
import { PageIntro } from "@/components/page-intro"
import JsonLd from "@/components/json-ld"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ACCOUNT_FACTS, ACCURACY, BAN_ACTIVITIES, BAN_FEE, BAN_FEE_DETAIL, BAN_STARTS, BAN_STARTS_TEXT, CLASS_INFO, COMPANY, ENTITY_SENTENCE, FREE_MOCK_DATES, FREE_MOCK_DETAIL, HUB_SITE, MOCK_REFUND_RULES, MONTHLY_FEE, OFFERS, POLICY, PREPARING, PRIVACY_FACTS, REFUND_EXAMPLE, REFUND_RULES, TEACHERS, TEACHERS_TEXT, TEAM, TSKOOL_RELATION } from "@/lib/about"
import { TeacherCards } from "@/components/teacher-cards"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"

/*
 * /about — "누가, 무엇을, 얼마에" 를 AI 검색이 한 URL에서 읽도록 모은 페이지 (2026-12-16)
 * 값은 전부 lib/about.ts 에서 온다. 여기서 숫자·이력을 따로 쓰지 말 것.
 */

const TITLE = "T사관 소개 — 운영사·강사진, 요금과 환불, 정확도, 개인정보 | T사관"
const DESCRIPTION =
  "T사관은 20년 넘게 사관학교 입시 학원을 운영해 온 아이엔지 사관학원 원장과 사관 수업 7~8년 국영수 강사진(국어 박다운, 수학 박준혁·박은우, 영어 윤희송), 육·해·공사 출신 면접 선생님, 합격생 멘토가 함께하는 사관학교·경찰대 준비 플랫폼입니다. 1차 기출 자동 채점 무료, T사관 모의고사 1회 무료(5회 180,000원), 합격생 1:1 멘토링·2028 겨울방학 사관반 월 33만원(3개월 단위), 사관반 2026년 12월 28일·2027년 1월 4일 개강."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: abs("/about") },
  openGraph: { url: abs("/about"), title: "T사관 소개 — 운영진·강사진과 서비스", description: DESCRIPTION },
}

const FAQ = [
  {
    q: "무료 모의고사는 언제 보나요?",
    a: `${FREE_MOCK_DATES}입니다. ${FREE_MOCK_DETAIL}`,
  },
  {
    q: "T사관은 학원인가요, 온라인 서비스인가요?",
    a: "온라인 서비스입니다. 사관학교 1차 기출 채점, T사관 모의고사, 성적 분석, 1차 환산점수 계산은 웹에서 바로 쓰고, 합격생 1:1 멘토링은 주 1회 화상으로 진행합니다. 운영에는 20년 넘게 사관학교 입시 학원을 운영해 온 아이엔지 사관학원 원장이 함께합니다.",
  },
  {
    q: "누가 가르치고 관리하나요?",
    a: `국어·영어·수학은 사관학교 대비 수업을 7~8년 해 온 선생님들(${TEACHERS_TEXT} 선생님), 2차 면접은 육군·해군·공군사관학교 출신 선생님이 맡습니다. 멘토링은 사관학교에 합격한 대학생 멘토가 맡고, 1:1 멘토링은 주 1회 화상으로 관리합니다. 국영수 수업은 멘토링과 별도로 주로 주말에 진행합니다.`,
  },
  {
    q: "2028학년도 대비 겨울방학 사관반은 언제 개강하나요?",
    a: `${BAN_STARTS_TEXT}입니다. 육사·해사·공사·국간사·경찰대 반으로 나눠 운영합니다. ${BAN_FEE_DETAIL} 신청은 상담으로 안내합니다.`,
  },
  {
    q: "비용은 얼마인가요?",
    a: "사관학교 1차 기출 응시·자동 채점과 학교별 전형 안내는 무료입니다. T사관 모의고사는 1회 무료, 5회 패키지 180,000원입니다. 합격생 1:1 멘토링(주 1회 화상 관리, 월 1회 학부모 상담, 월 1회 학생 상담 포함)과 겨울방학 사관반은 모두 월 33만원이며 3개월 단위로 등록합니다.",
  },
  {
    q: "국어·영어·수학 강의도 들을 수 있나요?",
    a: "네. 국어·영어·수학 수업은 사관학교 1차 수업을 7~8년 해 온 전문 선생님이 멘토링과 별도로, 주로 주말에 진행합니다. 월 33만원은 멘토링 비용이고 수업료는 별도이며, 수업 시간표와 수업료는 확정되는 대로 공지합니다. 다니는 학원이나 인강이 있다면 멘토링만 이용해도 됩니다.",
  },
  {
    q: "지방에 살아도 이용할 수 있나요?",
    a: "네. 기출 채점·모의고사·성적 분석·환산점수 계산은 웹에서, 1:1 멘토링은 화상으로 진행해 사는 곳과 관계없이 이용할 수 있습니다.",
  },
  {
    q: "경찰대 준비생도 쓸 수 있나요?",
    a: "네. 경찰대 전형 안내와 경찰대반이 있습니다. 다만 경찰대 1차 기출 자동 채점은 정답표를 확보한 뒤 공개할 예정이라 지금은 사관학교 기출만 자동 채점합니다.",
  },
  {
    q: "합격자 수는 몇 명인가요?",
    a: "T사관은 확인할 수 없는 합격자 수를 내세우지 않습니다. 실적을 공개할 때는 전체 수강생 수, 중복 합격 제외 여부, 집계 기준일을 함께 적겠습니다.",
  },
  {
    q: "환불은 어떻게 되나요?",
    a: `학원법 시행령의 교습비 반환 기준을 따릅니다. ${REFUND_RULES.join(" ")} ${REFUND_EXAMPLE}`,
  },
  {
    q: "점수 계산은 얼마나 정확한가요?",
    a: "체력검정은 육사·해사·국간사 배점표의 579개 값을 2027학년도 모집요강 정리본과 대조해 모두 일치하는 것을 확인했습니다(2026-12-29). 1차 환산점수는 2027학년도 제출이 50건이 안 되어 참고용이며, 검증된 합격선이 없어 합격·불합격은 판정하지 않습니다.",
  },
  {
    q: "T스쿨 로그인은 무엇이고 어떤 정보를 쓰나요?",
    a: `${TSKOOL_RELATION} 로그인하면 T사관은 회원 번호, 이름(별명), 회원 유형, 이메일을 받아 씁니다.`,
  },
  {
    q: "고객센터 연락처와 사업자 정보는요?",
    a: `고객센터 전화는 ${COMPANY.phones.join(", ")}입니다. 운영사는 ${COMPANY.name}(대표 ${COMPANY.ceo}, 사업자등록번호 ${COMPANY.bizNo}), 주소는 ${COMPANY.address}입니다.`,
  },
]

/** 첫 열이 행 제목인 표. 이미지가 아닌 <table> 이어야 검색 로봇이 읽는다. */
function FactTable({ label, head, rows }: { label: string; head: string[]; rows: string[][] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white" tabIndex={0} role="region" aria-label={label}>
      <table className={`w-full text-left text-sm ${head.length > 2 ? "min-w-[720px]" : ""}`}>
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map(([first, ...rest]) => (
            <tr key={first} className="align-top">
              <th scope="row" className={`px-4 py-4 text-gray-900 ${head.length > 2 ? "min-w-[9rem] font-bold" : "font-normal"}`}>{first}</th>
              {rest.map((c, i) => (
                <td key={i} className={`px-4 py-4 text-gray-700 ${c.length <= 5 ? "whitespace-nowrap" : ""}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PolicyLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-bold text-emerald-700 underline">
      {children}
    </a>
  )
}

export default function AboutPage() {
  return (
    <div className="feature-page min-h-screen bg-background">
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["T사관 소개", "/about"],
          ]),
          {
            "@type": "AboutPage",
            "@id": abs("/about#page"),
            url: abs("/about"),
            name: "T사관 소개",
            description: ENTITY_SENTENCE,
            inLanguage: "ko-KR",
            about: { "@id": abs("/#organization") },
            dateModified: "2026-12-29",
          },
          ...TEACHERS.map((t) => ({
            "@type": "Person",
            "@id": abs(`/about#teacher-${t.key}`),
            name: t.name,
            jobTitle: `사관학교·경찰대 1차 ${t.subject} 강사`,
            worksFor: { "@id": abs("/#organization") },
            ...(t.img ? { image: abs(t.img) } : {}),
            ...(t.career.length ? { description: [t.sub, ...t.career].filter(Boolean).join(" · ") } : {}),
          })),
          {
            "@type": "OfferCatalog",
            "@id": abs("/about#offers"),
            name: "T사관 서비스와 비용",
            itemListElement: OFFERS.map((o) => ({
              "@type": "Offer",
              name: o.name,
              description: `${o.what} (${o.price})`,
              url: abs(o.href),
              ...(o.priceValue ? { price: o.priceValue, priceCurrency: "KRW" } : {}),
              seller: { "@id": abs("/#organization") },
            })),
          },
          faqPage(FAQ),
        )}
      />
      <Navigation />

      <PageIntro eyebrow="ABOUT T-SAKWAN" title="T사관은 누가, 무엇을 하나요" description={ENTITY_SENTENCE} />

      {/* 사람 */}
      <section className="border-b border-gray-100 bg-white py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="mb-8">
            <p className="text-sm font-bold text-emerald-700">운영진 · 강사진</p>
            <h2 className="mt-1 text-3xl font-bold text-gray-900">20년 사관학교 입시 학원의 경험이 온라인으로</h2>
            <p className="mt-3 text-gray-600">
              T사관은 아이엔지 사관학원 원장이 함께 운영합니다. 사관 수업을 오래 해 온 국영수 선생님, 사관학교 출신 면접 선생님, 합격생 멘토가 각자 맡은 부분을 봅니다.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {TEAM.map((m) => (
              <Card key={m.role} className="border-l-4 border-l-emerald-500">
                <CardHeader>
                  <CardDescription className="text-xs font-bold text-emerald-700">{m.role}</CardDescription>
                  <CardTitle className="text-lg">{m.who}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700">{m.detail}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div id="teachers" className="mt-12 scroll-mt-24">
            <p className="text-sm font-bold text-emerald-700">국어 · 수학 · 영어 강사진</p>
            <h3 className="mt-1 text-2xl font-bold text-gray-900">사관학교 1차 필기를 맡는 선생님</h3>
            <p className="mt-2 mb-6 text-gray-600">{TEACHERS_TEXT} 선생님이 사관학교·경찰대 1차 국어·수학·영어를 맡습니다.</p>
            <TeacherCards />
          </div>
          <p className="mt-6 text-sm text-gray-500">
            서비스 개발·운영: {COMPANY.name} (대표 {COMPANY.ceo}, 사업자등록번호 {COMPANY.bizNo}) · {COMPANY.address} · 고객센터 {COMPANY.phones.join(" · ")}
          </p>
        </div>
      </section>

      {/* 개강 */}
      <section className="border-b border-gray-100 bg-gradient-to-b from-white to-emerald-50/40 py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <p className="text-sm font-bold text-emerald-700">2028학년도 대비</p>
          <h2 className="mt-1 text-3xl font-bold text-gray-900">겨울방학 사관반 개강일</h2>
          <p className="mt-3 text-gray-600">육사·해사·공사·국간사·경찰대 반으로 나눠 운영합니다. 비용은 <b className="text-gray-900">{BAN_FEE}</b>이고, 신청 방법은 상담으로 안내합니다.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {BAN_STARTS.map((s) => (
              <div key={s.iso} className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-white p-6">
                <CalendarCheck className="h-8 w-8 flex-shrink-0 text-emerald-700" />
                <div>
                  <p className="text-sm font-bold text-emerald-700">{s.label}</p>
                  <p className="text-2xl font-black text-gray-900">
                    <time dateTime={s.iso}>{s.text}</time>
                  </p>
                </div>
              </div>
            ))}
          </div>
          <ul className="mt-6 grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
            {BAN_ACTIVITIES.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/promo/ban" className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-3 font-bold text-white hover:bg-gray-700">
              사관반 모집 안내 <ArrowRight className="h-4 w-4" />
            </Link>
            <button type="button" data-tskool-consult="expert" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 font-bold text-gray-900 hover:bg-gray-50">
              <Users className="h-4 w-4" /> 개강·비용 상담 요청
            </button>
          </div>
        </div>
      </section>

      {/* 무엇을, 얼마에 */}
      <section className="border-b border-gray-100 bg-white py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <p className="text-sm font-bold text-emerald-700">서비스와 비용 (2026년 12월 기준)</p>
          <h2 className="mt-1 text-3xl font-bold text-gray-900">지금 바로 쓸 수 있는 것</h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">서비스</th>
                  <th scope="col" className="px-4 py-3 font-bold">내용</th>
                  <th scope="col" className="px-4 py-3 font-bold">비용</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {OFFERS.map((o) => (
                  <tr key={o.name} className="align-top">
                    <th scope="row" className="px-4 py-4 font-bold text-gray-900">
                      <Link href={o.href} className="hover:underline">
                        {o.name}
                      </Link>
                    </th>
                    <td className="px-4 py-4 text-gray-700">{o.what}</td>
                    <td className="px-4 py-4 font-bold text-gray-900">{o.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 rounded-2xl bg-gray-50 p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-gray-900">
              <Clock className="h-4 w-4" /> 준비 중 (지금은 이용할 수 없음)
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-gray-600">
              {PREPARING.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 멘토링과 수업 */}
      <section className="border-b border-gray-100 bg-white py-16" id="mentoring-and-class">
        <div className="container mx-auto max-w-5xl px-6">
          <p className="text-sm font-bold text-emerald-700">멘토링 · 수업</p>
          <h2 className="mt-1 text-3xl font-bold text-gray-900">관리는 합격생 멘토가, 수업은 전문 선생님이</h2>
          <p className="mt-3 text-gray-600">T사관의 멘토링과 국영수 수업은 따로 운영합니다. 필요한 것만 골라 이용할 수 있습니다.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 p-6">
              <p className="text-xs font-bold text-emerald-700">멘토링 (사관반 · 1:1)</p>
              <h3 className="mt-1 text-xl font-bold text-gray-900">사관학교에 합격한 대학생 멘토</h3>
              <p className="mt-2 text-sm text-gray-700">계획 수립, 매일 플랜과 학습량 경쟁, 주 1회 플래너 검사와 상담, 월 1회 모의고사(의무), 체력 실기 기록 비교, 생기부 관리.</p>
              <p className="mt-4 text-lg font-black text-gray-900">{MONTHLY_FEE}</p>
            </div>
            <div className="rounded-2xl border-2 border-gray-200 p-6">
              <p className="text-xs font-bold text-gray-500">수업 (별도)</p>
              <h3 className="mt-1 text-xl font-bold text-gray-900">{CLASS_INFO.title}</h3>
              <p className="mt-2 text-sm text-gray-700">
                {CLASS_INFO.who}({TEACHERS_TEXT})이 {CLASS_INFO.when}에 진행합니다. {CLASS_INFO.note}
              </p>
              <p className="mt-4 text-lg font-black text-gray-900">
                {CLASS_INFO.fee || "수업료 별도 · 시간표와 함께 공지"}
              </p>
              {CLASS_INFO.schedule && <p className="mt-1 text-sm text-gray-700">{CLASS_INFO.schedule}</p>}
            </div>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                t: "대면 학원에 다니는 학생",
                d: "학원 수업은 그대로 듣고, 멘토링으로 계획과 실행을 관리받으며 사관 기출·모의고사를 T사관에서 바로 채점합니다.",
              },
              {
                t: "인강·독학으로 준비하는 학생",
                d: "멘토가 매일의 계획과 주간 실행을 점검하고, 부족한 과목은 주말 수업으로 채웁니다.",
              },
              {
                t: "지방에 사는 학생",
                d: "사관학교 전문 학원이 가까이 없어도 기출 채점·모의고사는 웹으로, 1:1 멘토링은 화상으로 받습니다.",
              },
            ].map((c) => (
              <div key={c.t} className="rounded-2xl border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900">{c.t}</h3>
                <p className="mt-2 text-sm text-gray-700">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 환불 규정 · 고객센터 */}
      <section className="border-b border-gray-100 bg-white py-16" id="refund">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
            <div>
              <p className="text-sm font-bold text-emerald-700">환불 규정</p>
              <h2 className="mt-1 text-2xl font-bold text-gray-900">멘토링(사관반 · 1:1) 환불 규정</h2>
              <p className="mt-2 text-sm text-gray-600">학원법 시행령 [별표 4] 교습비 반환 기준을 따릅니다.</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-gray-700">
                {REFUND_RULES.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">{REFUND_EXAMPLE}</p>
              <p className="mt-4 text-xs text-gray-500">
                T사관 모의고사 패키지처럼 T스쿨에서 결제한 상품은 아래 기준을 따릅니다. 수업료 환불 기준은 수업 공지와 함께 안내합니다.
              </p>
            </div>
            <div className="rounded-2xl border border-gray-200 p-6">
              <p className="text-sm font-bold text-emerald-700">고객센터</p>
              <p className="mt-2 flex flex-wrap gap-x-2 text-xl font-black text-gray-900">
                {COMPANY.phones.map((ph, i) => (
                  <span key={ph}>
                    {i > 0 && <span className="text-gray-300"> · </span>}
                    <a href={`tel:${ph.replace(/-/g, "")}`} className="whitespace-nowrap hover:underline">
                      {ph}
                    </a>
                  </span>
                ))}
              </p>
              <button type="button" data-tskool-consult="expert" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-bold text-white hover:bg-gray-700">
                <Users className="h-4 w-4" /> 상담 요청 남기기
              </button>
              <dl className="mt-6 space-y-1 text-sm text-gray-600">
                <div><dt className="inline font-bold text-gray-900">상호 </dt><dd className="inline">{COMPANY.name}</dd></div>
                <div><dt className="inline font-bold text-gray-900">대표 </dt><dd className="inline">{COMPANY.ceo}</dd></div>
                <div><dt className="inline font-bold text-gray-900">사업자등록번호 </dt><dd className="inline">{COMPANY.bizNo}</dd></div>
                <div><dt className="inline font-bold text-gray-900">주소 </dt><dd className="inline">{COMPANY.address}</dd></div>
              </dl>
            </div>
          </div>
          <h3 className="mt-12 text-xl font-bold text-gray-900">T사관 모의고사 패키지 환불 기준</h3>
          <p className="mt-2 text-sm text-gray-600">T스쿨에서 결제하는 상품에 적용되는 {COMPANY.name} 이용약관과 환불규정에서 옮긴 내용입니다.</p>
          <FactTable label="모의고사 패키지 환불 기준과 근거 조항" head={["기준", "근거"]} rows={MOCK_REFUND_RULES.map((r) => [r.rule, r.basis])} />
          <p className="mt-3 text-sm text-gray-500">
            요약과 원문이 다르면 원문이 우선합니다. 원문: <PolicyLink href={POLICY.refund}>환불규정</PolicyLink>,{" "}
            <PolicyLink href={POLICY.terms}>이용약관</PolicyLink> (확인 {POLICY.checked})
          </p>
        </div>
      </section>

      {/* 정확도 */}
      <section id="accuracy" className="scroll-mt-24 border-b border-gray-100 bg-white py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <h2 className="text-3xl font-bold text-gray-900">점수와 정보는 무엇을 근거로 하나요</h2>
          <p className="mt-3 text-gray-600">근거 자료, 확인한 내용, 아직 안 되는 것을 함께 적습니다. 점수는 모두 연습용 참고값입니다.</p>
          <FactTable
            label="항목별 근거와 한계"
            head={["항목", "근거", "확인한 내용", "한계"]}
            rows={ACCURACY.map((a) => [a.item, a.source, a.checked, a.limit])}
          />
        </div>
      </section>

      {/* 계정·개인정보 */}
      <section id="account" className="scroll-mt-24 border-b border-gray-100 bg-gray-50 py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <h2 className="text-3xl font-bold text-gray-900">T스쿨 계정과 개인정보</h2>
          <p className="mt-3 text-gray-600">{TSKOOL_RELATION}</p>
          <FactTable
            label="기능별로 쓰는 정보와 저장되는 곳"
            head={["기능", "로그인", "쓰는 정보", "저장되는 곳"]}
            rows={ACCOUNT_FACTS.map((a) => [a.feature, a.login, a.data, a.where])}
          />
          <h3 className="mt-10 text-xl font-bold text-gray-900">가입과 보관</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-gray-700">
            {PRIVACY_FACTS.map((p) => (
              <li key={p.fact}>
                {p.fact} <span className="text-sm text-gray-500">({p.basis})</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-gray-500">
            조항은 <PolicyLink href={POLICY.privacy}>개인정보처리방침</PolicyLink> 기준입니다 (확인 {POLICY.checked}). 계정은{" "}
            <PolicyLink href={HUB_SITE}>T스쿨</PolicyLink>에서 만들고 탈퇴합니다. 개인정보 보호책임자: {COMPANY.privacy.name}, {COMPANY.privacy.phone}, {COMPANY.privacy.email}
          </p>
        </div>
      </section>

      {/* 숫자 원칙 */}
      <section className="border-b border-gray-100 bg-gray-50 py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="flex items-start gap-4">
            <ShieldCheck className="h-10 w-10 flex-shrink-0 text-emerald-700" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">숫자를 공개하는 원칙</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-gray-700">
                <li>확인할 수 없는 합격자 수나 합격률을 쓰지 않습니다.</li>
                <li>실적을 공개할 때는 전체 수강생 수, 중복 합격 제외 여부, 집계 기준일을 함께 적습니다.</li>
                <li>합격선 비교는 검증된 자료를 확보한 학교·연도만 제공합니다. 지금은 과거 합격선 비교를 제공하지 않습니다.</li>
                <li>후기와 멘토 이력은 본인 동의를 받은 것만 싣습니다.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16">
        <div className="container mx-auto max-w-3xl px-6">
          <h2 className="mb-6 text-3xl font-bold text-gray-900">자주 묻는 질문</h2>
          <div className="divide-y divide-gray-200 rounded-2xl border border-gray-200">
            {FAQ.map((f) => (
              <details key={f.q} className="group p-5" open>
                <summary className="cursor-pointer list-none text-base font-bold text-gray-900">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-gray-700">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="feature-cta bg-gradient-to-br from-emerald-700 to-slate-900 py-16 text-center">
        <div className="container mx-auto max-w-3xl px-6">
          <h2 className="mb-4 text-3xl font-bold text-white">먼저 기출 한 회차로 시작하세요</h2>
          <p className="mb-8 text-lg text-emerald-100">사관학교 1차 기출 채점은 무료, T사관 모의고사는 1회 무료입니다.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/mock/past" className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-4 text-lg font-bold text-white hover:bg-amber-600">
              기출 무료로 풀기 <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/mentoring" className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-6 py-4 text-lg font-bold text-white hover:bg-white/20">
              1:1 멘토링 보기 <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
