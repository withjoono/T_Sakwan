import OneChaGuide, { ONECHA_FAQ } from "@/components/guides/onecha-guide"
import type { Metadata } from "next"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import OneChaClient from "./onecha-client"

export const metadata: Metadata = {
  title: "2027 사관학교 1차 합불 예측 — 가채점 환산점수 계산기 | T사관",
  description:
    "사관학교 1차는 원점수가 아니라 표준점수로 환산해 뽑습니다. 육사·해사·공사·국간사와 계열, 성별을 고르고 국어·영어·수학(공통 74점 + 선택 26점) 가채점 원점수를 넣으면 환산점수와 같은 모집단위 제출자 중 위치를 보여 줍니다. 합격·불합격 판정은 검증된 합격선을 확보한 뒤 표시합니다.",
  alternates: { canonical: abs("/1cha") },
  openGraph: {
    url: abs("/1cha"),
    title: "2027 사관학교 1차 합불 예측 — 가채점 환산점수 계산기",
    description:
      "가채점 원점수를 표준점수로 환산하고, 같은 모집단위 제출자 가운데 내 위치를 보여 줍니다.",
  },
}

export default function Page() {
  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["1차 합불 예측", "/1cha"],
          ]),
          faqPage(ONECHA_FAQ),
        )}
      />
      <OneChaClient />
      <OneChaGuide />
    </>
  )
}
