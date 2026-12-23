'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { FUND, fundCopy } from '@/content/loyalty'
import { usePointsStore } from '@/lib/store/points'

/**
 * The Education Project's dashboard (Kanu, Dec 3 and Dec 9): points given,
 * students and schools reached, what it funds, the partner NGOs who deliver
 * it, and (once there are any) the payments made to them.
 *
 * Students and schools are real; points and donors are illustrative (FUND in
 * content/loyalty.ts), and the page says which is which.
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

        {/* ---- The numbers */}
        <dl className="mt-10 grid grid-cols-2 gap-4 desktop:grid-cols-4">
          <Stat label={fundCopy.students} value={fmt(FUND.students)} />
          <Stat label={fundCopy.schools} value={fmt(FUND.schools)} />
          <Stat label={fundCopy.donated} value={fmt(FUND.pointsDonated + mine)} />
          <Stat label={fundCopy.donors} value={fmt(FUND.donors + (mine > 0 ? 1 : 0))} />
        </dl>
        {mine > 0 && (
          <p className="mt-4 text-sm font-semibold" role="status">
            {fundCopy.yours(mine)}
          </p>
        )}

        <div className="mt-12 grid gap-12 desktop:grid-cols-2">
          {/* ---- What it funds */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em]">
              {fundCopy.focusHeading}
            </h3>
            <ul className="mt-5 space-y-4">
              {FUND.focus.map((f) => (
                <li key={f.label} className="flex gap-3">
                  <span
                    aria-hidden
                    className="mt-1.5 size-2.5 shrink-0 rounded-full bg-terracotta"
                  />
                  <span>
                    <span className="block text-sm font-semibold">{f.label}</span>
                    <span className="block text-sm text-brand-ink-muted">{f.note}</span>
                  </span>
                </li>
              ))}
            </ul>

            <h3 className="mt-10 text-sm font-semibold uppercase tracking-[0.14em]">
              {fundCopy.paymentsHeading}
            </h3>
            <p className="mt-3 text-sm text-brand-ink-muted">{fundCopy.paymentsNote}</p>
          </div>

          {/* ---- Partners, openly */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em]">
              {fundCopy.partnersHeading}
            </h3>
            <ul className="mt-5 space-y-4">
              {FUND.partners.map((p) => (
                <li key={p.name} className="rounded-xl bg-brand-ink/10 p-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="shrink-0 rounded-lg bg-white px-3 py-2">
                      <Image
                        src={p.logo}
                        alt={`${p.name} logo`}
                        width={768}
                        height={287}
                        className="h-10 w-auto"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-xl font-extrabold uppercase leading-none">
                        {p.name}
                      </p>
                      <p className="mt-1 text-xs text-brand-ink-muted">
                        {p.fullName} · {p.place}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed">{p.about}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full bg-terracotta px-3 py-1 text-xs font-semibold text-terracotta-ink">
                      {fundCopy.partnerProgrammes(p.programmes)}
                    </span>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      {fundCopy.partnerVisit(p.name)}
                      <ArrowUpRight className="size-4" aria-hidden />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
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
    // The figure sits at the bottom, so a label that wraps never misaligns it.
    <div className="flex flex-col rounded-xl bg-brand-ink/10 p-4 tablet:p-5">
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-ink-muted">
        {label}
      </dt>
      <dd className="mt-auto pt-2 font-display text-[1.375rem] font-extrabold tabular-nums leading-tight tablet:text-3xl desktop:text-4xl">
        {value}
      </dd>
    </div>
  )
}
