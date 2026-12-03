"use client"

import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import Navigation from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/use-auth"
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Sparkles,
} from "lucide-react"

export default function MockHubPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="feature-page min-h-screen bg-background">
      <Navigation />

      {/* Hero */}
      <PageIntro eyebrow="PRACTICE & REVIEW" title="실전에 가까워지는 한 회차." description="기출과 T사관 모의고사로 응시하고, 채점부터 오답까지 한 흐름으로 확인하세요." />

      {/* 두 갈래 진입 카드 */}
      <section className="bg-white py-14">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="grid gap-5 md:grid-cols-2">
            {/* 기출 */}
            <Link href="/mock/past" className="group">
              <div className="relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl bg-[#203b55] p-7 text-white transition-all group-hover:-translate-y-1 group-hover:shadow-lg">
                <div>
                  <BookOpen className="mb-3 h-8 w-8 text-slate-200" />
                  <div className="text-2xl font-black">기출 모의고사</div>
                  <p className="mt-1.5 max-w-xs text-sm text-slate-200">
                    2022–2026 사관·경찰 기출을 OMR로 응시하고 과목별 점수와 오답을 확인하세요.
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-100">지금 응시 가능</span>
                  <span className="flex items-center gap-1 text-sm font-bold">응시하러 가기 <ArrowRight className="h-4 w-4" /></span>
                </div>
              </div>
            </Link>

            {/* T사관 모의 */}
            <Link href="/mock/tsagwan" className="group">
              <div className="relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl bg-[#3d514d] p-7 text-white transition-all group-hover:-translate-y-1 group-hover:shadow-lg">
                <div>
                  <Sparkles className="mb-3 h-8 w-8 text-amber-200" />
                  <div className="text-2xl font-black">T사관 모의고사</div>
                  <p className="mt-1.5 max-w-xs text-sm text-stone-200">
                    T사관이 직접 출제한 실전 모의고사. 회차별 문제와 채점·분석을 한곳에서 확인하세요.
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="rounded-full bg-amber-400/25 px-3 py-1 text-xs font-bold text-amber-100">회차별 모의고사</span>
                  <span className="flex items-center gap-1 text-sm font-bold">일정·신청 보기 <ArrowRight className="h-4 w-4" /></span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="container mx-auto max-w-5xl px-6">
          <h2 className="text-2xl font-bold">응시 결과로 다음 학습을 정하세요</h2>
          <p className="mt-3 text-muted-foreground">과목별 채점 결과와 오답을 확인하세요. 학교별 1차 예측은 서버에 제출한 성적을 기준으로 확인할 수 있습니다. 검증된 과거 합격선 자료는 현재 제공하지 않습니다.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[["/mock/score-analysis", "내 성적 분석"], ["/mock/wrong-answers", "오답 정리"], ["/1cha", "1차 합불예측"]].map(([href, label]) => <Link key={href} href={href} className="rounded-xl border p-5 font-semibold hover:bg-muted">{label} <ArrowRight className="ml-2 inline h-4 w-4" /></Link>)}
          </div>
        </div>
      </section>

      {/* 최종 CTA */}
      <section className="feature-cta bg-gradient-to-br from-slate-900 to-red-950 py-16 text-center">
        <div className="container mx-auto max-w-3xl px-6">
          <h2 className="mb-4 text-3xl font-bold text-white">기출과 모의고사로 다음 학습을 준비하세요</h2>
          <p className="mb-8 text-lg text-red-100">시험 형식에 맞춘 응시와 채점, 오답 점검을 한 화면에서.</p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/mock/past">
              <Button size="lg" className="rounded-lg bg-red-600 px-8 py-6 text-lg font-bold text-white hover:bg-red-700">
                기출 응시 시작 <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/mock/tsagwan">
              <Button size="lg" className="rounded-lg bg-amber-500 px-8 py-6 text-lg font-bold text-white hover:bg-amber-600">
                T사관 모의 일정 보기 <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {!isAuthenticated && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 shadow-lg">
          <AlertCircle className="mr-1 inline h-3 w-3" /> 응시 결과를 영구 저장하려면 로그인 필요
        </div>
      )}
    </div>
  )
}
