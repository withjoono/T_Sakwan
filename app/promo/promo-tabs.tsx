"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpenCheck, Flag, Gift, Newspaper, Snowflake, Sparkles, Swords } from "lucide-react"

const TABS = [
  { href: "/promo", label: "서비스 소개", icon: Sparkles },
  { href: "/promo/mock", label: "무료 모의고사", icon: Gift },
  { href: "/promo/start", label: "2028 시작 이벤트", icon: Gift },
  { href: "/promo/ban", label: "사관반 모집", icon: Swords },
  { href: "/promo/2028", label: "2028 학교별", icon: Flag },
  { href: "/promo/winter", label: "겨울방학 플랜", icon: Snowflake },
  { href: "/promo/guide", label: "사용법", icon: BookOpenCheck },
  { href: "/promo/blog", label: "블로그", icon: Newspaper },
]

export default function PromoTabs() {
  const pathname = (usePathname() || "").replace(/\/$/, "")
  return (
    <nav className="pm-tabs" aria-label="T사관 소개">
      <ul>
        {TABS.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined}>
              <Icon size={14} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
