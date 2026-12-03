import { MockGuide, MOCK_FAQ } from "@/components/guides/mock-guide"
import type { Metadata } from "next"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import MockHubClient from "./mock-hub-client"

export const metadata: Metadata = {
  title: "사관학교·경찰대 모의고사 — 기출 응시와 전국 석차 | T사관",
  description: "사관학교·경찰대 기출과 T사관 모의고사를 전용 OMR로 응시하고, 채점 결과와 오답을 확인하세요. 학교별 전형 안내와 1차 합불예측으로 준비를 이어갑니다.",
  alternates: { canonical: abs("/mock") },
  openGraph: {
    url: abs("/mock"),
    title: "사관학교·경찰대 모의고사 — 기출 응시와 전국 석차",
    description: "사관학교·경찰대 기출과 T사관 모의고사를 전용 OMR로 응시하고, 채점 결과와 오답을 확인하세요. 학교별 전형 안내와 1차 합불예측으로 준비를 이어갑니다.",
  },
}

export default function Page() {
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["모의고사", "/mock"],
          ]),
          faqPage(MOCK_FAQ),
        )}
      />
      <MockHubClient />
      <MockGuide />
    </>
  )
}
