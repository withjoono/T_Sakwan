import SanggibuGuide, { SANGGIBU_FAQ } from "@/components/guides/sanggibu-guide"
import type { Metadata } from "next"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import SanggibuClient from "./sanggibu-client"

export const metadata: Metadata = {
  title: "사관·경찰대 생기부 준비 — 리더십·국가관·체력·학업 4대 평가축 | T사관",
  description:
    "사관학교·경찰대 생활기록부를 리더십·통솔력, 국가관·안보의식, 체육 활동·체력, 학업 역량 네 개 축으로 읽는 방법을 정리했습니다. 사관반과 합격생 1:1 멘토링에서는 멘토가 지원 학교 기준으로 생기부를 관리합니다. 생기부 PDF 업로드 AI 진단은 준비 중이며, 이 페이지의 키워드 분류는 데모입니다.",
  alternates: { canonical: abs("/sanggibu") },
  openGraph: {
    url: abs("/sanggibu"),
    title: "사관·경찰대 생기부 준비 — 4대 평가축",
    description:
      "리더십·국가관·체력·학업 역량 4대 축으로 읽는 사관학교·경찰대 생기부. 멘토 관리는 사관반·1:1 멘토링에서.",
  },
}

export default function Page() {
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["생기부 진단", "/sanggibu"],
          ]),
          faqPage(SANGGIBU_FAQ),
        )}
      />
      <SanggibuClient />
      <SanggibuGuide />
    </>
  )
}
