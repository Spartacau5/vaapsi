'use client'

import { useEffect, useState } from 'react'
import { balance, usePointsStore } from '@/lib/store/points'

/**
 * Vaapsi Points on the account hub. Reads the on-device ledger (see
 * lib/store/points.ts), so it renders after mount to avoid a hydration
 * mismatch with the server's empty state.
 */
export function PointsCard() {
  const entries = usePointsStore((s) => s.entries)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const { credited, pending } = balance(mounted ? entries : [])

  return (
    <section aria-labelledby="points-heading" className="rounded-xl bg-brand p-6 text-brand-ink">
      <h2 id="points-heading" className="text-xs font-semibold uppercase tracking-[0.18em]">
        Vaapsi Points
      </h2>
      <p className="mt-2 font-display text-5xl font-extrabold">{credited}</p>
      <p className="mt-1 text-sm text-brand-ink-muted">
        {pending > 0
          ? `${pending} more on the way from a recycling pickup.`
          : 'Earned by refurbishing and recycling.'}
      </p>
      {mounted && entries.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-brand-ink/20 pt-4 text-sm">
          {entries.slice(0, 5).map((e) => (
            <li key={e.id} className="flex justify-between gap-4">
              <span>
                {e.reason === 'refurbish' ? 'Refurbished' : 'Recycled'}: {e.note}
                {e.status === 'pending' && <span className="text-brand-ink-muted"> (pending)</span>}
              </span>
              <span className="tabular-nums">+{e.points}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
