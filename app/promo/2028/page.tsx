import type { Metadata } from "next"
import Link from "next/link"
import { AlertTriangle, ArrowRight, ArrowUpRight, Check, Flag, Info } from "lucide-react"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import { ADMISSION_UPDATED, DISCLAIMER, SCHOOL_LIST, SIMULTANEOUS_EXAM } from "@/lib/admission"
import { PROMO_2028, WINTER_CLASS, Y2028_STATUS } from "@/lib/promo-2028"
import "./y2028.css"

/*
 * /promo/2028 — 학교별 2028 대비 랜딩 5개의 허브 (2026-12-29)
 * 숫자는 전부 lib/admission(2027학년도 요강)에서 읽는다. 2028 확정분은 경찰대 5등급제 한 건뿐이다.
 */

const TITLE = "2028 사관학교·경찰대 준비 — 학교별 겨울방학 로드맵 | T사관"
const DESCRIPTION =
  "2028학년도 육사·해사·공사·국간사·경찰대 준비를 학교별로 정리했습니다. 2026년 12월 기준 다섯 곳 모두 2028학년도 시행계획은 미공개이며, 확정 고지된 변경은 경찰대 학생부 5등급제 전환 한 건입니다. 2027학년도 요강 기준 핵심 수치와 겨울방학 로드맵을 학교별로 확인하세요."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: abs("/promo/2028") },
  openGraph: { url: abs("/promo/2028"), title: TITLE, description: DESCRIPTION },
}

const FAQ = [
  {
    q: "2028학년도 사관학교 모집요강은 언제 나오나요?",
    a: `${Y2028_STATUS.checkedAt} 기준으로 육사·해사·공사·국간사·경찰대 다섯 곳 모두 2028학년도 시행계획과 모집요강을 올리지 않았습니다. 육사가 2027학년도 시행계획을 2025년 3월에 공고했으므로 2027년 봄 공고가 유력합니다.`,
  },
  {
    q: "2028학년도에 확정된 변경이 있나요?",
    a: "경찰대학 학생부 교과성적 산출이 9등급제에서 5등급제로 바뀌는 것 한 건입니다(1등급 5점 ~ 5등급 1점). 경찰대학 2027학년도 요강 표지의 「2028학년도 입학전형 변경사항 알림」에 실려 있습니다. 사관학교 4곳 요강에는 2028학년도 관련 언급이 없습니다.",
  },
  {
    q: "사관학교 통합은 언제부터인가요?",
    a: Y2028_STATUS.integration,
  },
  {
    q: "다섯 곳을 모두 지원할 수 있나요?",
    a: SIMULTANEOUS_EXAM.headline + " " + SIMULTANEOUS_EXAM.detail,
  },
]

export default function Promo2028HubPage() {
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["T사관 서비스 소개", "/promo"],
            ["2028 학교별 준비", "/promo/2028"],
          ]),
          faqPage(FAQ),
        )}
      />
      <main>
        <section className="pm-hero">
          <div>
            <p className="eyebrow">
              <span />
              2028학년도 대비
            </p>
            <h1>
              2028 입시,
              <br />
              <em>학교부터 정하고 시작합니다.</em>
            </h1>
            <p className="pm-hero-lead">
              1차 필기는 다섯 곳이 같은 날입니다. 하나만 쓸 수 있고, 체력·학생부·2차 일정은 학교마다 다릅니다. 지원할
              학교를 골라 그 학교 기준으로 겨울방학 계획을 세우세요.
            </p>
            <div className="pm-actions">
              <a className="solid-link" href="/mentoring" data-tskool-consult="expert">
                사관반 상담하기 <ArrowRight size={18} />
              </a>
              <Link className="quiet-link" href="/admission">
                5개 기관 전형 비교 <ArrowUpRight size={17} />
              </Link>
            </div>
            <div className="pm-proof">
              <div>
                <b>5개 기관</b>
                <span>육사 · 해사 · 공사 · 국간사 · 경찰대</span>
              </div>
              <div>
                <b>같은 날</b>
                <span>1차 필기 — 한 곳만 응시 가능</span>
              </div>
              <div>
                <b>1건</b>
                <span>2028학년도 확정 고지 (경찰대 5등급제)</span>
              </div>
            </div>
          </div>

          <div className="pms-ticket" aria-label="2028학년도 공개 현황">
            <div className="pms-ticket-top">
              <span>2028학년도 · {Y2028_STATUS.checkedAt} 확인</span>
              <Flag size={18} />
            </div>
            <h2>시행계획은 아직입니다</h2>
            <p className="pms-ticket-sub">공고되면 학교별 페이지부터 갱신합니다</p>
            <dl>
              <div>
                <dt>시행계획</dt>
                <dd>5개 기관 미공개</dd>
              </div>
              <div>
                <dt>확정 고지</dt>
                <dd>경찰대 학생부 5등급제</dd>
              </div>
              <div>
                <dt>내신</dt>
                <dd>5등급제 전환</dd>
              </div>
              <div>
                <dt>수능</dt>
                <dd>통합형 첫 해</dd>
              </div>
              <div>
                <dt>통합 선발</dt>
                <dd>2029학년도부터</dd>
              </div>
            </dl>
            <Link className="pms-ticket-cta" href="/promo/2028/army">
              학교별로 보기 <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        <section className="pm-section">
          <div className="pm-wrap">
            <div className="pm-head-row">
              <div>
                <p className="eyebrow">
                  <span />
                  SCHOOLS
                </p>
                <h2 className="pm-h2">학교별 2028 준비 페이지</h2>
                <p className="pm-lead">
                  각 페이지에 2027학년도 요강 기준 핵심 수치, 그 학교에서만 갈리는 세 가지, 겨울방학부터 최종 선발까지의
                  로드맵, 학교별 반 안내가 들어 있습니다.
                </p>
              </div>
            </div>
            <div className="pms-grid">
              {SCHOOL_LIST.map((s) => (
                <article className="pms-card" key={s.slug}>
                  <div className="pms-card-top">
                    <span className="pms-icon">{s.icon}</span>
                  </div>
                  <span className="pms-tag">{PROMO_2028[s.slug].classLabel}</span>
                  <h3>{s.name}</h3>
                  <p>{PROMO_2028[s.slug].tagline}</p>
                  <p className="pms-src" style={{ marginTop: 10 }}>
                    2027학년도 {s.quotaTotal} · 1차 {s.examDate}
                  </p>
                  <Link className="quiet-link" href={`/promo/2028/${s.slug}`} style={{ marginTop: 12 }}>
                    {s.short} 2028 준비 보기 <ArrowUpRight size={16} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="pm-section">
          <div className="pm-wrap">
            <div className="y28-status">
              <h3>
                <AlertTriangle size={18} color="#a56850" />
                {Y2028_STATUS.headline}
              </h3>
              <p>{Y2028_STATUS.body}</p>
              <p>{Y2028_STATUS.integration}</p>
            </div>
            <div
              className="y28-status"
              style={{ marginTop: 14, borderColor: "rgba(28,52,75,0.16)", background: "rgba(28,52,75,0.04)" }}
            >
              <h3>
                <Info size={18} color="#1c344b" />
                2028학년도를 준비하면서 공통으로 염두에 둘 것
              </h3>
              <ul>
                {Y2028_STATUS.common.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="pm-section">
          <div className="pm-wrap">
            <div className="pm-head-row">
              <div>
                <p className="eyebrow">
                  <span />
                  WINTER CLASS
                </p>
                <h2 className="pm-h2">겨울방학 사관반은 학교별로 운영합니다</h2>
                <p className="pm-lead">
                  1차 공부는 사관학교 4곳이 같지만, 체력 종목과 학생부 반영은 학교마다 다릅니다. 그래서 반도 지원 학교
                  기준으로 나눕니다.
                </p>
              </div>
              <Link href="/promo/ban">
                사관반 운영 방식 <ArrowUpRight size={14} />
              </Link>
            </div>
            <ul className="y28-class-meta" style={{ maxWidth: 520 }}>
              <li>
                <span>비용</span>
                <b>{WINTER_CLASS.fee}</b>
              </li>
              <li>
                <span>개강</span>
                <b>{WINTER_CLASS.openings}</b>
              </li>
              <li>
                <span>모의고사</span>
                <b>{WINTER_CLASS.mockTitle}</b>
              </li>
            </ul>
            <div className="y28-use" style={{ marginTop: 18 }}>
              {WINTER_CLASS.pillars.map((t) => (
                <article key={t}>
                  <span className="pms-icon">
                    <Check size={18} />
                  </span>
                  <p style={{ marginTop: 10 }}>{t}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="pm-section">
          <div className="pm-wrap">
            <div className="pm-head-row">
              <div>
                <p className="eyebrow">
                  <span />
                  FAQ
                </p>
                <h2 className="pm-h2">2028 준비, 자주 묻는 질문</h2>
              </div>
            </div>
            <div className="pm-faq">
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
            <div className="y28-source" style={{ marginTop: 20 }}>
              <p>{DISCLAIMER}</p>
              <p>
                <b>2028학년도 확인일</b> {Y2028_STATUS.checkedAt} · 전형 데이터 갱신일 {ADMISSION_UPDATED}
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
