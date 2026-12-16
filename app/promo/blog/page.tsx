import { BLOG_POSTS } from "@/lib/blog-posts"
import type { Metadata } from "next"
import JsonLd from "@/components/json-ld"
import { abs, breadcrumb, graph } from "@/lib/seo"
import Link from "next/link";
import { Newspaper, ArrowRight, Calendar, Tag } from "lucide-react";
import { PromoHero, PromoSection, FinalCTA } from "../_components";

export const metadata: Metadata = {
  title: "블로그 · 사관·경찰 입시 인사이트 — T 사관",
  description:
    "육·해·공사·국간사·경찰대 진학을 위한 1차 필기·2차 면접·체력·생기부 전략 인사이트. 사관·경찰 준비에 바로 쓰는 정보를 정리해 전합니다.",
  alternates: { canonical: abs("/promo/blog") },
  openGraph: {
    url: abs("/promo/blog"),
    title: "블로그 · 사관·경찰 입시 인사이트 — T 사관",
    description:
      "육·해·공사·국간사·경찰대 진학을 위한 1차 필기·2차 면접·체력·생기부 전략 인사이트. 사관·경찰 준비에 바로 쓰는 정보를 정리해 전합니다.",
  },
};

const POSTS = BLOG_POSTS.map((post, i) => ({ ...post, href: `/promo/blog/${post.slug}`, featured: i === 0 }));

const CATEGORIES = [
  "전체",
  "학원 선택",
  "지원 전략",
  "면접 대비",
  "체력·2차",
  "생기부",
  "모의고사",
  "멘토링",
];

export default function PromoBlogPage() {
  const featured = POSTS.find((p) => p.featured) ?? POSTS[0];
  const rest = POSTS.filter((p) => p !== featured);

  return (
    <>
      <JsonLd data={graph(breadcrumb([["홈", "/"], ["T 사관 소개", "/promo"], ["블로그", "/promo/blog"]]))} />
    <main>
      <PromoHero
        badge="블로그 · 사관·경찰 입시 인사이트"
        Icon={Newspaper}
        title="사관·경찰 합격이 가까워지는"
        highlight="입시 이야기"
        body="1차 필기·2차 면접·체력·생기부까지, 육·해·공사·국간사·경찰대 준비에 바로 쓰는 정보를 정리해 전합니다."
        primaryHref="/"
        primaryLabel="준비 시작하기"
        secondaryHref="/promo/guide"
        secondaryLabel="사용법 먼저 보기"
      />

      {/* 카테고리 필터 (표시용) */}
      <PromoSection>
        <div className="-mt-4 flex flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map((c, i) => (
            <span
              key={c}
              className={
                i === 0
                  ? "inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground"
                  : "inline-flex items-center gap-1.5 rounded-full border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground"
              }
            >
              {i === 0 && <Tag className="h-3.5 w-3.5" />}
              {c}
            </span>
          ))}
        </div>

        {/* 대표 글 */}
        <Link
          href={featured.href}
          className="group mt-10 grid gap-6 overflow-hidden rounded-2xl border bg-card p-6 transition-colors hover:bg-accent sm:grid-cols-2 sm:p-8"
        >
          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {featured.category}
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {featured.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {featured.excerpt}
            </p>
            <div className="mt-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {featured.date}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-primary">
                자세히 읽기
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
          <div className="flex items-center justify-center rounded-2xl bg-[#eef1ef] p-10">
            <Newspaper className="h-16 w-16 text-primary/40" />
          </div>
        </Link>
      </PromoSection>

      {/* 글 목록 */}
      <PromoSection tone="muted" title="최근 글" subtitle="사관·경찰 준비에 바로 쓰는 이야기들">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.title}
              href={post.href}
              className="group flex flex-col rounded-2xl border bg-card p-6 transition-colors hover:bg-accent"
            >
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {post.category}
              </span>
              <h3 className="mt-4 text-lg font-semibold leading-snug text-foreground">
                {post.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {post.excerpt}
              </p>
              <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-primary">
                  읽기
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </PromoSection>

      <FinalCTA
        Icon={Newspaper}
        title="이론은 여기까지, 이제 내 지원 전략으로"
        body="글로 읽은 전략을 내 목표 학교에 바로 적용해 보세요. 전용 모의고사와 합격생 멘토링이 준비를 이어 줍니다."
        primaryHref="/mock"
        primaryLabel="모의고사 체험하기"
      />
    </main>
    </>
  );
}
