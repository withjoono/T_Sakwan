import Navigation from "@/components/navigation"
import PromoTabs from "./promo-tabs"
import "./promo.css"

// /promo · /promo/guide · /promo/blog 공용 레이아웃.
// 2026-10: 크림슨 색 변수 덮어쓰기를 걷어내고 홈 리디자인(네이비·아이보리) 톤과 공통 헤더로 통일.
// 푸터는 루트 layout 의 SiteFooter 를 그대로 쓴다(전 페이지 공통).
export default function PromoLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="pm-root min-h-screen">
      <Navigation />
      <PromoTabs />
      {children}
    </div>
  )
}
