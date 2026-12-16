import { PastGuide, MOCK_FAQ } from "@/components/guides/mock-guide"
import type { Metadata } from "next"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import PastExamClient from "./past-exam-client"

export const metadata: Metadata = {
  title: "사관학교 1차 기출 2022–2026 — 무료 OMR 자동 채점 | T사관",
  description:
    "사관학교 1차 기출을 2022년부터 2026년까지 연도별로 골라 실전처럼 응시합니다. 국어 30문항·영어 30문항·수학 30문항(공통 객관식 1–15, 공통 주관식 16–22, 선택과목 23–30)의 사관학교 전용 형식 그대로, 답안만 OMR에 입력하면 실제 정답표·배점표로 자동 채점하고 과목별 점수를 바로 보여 줍니다. 로그인하면 무료. 경찰대 기출 자동 채점은 정답표 확보 후 공개합니다.",
  alternates: { canonical: abs("/mock/past") },
  openGraph: {
    url: abs("/mock/past"),
    title: "사관학교 1차 기출 2022–2026 — 무료 OMR 자동 채점",
    description:
      "2022–2026 기출을 전용 OMR로 응시 → 자동 채점 → 과목별 점수 확인까지 한 화면에서.",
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
            ["역대 기출", "/mock/past"],
          ]),
          faqPage(MOCK_FAQ),
        )}
      />
      <PastExamClient />
      <PastGuide />
    </>
  )
}
