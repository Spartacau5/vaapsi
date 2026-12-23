'use client'

import Link from 'next/link'
import { Minus, Plus } from 'lucide-react'
import { PointsBadge } from '../points-badge'
import { loyalty, POINT_STEP } from '@/content/loyalty'
import { cn } from '@/lib/utils'

/**
 * "Use Vaapsi Points" at checkout: a stepper in blocks of 50, up to the
 * smaller of the circle's pool and the order (one point is one rupee).
 * Controlled: the page owns the number, since it changes the total.
 *
 * Lean on purpose (user, Dec 22): the sticker is the balance, the stepper beside
 * it is the choice, and one line explains both.
 */
export function PointsRedeem({
  available,
  max,
  value,
  onChange,
  compact = false,
}: {
  /** The circle's whole pool, on the sticker. */
  available: number
  /** The most this order can take, already in whole blocks. */
  max: number
  value: number
  onChange: (points: number) => void
  /** One slim row, no sticker and no box, for a card that has more in it. */
  compact?: boolean
}) {
  const copy = loyalty.checkout

  if (compact) {
    const enough = max >= POINT_STEP
    return (
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink">{copy.short}</span>
          <span className="block text-xs tabular-nums text-ink-muted">
            {enough
              ? copy.shortExplain(max, available)
              : available > 0
                ? copy.tooFew(POINT_STEP)
                : copy.none}
          </span>
        </span>
        {enough && (
          <span className="flex shrink-0 items-center gap-1">
            <Step
              label={copy.fewer}
              disabled={value <= 0}
              onClick={() => onChange(Math.max(0, value - POINT_STEP))}
            >
              <Minus className="size-4" aria-hidden />
            </Step>
            {/* A fixed width, so the buttons hold still as the figure changes. */}
            <span
              aria-live="polite"
              className={cn(
                'w-16 text-center text-xs font-semibold tabular-nums',
                value > 0 ? 'text-positive' : 'text-ink-muted',
              )}
            >
              {copy.using(value)}
            </span>
            <Step
              label={copy.more}
              disabled={value + POINT_STEP > max}
              onClick={() => onChange(Math.min(max, value + POINT_STEP))}
            >
              <Plus className="size-4" aria-hidden />
            </Step>
          </span>
        )}
      </div>
    )
  }

  if (max < POINT_STEP) {
    return (
      <div className="flex items-center gap-4 rounded-xl border border-line p-4">
        <PointsBadge points={available} prefix="" size="sm" label={copy.balance(available)} />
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
    <div className="rounded-xl border border-line p-4">
      <div className="flex items-center gap-2 sm:gap-3">
        <PointsBadge points={available} prefix="" size="sm" label={copy.balance(available)} />
        <Step
          label={copy.fewer}
          disabled={value <= 0}
          onClick={() => onChange(Math.max(0, value - POINT_STEP))}
        >
          <Minus className="size-4" aria-hidden />
        </Step>
        <span className="flex min-w-0 flex-1 flex-col items-center text-center" aria-live="polite">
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
      <p className="mt-3 text-xs text-ink-muted">{copy.explain(POINT_STEP, max)}</p>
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
      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-ink hover:border-ink disabled:opacity-35 desktop:size-9"
    >
      {children}
    </button>
  )
}
