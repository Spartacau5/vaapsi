'use client'

import Link from 'next/link'
import { Minus, Plus } from 'lucide-react'
import { PointsBadge } from '../points-badge'
import { loyalty, POINT_STEP } from '@/content/loyalty'
import { formatInr } from '@/lib/format/currency'
import { cn } from '@/lib/utils'

/**
 * "Use Vaapsi Points" at checkout: a stepper in blocks of 50, up to the
 * smaller of the circle's pool and the order (one point is one rupee).
 * Controlled: the page owns the number, since it changes the total.
 */
export function PointsRedeem({
  available,
  max,
  value,
  onChange,
}: {
  /** The circle's whole pool, for the line under the heading. */
  available: number
  /** The most this order can take, already in whole blocks. */
  max: number
  value: number
  onChange: (points: number) => void
}) {
  const copy = loyalty.checkout

  if (max < POINT_STEP) {
    return (
      <div className="flex items-center gap-4 rounded-xl border border-line p-4">
        <PointsBadge points={available} prefix="" size="sm" />
        <p className="text-sm text-ink-muted">
          {available > 0 ? copy.tooFew(POINT_STEP) : copy.none}{' '}
          <Link href="/account/points" className="underline underline-offset-2">
            {loyalty.menuLabel}
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-line p-4 tablet:flex-row tablet:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <PointsBadge points={available} prefix="" size="sm" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{copy.available(available)}</p>
          <p className="text-sm text-positive">{copy.upTo(formatInr(max * 100))}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{copy.rule(POINT_STEP)}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line pt-4 tablet:border-0 tablet:pt-0">
        <Step
          label={copy.fewer}
          disabled={value <= 0}
          onClick={() => onChange(Math.max(0, value - POINT_STEP))}
        >
          <Minus className="size-4" aria-hidden />
        </Step>
        <span className="flex min-w-[5rem] flex-col items-center" aria-live="polite">
          <span
            className={cn(
              'text-sm font-semibold tabular-nums',
              value > 0 ? 'text-positive' : 'text-ink-muted',
            )}
          >
            {copy.using(value)}
          </span>
          {value > 0 && (
            <span className="text-xs tabular-nums text-ink-muted">{copy.usingPoints(value)}</span>
          )}
        </span>
        <Step
          label={copy.more}
          disabled={value + POINT_STEP > max}
          onClick={() => onChange(Math.min(max, value + POINT_STEP))}
        >
          <Plus className="size-4" aria-hidden />
        </Step>
      </div>
    </div>
  )
}

function Step({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-full border border-line text-ink hover:border-ink disabled:opacity-35"
    >
      {children}
    </button>
  )
}
