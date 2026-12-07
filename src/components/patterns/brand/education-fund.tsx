'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { FUND, fundCopy } from '@/content/loyalty'
import { usePointsStore } from '@/lib/store/points'

/**
 * The education fund's dashboard, on Our story (/story#fund; Kanu, Dec 3): how
 * many points have been given, how many students they reached, where they went
 * and what happened lately.
 *
 * ⚠️ Illustrative figures (FUND in content/loyalty.ts), and the page says so.
 * What this visitor gave from this device (their "donate" entries) is added to
 * the total, so giving shows up here at once.
 */
export function EducationFund() {
  const entries = usePointsStore((s) => s.entries)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const mine = mounted
    ? entries
        .filter((e) => e.reason === 'donate')
        .reduce((sum, e) => sum + Math.abs(e.points) + (e.fromCircle ?? 0), 0)
    : 0
  const fmt = (n: number) => n.toLocaleString('en-IN')

  return (
    <section
      id="fund"
      aria-labelledby="fund-heading"
      className="scroll-mt-24 bg-brand text-brand-ink"
    >
      <div className="mx-auto max-w-container px-gutter py-section-tight desktop:py-section">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-muted">
          {fundCopy.eyebrow}
        </p>
        <h2
          id="fund-heading"
          className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none"
        >
          {fundCopy.title}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-ink-muted">
          {fundCopy.lede}
        </p>

        {/* ---- The three numbers */}
        <dl className="mt-10 grid gap-6 tablet:grid-cols-3">
          <Stat label={fundCopy.donated} value={fmt(FUND.pointsDonated + mine)} />
          <Stat label={fundCopy.students} value={fmt(FUND.studentsSupported)} />
          <Stat label={fundCopy.donors} value={fmt(FUND.donors + (mine > 0 ? 1 : 0))} />
        </dl>
        {mine > 0 && (
          <p className="mt-4 text-sm font-semibold" role="status">
            {fundCopy.yours(mine)}
          </p>
        )}

        <div className="mt-12 grid gap-12 desktop:grid-cols-2">
          {/* ---- Where it goes: one bar per use, labelled with its share */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em]">
              {fundCopy.allocationsHeading}
            </h3>
            <ul className="mt-5 space-y-4">
              {FUND.allocations.map((a) => (
                <li key={a.label}>
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span>{a.label}</span>
                    <span className="font-semibold tabular-nums">{a.share}%</span>
                  </div>
                  <div
                    aria-hidden
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-ink/15"
                  >
                    <div
                      className="h-full rounded-full bg-terracotta"
                      style={{ width: `${a.share}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* ---- Lately */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em]">
              {fundCopy.updatesHeading}
            </h3>
            <ol className="mt-5 space-y-4 border-l border-brand-ink/25 pl-5">
              {FUND.updates.map((u) => (
                <li key={u.when} className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-terracotta"
                  />
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-ink-muted">
                    {u.when}
                  </p>
                  <p className="mt-0.5 text-sm">{u.what}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-brand-ink/20 pt-6">
          <p className="max-w-xl text-xs text-brand-ink-muted">{fundCopy.illustrative}</p>
          <Link
            href="/account/points#donate-heading"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-terracotta px-6 text-sm font-semibold uppercase tracking-[0.1em] text-terracotta-ink hover:bg-rust"
          >
            {fundCopy.give}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-brand-ink/10 p-5">
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-ink-muted">
        {label}
      </dt>
      <dd className="mt-2 font-display text-4xl font-extrabold tabular-nums">{value}</dd>
    </div>
  )
}
