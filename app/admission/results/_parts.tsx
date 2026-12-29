import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { RESULT_YEARS, RESULTS, SOURCES } from "@/lib/admission/results"
import type { DataTable } from "@/lib/admission/types"

/** 본문의 [V622945] 같은 출처 키를 그 페이지 출처 목록 번호 [1] 로 바꾼다. */
export function citer(keys: string[]) {
  const num = (k: string) => keys.indexOf(k) + 1
  const fix = (s: string) =>
    s.replace(/\[([A-Z0-9]+)\]/g, (m, k: string) => (keys.includes(k) ? `[${num(k)}]` : m))
  const table = (t: DataTable): DataTable => ({
    head: t.head,
    rows: t.rows.map((r) => r.map(fix)),
    notes: t.notes?.map(fix),
  })
  return { fix, table }
}

export function ResultsHero({ title, lead, status, updated, crumb }: {
  title: string; lead: string; status: string; updated: string; crumb?: string
}) {
  return (
    <section className="admission-hero"><div className="admission-hero-inner">
      <div className="admission-hero-copy">
        <nav aria-label="현재 위치" className="guide-breadcrumb">
          <Link href="/admission">입시정보</Link> <span>/</span>{" "}
          {crumb ? <><Link href="/admission/results">입시 결과</Link> <span>/</span> {crumb}</> : "입시 결과"}
        </nav>
        <p className="eyebrow"><span />학년도별 입시 결과</p>
        <h1>{title}</h1>
        <p className="admission-lead">{lead}</p>
        <div className="guide-updated"><span className="status-dot" />언론·의원실 자료 기준 <span>·</span> 자료 확인 {updated}</div>
      </div>
      <aside className="admission-hero-card">
        <div className="hero-card-heading"><span>ADMISSION RESULTS</span><ArrowUpRight size={20} /></div>
        <strong>{crumb ?? "학년도별"}</strong>
        <p>{status}</p>
        <div className="hero-card-fact"><span>대상</span><b>육사 · 해사 · 공사 · 국간사 · 경찰대</b></div>
        <div className="hero-card-fact"><span>합격선</span><b>5곳 모두 공식 미공개</b></div>
      </aside>
    </div></section>
  )
}

export function YearSwitcher({ current }: { current?: string }) {
  return (
    <nav aria-label="학년도별 입시 결과" className="school-switcher">
      <div className="school-switcher-inner">
        <Link
          href="/admission/results"
          aria-current={!current ? "page" : undefined}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${current ? "text-muted-foreground hover:bg-secondary" : "border-primary bg-primary text-primary-foreground"}`}
        >
          연도별 비교
        </Link>
        {RESULT_YEARS.map((y) => (
          <Link
            key={y}
            href={`/admission/results/${y}`}
            aria-current={current === y ? "page" : undefined}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${current === y ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}
          >
            {y}학년도
          </Link>
        ))}
        <Link href="/admission" className="shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:bg-secondary">
          대학별 전형 안내
        </Link>
      </div>
    </nav>
  )
}

export function SourceList({ keys }: { keys: string[] }) {
  return (
    <ol className="space-y-2 text-sm leading-relaxed text-muted-foreground">
      {keys.map((k, i) => {
        const s = SOURCES[k]
        if (!s) return null
        return (
          <li key={k} id={`src-${k}`} className="flex gap-2">
            <span className="shrink-0 font-semibold text-foreground">[{i + 1}]</span>
            <span>
              {s.url.startsWith("https://tsakwan.kr") ? (
                <Link href={s.url.replace("https://tsakwan.kr", "")} className="underline underline-offset-4">{s.label}</Link>
              ) : (
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.label}</a>
              )}
              <span> · {s.date}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function YearCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {RESULT_YEARS.map((y) => {
        const r = RESULTS[y]
        return (
          <Link key={y} href={`/admission/results/${y}`} className="admission-school-card group">
            <div className="flex items-baseline gap-2">
              <span className="school-code">{y}</span>
              <h3 className="text-lg font-bold text-foreground group-hover:text-primary">{y}학년도</h3>
            </div>
            <p className="mt-2 text-sm font-medium text-foreground">{r.status}</p>
            <p className="mt-2 text-[13px] text-muted-foreground">{r.examYear}년 여름 1차 시험 → {y}년 입학</p>
          </Link>
        )
      })}
    </div>
  )
}
