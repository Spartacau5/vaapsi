import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PointsHub } from '@/components/patterns/account/points-hub'
import { loyalty } from '@/content/loyalty'

export const metadata: Metadata = {
  title: loyalty.page.title,
  robots: { index: false, follow: false },
}

/**
 * Vaapsi Points: the loyalty programme's home. Balance, earning, your circle,
 * giving, history. Spending happens at checkout. See content/loyalty.ts.
 */
export default function PointsPage() {
  const copy = loyalty.page
  return (
    <div className="mx-auto max-w-container px-gutter pb-section pt-8">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {copy.back}
      </Link>
      <div className="mb-10 mt-6 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
          {copy.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">{copy.lede}</p>
      </div>
      <PointsHub />
    </div>
  )
}
