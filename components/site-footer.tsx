"use client"

import Link from "next/link"
import { COMPANY, POLICY } from "@/lib/about"

// 허브(거북스쿨) 소유 자산·정책 페이지. geobuk-shared 공용 Footer 와 동일 출처.
const HUB = "https://www.tskool.kr"

// geobuk-shared 공용 Footer 에서 좌측 "로고" 열은 빼고, 중간(사업자정보+정책) + 우측(소셜)만 옮긴 푸터.
// 전 페이지 공통 — 루트 layout 에서 한 번만 그린다. 경로별로 숨기거나 하위 layout 에 별도 푸터를 두지 말 것
// (사업자정보·약관·환불·개인정보처리방침 링크가 빠지는 페이지가 생긴다).
export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-border bg-background py-10 sm:py-12">
      <div className="mx-auto w-full max-w-5xl px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-10">
          {/* 좌측: 헤더 메뉴와 동일한 로고 + T사관 */}
          <Link href="/" className="flex items-center justify-center gap-2 sm:justify-start">
            <img src="/logo.png?v=2" alt="T사관" className="h-10 w-10 object-contain" />
            <span className="text-lg font-bold text-gray-900">T사관</span>
          </Link>

          {/* 중간: 사업자 정보 + 정책 링크 */}
          <div className="flex flex-col gap-3 text-center sm:text-left">
            <div className="flex flex-col gap-1 text-xs text-gray-500 sm:text-sm">
              <span>사업체명 {COMPANY.name} | 대표 {COMPANY.ceo}</span>
              <span>사업자등록번호 {COMPANY.bizNo} | 연락처 {COMPANY.phones.join(" / ")}</span>
              <span>{COMPANY.address}</span>
            </div>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-1 text-sm font-medium sm:justify-start">
              <Link href="/about" className="text-gray-600 transition-colors hover:text-gray-900">
                T사관 소개
              </Link>
              <a
                href={POLICY.terms}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 transition-colors hover:text-gray-900"
              >
                이용약관
              </a>
              <a
                href={POLICY.refund}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 transition-colors hover:text-gray-900"
              >
                환불규정
              </a>
              <a
                href={POLICY.privacy}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-gray-900 hover:underline"
              >
                개인정보처리방침
              </a>
            </div>
          </div>

          {/* 우측: 소셜 채널 */}
          <div className="flex items-center justify-center gap-4 sm:justify-end">
            <a
              href="https://www.youtube.com/@turtleschool_official"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-transform hover:scale-110"
              aria-label="YouTube"
            >
              <img className="h-10 w-10 rounded-lg" src={`${HUB}/icons/youtube.png`} alt="YouTube" />
            </a>
            <a
              href="https://cafe.naver.com/turtlecorp"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-transform hover:scale-110"
              aria-label="네이버 카페"
            >
              <img className="h-10 w-10 rounded-lg" src={`${HUB}/icons/naver-cafe.png`} alt="네이버 카페" />
            </a>
          </div>
        </div>

        <div className="mt-6 border-t border-gray-200 pt-3 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} (주)거북스쿨. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
