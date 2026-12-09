'use client'

import Link from 'next/link'
import { ArrowRight, GraduationCap, Minus, Plus } from 'lucide-react'
import { DONATE_STEP, FUND_HREF, loyalty } from '@/content/loyalty'
import { cn } from '@/lib/utils'

export type DonationMode = 'points' | 'rupees'

/**
 * "Give to the education fund" at checkout (Kanu, Dec 9 call): the buying
 * flow is where most people meet Vaapsi, so the fund is offered there, small
 * and optional, with a way to read more.
 *
 * Points by default. With no points to give, rupees instead (they are added to
 * the order total). Any amount: steps of 10, or type one. Controlled: the page
 * owns the amount, since rupees change the total and points the pool.
 */
export function FundDonation({
  pointsAvailable,
  mode,
  onMode,
  amount,
  onAmount,
}: {
  /** Points left in the circle after any spent on this order. */
  pointsAvailable: number
  mode: DonationMode
  onMode: (mode: DonationMode) => void
  amount: number
  onAmount: (amount: number) => void
}) {
  const copy = loyalty.checkoutDonate
  const canPoints = pointsAvailable > 0
  const max = mode === 'points' ? pointsAvailable : 100_000
  const set = (value: number) => onAmount(Math.max(0, Math.min(max, Math.round(value))))

  return (
    <div className="rounded-xl bg-brand p-5 text-brand-ink">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-terracotta text-terracotta-ink">
          <GraduationCap className="size-5" strokeWidth={1.75} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-semibold">{copy.heading}</p>
          <p className="mt-1 text-sm leading-relaxed text-brand-ink-muted">{copy.lede}</p>
          <Link
            href={FUND_HREF}
            target="_blank"
            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
          >
            {copy.learnMore}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div
          role="radiogroup"
          aria-label={copy.modeLabel}
          className="flex rounded-full bg-brand-ink/15 p-1"
        >
          {(['points', 'rupees'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              disabled={m === 'points' && !canPoints}
              onClick={() => {
                onMode(m)
                onAmount(0)
              }}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-semibold transition-colors disabled:opacity-40',
                mode === m ? 'bg-brand-ink text-brand' : 'text-brand-ink',
              )}
            >
              {m === 'points' ? copy.points : copy.rupees}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={copy.fewer}
            disabled={amount <= 0}
            onClick={() => set(amount - DONATE_STEP)}
            className="flex size-9 items-center justify-center rounded-full border border-brand-ink/40 hover:border-brand-ink disabled:opacity-35"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <label className="flex items-center rounded-lg bg-background px-2 text-ink">
            <span className="sr-only">{copy.amountLabel(mode)}</span>
            {mode === 'rupees' && (
              <span aria-hidden className="text-sm">
                ₹
              </span>
            )}
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={max}
              step={DONATE_STEP}
              value={amount}
              onChange={(event) => set(Number(event.target.value) || 0)}
              className="h-9 w-16 bg-transparent text-center text-sm font-semibold tabular-nums focus:outline-none"
            />
          </label>
          <button
            type="button"
            aria-label={copy.more}
            disabled={amount + DONATE_STEP > max}
            onClick={() => set(amount + DONATE_STEP)}
            className="flex size-9 items-center justify-center rounded-full border border-brand-ink/40 hover:border-brand-ink disabled:opacity-35"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs text-brand-ink-muted">
        {canPoints ? copy.available(pointsAvailable) : copy.noPoints}
      </p>
    </div>
  )
}
