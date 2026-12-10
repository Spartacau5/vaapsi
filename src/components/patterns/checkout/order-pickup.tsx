'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Recycle } from 'lucide-react'
import { Stepper } from '../brand/recycle-request'
import { PointsBadge } from '../points-badge'
import { POINTS, recycleRequestCopy } from '@/content/brand'
import { recyclePoints, usePointsStore } from '@/lib/store/points'

/**
 * Old clothes, handed to the courier who brings this order (user, Dec 10).
 *
 * The same items, points and cap as a standalone recycling pickup, without
 * the questions an order already answers: it is collected from the delivery
 * address, when the parcel arrives.
 *
 * The limit is weight (Kanu: 3 kg a delivery, what fits on a bike round).
 * Nobody weighs their laundry, so it is estimated from the item points, which
 * run at ten to the kilo: the 30-point cap and the 3 kg limit are the same.
 */
export function OrderPickup({
  byCourier,
  arrival,
  booked,
  onBook,
  dryRun = false,
}: {
  /** False when every piece is pre-loved: those come from their sellers. */
  byCourier: boolean
  arrival: string
  booked: { pieces: number; points: number } | null
  onBook: (pickup: { pieces: number; points: number }) => void
  /** Preview: book on screen only, without adding points. */
  dryRun?: boolean
}) {
  const copy = recycleRequestCopy.withOrder
  const [open, setOpen] = useState(false)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const addPoints = usePointsStore((s) => s.add)

  const items = POINTS.recycleItems.map((item) => ({ ...item, quantity: counts[item.id] ?? 0 }))
  const pieces = items.reduce((n, item) => n + item.quantity, 0)
  const { raw, total } = recyclePoints(
    items.map((item) => ({ points: item.points, quantity: item.quantity, vaapsiPrepared: 0 })),
    POINTS.vaapsiDisruptorBonus,
    POINTS.recycleMaxPerPickup,
  )
  const full = raw >= POINTS.recycleMaxPerPickup
  const perKg = POINTS.recycleMaxPerPickup / POINTS.recycleMaxKg
  const kg = total / perKg

  if (booked !== null) {
    return (
      <section
        role="status"
        className="flex items-start gap-4 rounded-2xl bg-brand p-5 text-brand-ink"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-ink text-brand">
          <Check className="size-5" strokeWidth={2.5} aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl font-extrabold uppercase leading-none">
            {copy.doneTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-brand-ink-muted">
            {copy.doneBody(booked.pieces, booked.points)}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-labelledby="pickup-heading"
      className="overflow-hidden rounded-2xl bg-brand text-brand-ink"
    >
      <div className="flex items-start gap-4 p-5 tablet:p-6">
        <PointsBadge points={POINTS.recycleMaxPerPickup} upTo size="sm" />
        <div className="min-w-0">
          <h2
            id="pickup-heading"
            className="font-display text-xl font-extrabold uppercase leading-none"
          >
            {copy.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-brand-ink-muted">
            {byCourier ? copy.body(arrival, POINTS.recycleMaxKg) : copy.bodyPreLoved}
          </p>
          {byCourier ? (
            !open && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-terracotta px-5 text-sm font-semibold uppercase tracking-[0.1em] text-terracotta-ink hover:bg-rust"
              >
                <Recycle className="size-4" aria-hidden />
                {copy.start}
              </button>
            )
          ) : (
            <Link
              href="/recycle/request"
              className="mt-4 inline-flex h-11 items-center rounded-full bg-terracotta px-5 text-sm font-semibold uppercase tracking-[0.1em] text-terracotta-ink hover:bg-rust"
            >
              {recycleRequestCopy.nudge.action}
            </Link>
          )}
        </div>
      </div>

      {byCourier && open && (
        <div className="border-x border-b border-line bg-background p-5 text-ink tablet:p-6">
          <h3 className="font-semibold">{copy.itemsHeading}</h3>
          <p className="mt-1 text-sm text-ink-muted">{recycleRequestCopy.itemsHelp}</p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 text-sm">
                  {item.label}
                  <span className="block text-xs text-ink-muted">
                    {recycleRequestCopy.pointsEach(item.points)}
                  </span>
                </span>
                <Stepper
                  label={item.label}
                  value={item.quantity}
                  full={full}
                  onChange={(value) =>
                    setCounts((c) => ({ ...c, [item.id]: Math.max(0, Math.min(20, value)) }))
                  }
                />
              </li>
            ))}
          </ul>

          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold">{copy.weight(kg, POINTS.recycleMaxKg)}</span>
              <span className="text-ink-muted">{recycleRequestCopy.pointsLive(total)}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
              <div
                className="h-full rounded-full bg-terracotta transition-[width]"
                style={{ width: `${(total / POINTS.recycleMaxPerPickup) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-ink-muted" aria-live="polite">
              {full ? copy.full(POINTS.recycleMaxKg) : copy.weightNote}
            </p>
          </div>

          <button
            type="button"
            disabled={pieces === 0}
            onClick={() => {
              if (!dryRun) {
                addPoints({
                  reason: 'recycle',
                  points: total,
                  status: 'pending',
                  note: `${pieces} pieces`,
                })
              }
              onBook({ pieces, points: total })
            }}
            className="btn-primary btn-block mt-5 disabled:opacity-40"
          >
            {copy.submit}
          </button>
        </div>
      )}
    </section>
  )
}
