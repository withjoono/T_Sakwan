import Link from "next/link"
import { TEACHERS, type Teacher } from "@/lib/about"

/*
 * 국어·수학·영어 강사진 — 명단·이력은 lib/about.ts 의 TEACHERS 가 원본.
 * full: /about 카드(사진·과목·이력) / compact: 메인 '운영진과 강사진' 아래 얼굴 줄
 */

function Photo({ t, size }: { t: Teacher; size: number }) {
  if (t.img) {
    return (
      <img
        src={t.img}
        alt={`${t.subject} ${t.name} 선생님`}
        width={size}
        height={size}
        loading="lazy"
        className="teacher-photo"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <span className="teacher-photo teacher-initial" aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {t.name.slice(0, 1)}
    </span>
  )
}

export function TeacherCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {TEACHERS.map((t) => (
        <article key={t.key} className="rounded-2xl border border-gray-200 bg-white p-6 text-center">
          <div className="flex justify-center">
            <Photo t={t} size={112} />
          </div>
          <p className="mt-4 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{t.subject}</p>
          <h3 className="mt-2 text-xl font-bold text-gray-900">
            {t.name} <span className="text-sm font-medium text-gray-500">선생님</span>
          </h3>
          {t.sub && <p className="mt-1 text-sm text-gray-600">{t.sub}</p>}
          {t.career.length > 0 && (
            <ul className="mt-4 space-y-1.5 border-t border-gray-100 pt-4 text-left text-sm text-gray-700">
              {t.career.map((c) => (
                <li key={c} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-gray-400" />
                  {c}
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  )
}

export function TeacherStrip() {
  return (
    <div className="home-teachers">
      <p className="home-teachers-label">국어 · 수학 · 영어 강사진</p>
      <ul>
        {TEACHERS.map((t) => (
          <li key={t.key}>
            <Link href="/about#teachers">
              <Photo t={t} size={64} />
              <span>
                <small>{t.subject}</small>
                <b>{t.name} 선생님</b>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
