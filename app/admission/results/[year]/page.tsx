import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, faqPage, graph } from "@/lib/seo"
import { RESULTS, RESULT_YEARS, RESULTS_UPDATED, SOURCES } from "@/lib/admission/results"
import { AdmissionCTA, AlertBox, Bullets, FaqList, Section, Table } from "../../_components"
import { GuideToc } from "../../guide-toc"
import { citer, ResultsHero, SourceList, YearSwitcher } from "../_parts"

export function generateStaticParams() {
  return RESULT_YEARS.map((year) => ({ year }))
}

export const dynamicParams = false

type Props = { params: Promise<{ year: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year } = await params
  const r = RESULTS[year]
  if (!r) return {}
  const path = `/admission/results/${year}`
  return {
    title: `${r.title} | T사관`,
    description: r.description,
    alternates: { canonical: abs(path) },
    openGraph: { url: abs(path), title: r.title, description: r.description },
  }
}

export default async function ResultYearPage({ params }: Props) {
  const { year } = await params
  const r = RESULTS[year]
  if (!r) notFound()
  const path = `/admission/results/${year}`
  const { fix, table } = citer(r.sources)
  const prev = RESULT_YEARS.find((y) => Number(y) === Number(year) - 1)
  const next = RESULT_YEARS.find((y) => Number(y) === Number(year) + 1)

  const toc = [
    { id: "ratio", label: "학교별 경쟁률" },
    { id: "police", label: "경찰대 세부" },
    { id: "quota", label: "모집인원" },
    { id: "cutoff", label: "1차 합격선" },
    { id: "changes", label: "이 해에 바뀐 점" },
    ...(r.notes.length ? [{ id: "notes", label: "다음 입시에 영향" }] : []),
    { id: "faq", label: "자주 묻는 질문" },
    { id: "sources", label: "출처" },
  ]

  return (
    <>
      <JsonLd
        data={graph(
          breadcrumb([
            ["홈", "/"],
            ["입시 총정리", "/admission"],
            ["입시 결과", "/admission/results"],
            [`${year}학년도`, path],
          ]),
          faqPage(r.faq),
          {
            "@type": "Article",
            "@id": abs(`${path}#article`),
            headline: r.title,
            description: r.description,
            inLanguage: "ko-KR",
            url: abs(path),
            dateModified: RESULTS_UPDATED,
            publisher: { "@id": abs("/#organization") },
            isPartOf: { "@id": abs("/#website") },
            citation: r.sources.map((k) => SOURCES[k]?.url).filter(Boolean),
          },
        )}
      />

      <ResultsHero
        title={`${year}학년도 사관학교·경찰대 입시 결과`}
        lead={r.headline}
        status={r.status}
        updated={RESULTS_UPDATED}
        crumb={`${year}학년도`}
      />

      <YearSwitcher current={year} />

      <div className="guide-layout"><aside className="guide-rail"><GuideToc items={toc} note={["언론·의원실 자료 기준", "출처 번호는 맨 아래 목록과 같습니다."]} /></aside><div className="guide-body">
        <Section
          id="ratio"
          title={`${year}학년도 학교별 경쟁률`}
          lead={`${r.examYear}년 여름에 1차 시험을 보고 ${year}년에 입학한 해입니다. 경쟁률은 학교가 보도자료로 내지 않아, 국방부·의원실 자료를 보도한 기사를 출처로 적었습니다.`}
        >
          <Table data={table(r.ratio)} />
        </Section>

        <Section id="police" title="경찰대학 세부" tone="muted">
          <Table data={table(r.police)} />
        </Section>

        <Section id="quota" title={`${year}학년도 모집인원`}>
          <Table data={table(r.quota)} />
          {year === "2027" && (
            <p className="text-sm text-muted-foreground">
              학교별 배점·내신·체력 기준은 <Link href="/admission" className="font-semibold text-primary underline-offset-4 hover:underline">대학별 전형 안내</Link>에 요강 원문 기준으로 정리돼 있습니다.
            </p>
          )}
        </Section>

        <Section id="cutoff" title="1차 합격선(커트라인)" tone="muted">
          <AlertBox tone="info" title={r.cutoff}>
            <p>
              그래서 이 페이지에는 합격선 숫자를 싣지 않았습니다. 내 점수가 어디쯤인지는 실제 1차와 같은 형식의 모의고사를 같은 날 본 사람들 사이에서 확인하는 편이 정확합니다.
            </p>
          </AlertBox>
        </Section>

        <Section id="changes" title={`${year}학년도에 바뀐 점`}>
          <Bullets items={r.changes.map(fix)} />
        </Section>

        {r.notes.length > 0 && (
          <Section id="notes" title="다음 입시에 영향을 주는 소식" tone="muted">
            <Bullets items={r.notes.map(fix)} />
          </Section>
        )}

        <Section id="faq" title="자주 묻는 질문">
          <FaqList items={r.faq} />
        </Section>

        <AdmissionCTA
          cta={{
            kind: "mock",
            title: "2028 사관학교 모의고사 1·2·3회 무료",
            body: "1월 23일, 2월 27일, 3월 27일(토). 실제 1차와 같은 형식으로 풀고 자동 채점과 응시자 중 내 순위를 확인합니다.",
            href: "/promo/mock",
            label: "무료 모의고사 일정 보기",
          }}
        />

        <Section id="sources" title="출처">
          <SourceList keys={r.sources} />
          <p className="text-[13px] text-muted-foreground">
            수치는 기사에 실린 그대로 옮겼습니다. 출처끼리 어긋나는 값은 표 아래에 함께 적었습니다.
            {prev && <> 이전 해: <Link href={`/admission/results/${prev}`} className="underline underline-offset-4">{prev}학년도</Link>.</>}
            {next && <> 다음 해: <Link href={`/admission/results/${next}`} className="underline underline-offset-4">{next}학년도</Link>.</>}
          </p>
        </Section>

        <YearSwitcher current={year} />
      </div></div>
    </>
  )
}
