import type { Metadata } from "next"
import Link from "next/link"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import { RATIO_TREND, RESULTS_HUB_FAQ, RESULTS_UPDATED } from "@/lib/admission/results"
import { AdmissionCTA, AlertBox, FaqList, Section, Table } from "../_components"
import { ResultsHero, YearCards, YearSwitcher } from "./_parts"

const PATH = "/admission/results"
const TITLE = "사관학교·경찰대 경쟁률과 입시 결과 — 학년도별 정리 (2025·2026·2027) | T사관"
const DESCRIPTION =
  "육사·해사·공사·국간사·경찰대의 학년도별 경쟁률과 입시 결과. 2026학년도 사관학교 4곳 평균 33.1대1(국간사 40.3대1 최고), 2027학년도 경찰대 91.6대1. 2027학년도 사관학교 경쟁률은 미공개. 학년도마다 한 페이지씩, 출처와 함께 정리했습니다."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: abs(PATH) },
  openGraph: { url: abs(PATH), title: "사관학교·경찰대 경쟁률과 입시 결과 — 학년도별 정리", description: DESCRIPTION },
}

export default function ResultsHubPage() {
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["입시 총정리", "/admission"],
            ["입시 결과", PATH],
          ]),
          faqPage(RESULTS_HUB_FAQ),
          {
            "@type": "Article",
            "@id": abs(`${PATH}#article`),
            headline: "사관학교·경찰대 학년도별 경쟁률과 입시 결과",
            description: DESCRIPTION,
            inLanguage: "ko-KR",
            url: abs(PATH),
            dateModified: RESULTS_UPDATED,
            publisher: { "@id": abs("/#organization") },
            isPartOf: { "@id": abs("/#website") },
          },
        )}
      />

      <ResultsHero
        title="사관학교·경찰대 입시 결과, 학년도별로"
        lead="2026학년도 사관학교 4곳은 평균 33.1대1이었고 국간사가 40.3대1로 가장 높았습니다. 2027학년도 사관학교 경쟁률은 아직 공개되지 않았고, 경찰대는 91.6대1입니다. 학년도마다 한 페이지씩 출처와 함께 정리합니다."
        status="2025 · 2026 · 2027학년도"
        updated={RESULTS_UPDATED}
      />

      <YearSwitcher />

      <div className="guide-body mx-auto max-w-5xl">
        <Section id="trend" title="학교별 경쟁률 추이">
          <Table data={RATIO_TREND} />
        </Section>

        <Section id="years" title="학년도별 페이지" lead="학년도 = 입학하는 해입니다. 시험은 그 전해 여름에 봅니다." tone="muted">
          <YearCards />
        </Section>

        <Section id="cutoff" title="1차 합격선은 왜 없나요">
          <AlertBox tone="info" title="사관학교 4곳과 경찰대 모두 1차 합격선을 공식적으로 공개하지 않습니다.">
            <p>
              요강에는 모집인원의 몇 배수를 1차에서 뽑는지만 나옵니다(예: 육사 남자 인문 4배수·자연 5배수). 인터넷의 합격선 숫자는 학원·업체 추정이라 싣지 않았습니다. 배수 기준은{" "}
              <Link href="/admission" className="font-semibold underline underline-offset-4">대학별 전형 안내</Link>에 있습니다.
            </p>
          </AlertBox>
        </Section>

        <Section id="faq" title="자주 묻는 질문" tone="muted">
          <FaqList items={RESULTS_HUB_FAQ} />
        </Section>

        <AdmissionCTA
          cta={{
            kind: "mock",
            title: "2028 사관학교 모의고사 1·2·3회 무료",
            body: "1월 23일, 2월 27일, 3월 27일(토). 실제 1차와 같은 형식으로 풀고 자동 채점과 응시자 중 내 순위를 확인합니다.",
            href: "/promo/mock",
            label: "무료 모의고사 일정 보기",
          }}
        />
      </div>
    </>
  )
}
