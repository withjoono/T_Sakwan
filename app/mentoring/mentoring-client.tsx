"use client"

import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import Navigation from "@/components/navigation"
import { COMPANY, REFUND_RULES, TEAM } from "@/lib/about"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle,
  ClipboardCheck,
  ClipboardList,
  Dumbbell,
  MessagesSquare,
  Phone,
  Shield,
  Sparkles,
  Target,
  Users,
  Video,
} from "lucide-react"

// 주 1회 정규 멘토링에서 멘토가 관리하는 항목
const WEEKLY_CARE = [
  {
    icon: ClipboardCheck,
    t: "플래너 작성·실행 관리",
    d: "T스쿨 스터디플래너 앱으로 한 주 계획을 함께 세우고, 실제 실행 여부까지 매주 점검합니다.",
    app: "스터디플래너 앱",
  },
  {
    icon: Target,
    t: "주간 학습 부분 테스트",
    d: "한 주간 학습한 범위를 모고 앱 문제로 테스트해, 아는 척이 아닌 진짜 이해도를 확인합니다.",
    app: "모고 앱",
  },
  {
    icon: Dumbbell,
    t: "체력 검사 준비 관리",
    d: "체력 시험 항목별 준비 상태를 주 단위로 점검해, 면접 시즌 벼락치기를 막습니다.",
    app: "플래너 운동 인증",
  },
]

// 월 1회 상담
const MONTHLY_CARE = [
  {
    icon: Phone,
    t: "월 1회 학부모 상담",
    d: "한 달간의 학습·생활·체력 진행 상황을 학부모님께 정리해 공유하고, 가정에서의 지원 방향을 함께 잡습니다.",
  },
  {
    icon: MessagesSquare,
    t: "월 1회 학생 상담",
    d: "과목별 학습 상황과 현재 학원·과외 등 학습 환경을 진단하고, 진로·학습 방향을 조언합니다.",
  },
]

// 활용하는 3개 앱
const APPS = [
  { icon: ClipboardList, t: "스터디플래너 앱", d: "사관·경찰 커리큘럼에 맞춘 주간 계획과 실행 관리, 운동 인증" },
  { icon: BarChart3, t: "모고 앱", d: "사관·경찰 시험에 맞춘 모의고사로 주간 학습 테스트와 석차 확인" },
  { icon: BookOpen, t: "생기북 앱", d: "사관·경찰 평가 키워드로 생기부를 진단하고 활동 방향을 코칭" },
]

export default function MentoringPage() {
  return (
    <div className="feature-page min-h-screen bg-background">
      <Navigation />

      {/* Hero */}
      <PageIntro eyebrow="TOGETHER, FORWARD" title="준비의 방향을 함께 찾습니다." description="목표 학교와 나의 상황에 맞는 학습·입시 준비를 상담하세요." />

      {/* 멘토란 */}
      <section className="border-b border-gray-100 bg-white py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white p-8 md:p-12">
            <div className="flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
              <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-emerald-600">
                <Shield className="h-10 w-10 text-white" />
              </div>
              <div>
                <h2 className="mb-2 text-2xl font-bold text-gray-900 md:text-3xl">멘토는 사관에 합격한 롤모델입니다</h2>
                <p className="text-gray-600">
                  육·공·해·국간사·경찰대 실제 합격생만으로 구성된 멘토 풀. 어제까지의 수험생 입장을 가장 잘 아는 선배가,
                  단순 질의응답이 아니라 한 주 한 주를 직접 관리하는 매니저가 됩니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 관리 프로그램 */}
      <section id="program" className="bg-gradient-to-b from-white to-gray-50 py-20">
        <div className="container mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-semibold text-emerald-700">멘토 관리 프로그램</span>
            </div>
            <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">한 명의 수험생을, 끝까지 책임지고 관리</h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-600">
              주 1회 정규 멘토링으로 학습과 체력을 점검하고, 월 1회 학부모·학생 상담으로 방향을 잡습니다.
            </p>
          </div>

          {/* 주 1회 정규 멘토링 */}
          <div className="mb-10">
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">주 1회 정규 멘토링</span>
              <span className="text-sm text-gray-500">매주 화상으로 진행되는 핵심 관리</span>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {WEEKLY_CARE.map((c) => (
                <Card key={c.t} className="border-2 border-emerald-100 bg-white transition-all hover:-translate-y-1 hover:shadow-lg">
                  <CardHeader>
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                      <c.icon className="h-6 w-6 text-emerald-700" />
                    </div>
                    <CardTitle className="text-lg">{c.t}</CardTitle>
                    <CardDescription className="text-sm leading-relaxed text-gray-600">{c.d}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle className="h-3 w-3" /> {c.app} 활용
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* 월 1회 상담 */}
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-full bg-teal-700 px-3 py-1 text-xs font-bold text-white">월 1회 상담</span>
              <span className="text-sm text-gray-500">학생과 학부모, 양쪽을 함께 관리</span>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {MONTHLY_CARE.map((c) => (
                <Card key={c.t} className="border-2 border-teal-100 bg-white">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-teal-100">
                        <c.icon className="h-6 w-6 text-teal-700" />
                      </div>
                      <div>
                        <CardTitle className="mb-1 text-lg">{c.t}</CardTitle>
                        <CardDescription className="text-sm leading-relaxed text-gray-600">{c.d}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 활용 앱 */}
      <section className="bg-white py-20">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-3xl font-bold text-gray-900">3개의 앱으로 관리합니다</h2>
            <p className="text-gray-600">멘토의 관리가 감이 아니라 데이터로 이뤄지도록, T스쿨 앱을 사관·경찰 시험에 맞게 변형했습니다.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {APPS.map((a) => (
              <div key={a.t} className="rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-emerald-50/30 p-7 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
                  <a.icon className="h-7 w-7 text-emerald-700" />
                </div>
                <div className="mb-2 text-lg font-bold text-gray-900">{a.t}</div>
                <p className="text-sm leading-relaxed text-gray-600">{a.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 가격 */}
      <section id="pricing" className="bg-gray-50 py-20">
        <div className="container mx-auto max-w-3xl px-6">
          <div className="mb-8 text-center">
            <h2 className="mb-2 text-3xl font-bold text-gray-900">멘토링 비용</h2>
            <p className="text-gray-600">합격생 1:1 관리 프로그램, 모든 항목 포함</p>
          </div>
          <Card className="overflow-hidden rounded-3xl border-2 border-emerald-300 shadow-xl">
            <div className="bg-gradient-to-br from-emerald-700 to-teal-800 px-8 py-10 text-center text-white">
              <div className="mb-2 text-sm font-semibold text-emerald-100">사관 멘토링 정규 프로그램</div>
              <div className="flex items-end justify-center gap-1">
                <span className="text-5xl font-black md:text-6xl">33만원</span>
                <span className="mb-2 text-lg font-medium text-emerald-100">/ 월</span>
              </div>
              <div className="mt-2 text-sm font-semibold text-emerald-100">3개월 단위 등록</div>
            </div>
            <CardContent className="p-8">
              <ul className="space-y-3">
                {[
                  "주 1회 정규 멘토링 (화상)",
                  "플래너 작성 및 실행 여부 관리",
                  "한 주간 학습 부분 테스트",
                  "체력 검사 준비 여부 관리",
                  "월 1회 학부모 상담",
                  "월 1회 학생 상담 (학습 진단·진로 조언)",
                  "스터디플래너·모고·생기북 앱 전체 활용",
                ].map((b) => (
                  <li key={b} className="flex items-start gap-3 text-gray-700">
                    <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Button data-tskool-consult="expert" className="mt-8 w-full rounded-lg bg-amber-500 py-6 text-lg font-bold text-white hover:bg-amber-600">
                멘토링 신청하기
              </Button>
              <p className="mt-3 text-center text-xs text-gray-400">반별 멘토 매칭 후 진행됩니다.</p>
            </CardContent>
          </Card>
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 text-sm leading-relaxed text-gray-700">
            <h3 className="text-base font-bold text-gray-900">환불과 문의</h3>
            <p className="mt-2">
              {REFUND_RULES[0]} 시작한 뒤에는 지난 기간에 따라 계산합니다. 계산 방법과 예시는{" "}
              <Link href="/about#refund" className="font-bold text-emerald-700 underline">환불 규정</Link>에 있습니다.
            </p>
            <p className="mt-2">
              운영사 {COMPANY.name} · 고객센터 {COMPANY.phones.join(" / ")}
            </p>
          </div>
        </div>
      </section>

      {/* 매칭 플로우 */}
      <section className="bg-white py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900">신청부터 매칭까지</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { n: 1, t: "상담 요청", d: "연락처를 남기면 상담 연락을 드립니다", icon: Users },
              { n: 2, t: "상담 · 멘토 배정", d: "학년·성적·목표를 상담한 뒤 지원 학교 합격생 멘토를 배정", icon: Target },
              { n: 3, t: "1:1 매칭·관리 시작", d: "주1 화상 + 플래너 검사 + 상담 시작", icon: CalendarCheck },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-emerald-50/30 p-6">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-lg font-black text-white">
                    {s.n}
                  </div>
                  <s.icon className="h-5 w-5 text-emerald-700" />
                </div>
                <div className="text-lg font-bold text-gray-900">{s.t}</div>
                <div className="mt-1 text-sm text-gray-600">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 누가 관리하나 — 실명 후기·멘토 카드는 실제 동의를 받은 것만 싣는다 */}
      <section className="bg-gradient-to-b from-white to-gray-50 py-16">
        <div className="container mx-auto max-w-5xl px-6">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">누가 관리하나요</h2>
            <p className="mt-2 text-gray-600">
              멘토링은 사관학교·경찰대 합격생 멘토가 맡고, 20년 넘게 사관학교 입시 학원을 운영해 온 원장과 강사진이 함께 봅니다.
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
          <p className="mt-6 text-sm text-gray-500">
            운영진·강사진과 서비스 전체는 <Link href="/about" className="font-bold text-emerald-700 underline">T사관 소개</Link>에 정리했습니다.
            멘토 개인 이력과 수강 후기는 본인 동의를 받은 것만 공개합니다.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="feature-cta bg-gradient-to-br from-emerald-700 to-slate-900 py-16 text-center">
        <div className="container mx-auto max-w-3xl px-6">
          <h2 className="mb-4 text-3xl font-bold text-white">합격생 멘토가 직접 관리합니다</h2>
          <p className="mb-8 text-lg text-emerald-100">
            주 1회 정규 멘토링 + 월 1회 상담. 월 33만원(3개월 단위 등록), 모든 관리 항목 포함.
          </p>
          <a href="#pricing">
            <Button className="rounded-lg bg-amber-500 px-8 py-6 text-lg font-bold text-white hover:bg-amber-600">
              멘토링 신청하기
            </Button>
          </a>
        </div>
      </section>
    </div>
  )
}
