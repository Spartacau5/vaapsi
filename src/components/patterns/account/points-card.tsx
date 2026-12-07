'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { loyalty } from '@/content/loyalty'
import { usePool } from '@/lib/store/circle'

/**
 * Vaapsi Points on the account page: the circle's shared balance, what is
 * yours within it, and the way into /account/points (spend, share, give).
 * Reads the device's ledger and circle after mount.
 */
export function PointsCard() {
  const pool = usePool()

  return (
    <Link
      href="/account/points"
      aria-labelledby="points-heading"
      className="group block rounded-xl bg-brand p-6 text-brand-ink transition-shadow hover:shadow-overlay"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="points-heading" className="text-xs font-semibold uppercase tracking-[0.18em]">
          {loyalty.menuLabel}
        </h2>
        <ArrowRight
          className="size-5 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </div>
      <p className="mt-2 font-display text-5xl font-extrabold tabular-nums">{pool.total}</p>
      <p className="mt-1 text-sm text-brand-ink-muted">
        {loyalty.balance.yours} {pool.own} · {loyalty.balance.circle} {pool.circle}
      </p>
      {pool.pending > 0 && (
        <p className="mt-1 text-sm text-brand-ink-muted">{loyalty.balance.pending(pool.pending)}</p>
      )}
    </Link>
  )
}
