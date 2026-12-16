import PlannerGuide, { PLANNER_FAQ } from "@/components/guides/planner-guide"
import type { Metadata } from "next"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import PlannerClient from "./planner-client"

export const metadata: Metadata = {
  title: "사관·경찰 스터디플래너 — 반별 학습량 경쟁과 멘토 플래너 검사 | T사관",
  description:
    "사관반에서는 같은 학교를 준비하는 반 친구들과 매일 플랜을 세우고 학습량을 겨루며, 멘토 선생님이 주 1회 플래너를 검사합니다. 이 페이지의 반별 랭킹·운동 인증 화면은 예시이며, 겨울방학 플랜 기능은 준비 중입니다. 체력은 면접 기간 벼락치기가 통하지 않습니다.",
  alternates: { canonical: abs("/planner") },
  openGraph: {
    url: abs("/planner"),
    title: "사관·경찰 스터디플래너 — 반별 학습량 경쟁과 멘토 플래너 검사",
    description:
      "사관반의 매일 학습량 경쟁과 멘토의 주 1회 플래너 검사. 화면은 예시.",
  },
}

export default function Page() {
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["플래너", "/planner"],
          ]),
          faqPage(PLANNER_FAQ),
        )}
      />
      <PlannerClient />
      <PlannerGuide />
    </>
  )
}
