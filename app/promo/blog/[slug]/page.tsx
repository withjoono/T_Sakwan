import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BLOG_POSTS } from "@/lib/blog-posts"
import { abs, breadcrumb, graph } from "@/lib/seo"
import JsonLd from "@/components/json-ld"

export function generateStaticParams() { return BLOG_POSTS.map(p => ({ slug: p.slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = BLOG_POSTS.find(p => p.slug === slug)
  if (!post) return {}
  return { title: `${post.title} | T사관`, description: post.excerpt, alternates: { canonical: abs(`/promo/blog/${slug}`) }, openGraph: { type: "article", url: abs(`/promo/blog/${slug}`), title: post.title, description: post.excerpt, publishedTime: post.date, modifiedTime: post.date } }
}
export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = BLOG_POSTS.find(p => p.slug === slug)
  if (!post) notFound()
  return <main><JsonLd data={graph(breadcrumb([["홈", "/"], ["입시 이야기", "/promo/blog"], [post.title, `/promo/blog/${slug}`]]), { "@type": "Article", headline: post.title, description: post.excerpt, datePublished: post.date, dateModified: post.date, author: { "@id": abs("/#organization") }, publisher: { "@id": abs("/#organization") }, mainEntityOfPage: abs(`/promo/blog/${slug}`) })} />
    <article className="mx-auto max-w-3xl px-6 py-12 md:py-16">
      <Link href="/promo/blog" className="text-sm text-muted-foreground">← 입시 이야기 전체</Link>
      <p className="eyebrow mt-8">{post.category} · T사관 편집팀</p>
      <h1 className="mt-4 text-3xl font-bold leading-relaxed md:text-4xl">{post.title}</h1>
      <p className="mt-5 leading-8 text-muted-foreground">{post.excerpt}</p>
      <time dateTime={post.date} className="mt-4 block text-sm text-muted-foreground">작성·검토 {post.date}</time>
      {post.sections.map(s => <section key={s.title} className="mt-10 border-t pt-8"><h2 className="text-xl font-bold">{s.title}</h2><p className="mt-4 text-base leading-8">{s.body}</p></section>)}
      <aside className="mt-10 rounded-2xl border bg-white p-6"><h2 className="font-bold">공식 기준과 함께 읽기</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">이 글은 학습 준비를 돕는 편집 안내입니다. 지원자격·전형 일정·평가 기준의 최종 근거는 지원 학년도의 학교별 공식 공고입니다. 전년도 요강을 다음 학년도의 확정 기준으로 적용하지 마세요.</p><Link href="/admission" className="mt-3 inline-block underline">학교별 전형안내와 공식 출처 확인</Link></aside>
      <div className="mt-8 flex flex-wrap gap-4"><Link href={post.action} className="solid-link">관련 준비 화면 열기 →</Link><Link href="/promo/blog" className="quiet-link">다른 입시 이야기 읽기</Link></div>
    </article></main>
}
