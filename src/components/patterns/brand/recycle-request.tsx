'use client'

import { useId, useState } from 'react'
import { CalendarClock, Check, Minus, Plus } from 'lucide-react'
import { BrandButton } from './brand-button'
import { PointsBadge } from '../points-badge'
import { POINTS, recycleRequestCopy as copy, type PickupWhen } from '@/content/brand'
import { recyclePoints, usePointsStore } from '@/lib/store/points'
import { cn } from '@/lib/utils'

/**
 * Recycle → Book a pickup.
 *
 * Any brand. The shopper says what is in the bag and sees the points add up,
 * capped per pickup. Vaapsi pieces earn a little extra when the zips and
 * buttons are already off, because that is the slow part of recycling.
 * Points show as pending until the courier delivers the bag.
 *
 * Kanu, Dec 3:
 * - the points per item sit in their own column, so they read at a glance;
 * - when the pickup happens is said up front and chosen in the form: within
 *   15–30 days, or with the next Vaapsi delivery;
 * - opened from checkout (`fromCheckout`), "with my next order" is chosen
 *   already, since an order is on its way.
 *
 * The running total is the points stamp (`PointsBadge`), not a bare number.
 */

type ItemId = (typeof POINTS.recycleItems)[number]['id']

export function RecycleRequest({ fromCheckout = false }: { fromCheckout?: boolean }) {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [prepared, setPrepared] = useState(0)
  const [when, setWhen] = useState<PickupWhen>(fromCheckout ? 'next-order' : 'window')
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const add = usePointsStore((s) => s.add)
  const id = useId()

  const items = POINTS.recycleItems.map((item) => ({ ...item, quantity: counts[item.id] ?? 0 }))
  const pieces = items.reduce((n, i) => n + i.quantity, 0)
  const safePrepared = Math.min(prepared, pieces)
  const { raw, total } = recyclePoints(
    [
      ...items.map((i) => ({ points: i.points, quantity: i.quantity, vaapsiPrepared: 0 })),
      { points: 0, quantity: 0, vaapsiPrepared: safePrepared },
    ],
    POINTS.vaapsiDisruptorBonus,
    POINTS.recycleMaxPerPickup,
  )

  // A pickup is one courier's share of a bike load: once it is worth the cap,
  // nothing more can be added (Kanu, Dec 9). Taking things away still works.
  const full = raw >= POINTS.recycleMaxPerPickup

  const set = (item: ItemId, value: number) =>
    setCounts((c) => ({ ...c, [item]: Math.max(0, Math.min(20, value)) }))

  if (done) {
    return (
      <Shell>
        <div role="status" className="flex max-w-xl items-start gap-6">
          <div>
            <span className="flex size-12 items-center justify-center rounded-full bg-positive text-accent-ink">
              <Check className="size-6" aria-hidden />
            </span>
            <h2 className="mt-6 font-display text-3xl font-extrabold uppercase text-ink">
              {copy.doneTitle}
            </h2>
            <p className="mt-3 text-ink-muted">
              {copy.doneBody(pieces, total, copy.doneWhen[when])}
            </p>
            <div className="mt-8">
              <BrandButton href="/" variant="accent">
                {copy.doneBack}
              </BrandButton>
            </div>
          </div>
          <PointsBadge points={total} size="md" className="hidden shrink-0 tablet:inline-flex" />
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      <form
        className="grid gap-12 desktop:grid-cols-[1fr_20rem]"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          if (pieces === 0) return setError('Add at least one piece.')
          if (String(data.get('address') ?? '').trim().length < 10)
            return setError('Add the pickup address.')
          add({ reason: 'recycle', points: total, status: 'pending', note: `${pieces} pieces` })
          setDone(true)
        }}
      >
        <div className="space-y-12">
          <fieldset>
            <legend className="text-lg font-semibold text-ink">{copy.itemsHeading}</legend>
            <p className="mt-1 text-sm text-ink-muted">{copy.itemsHelp}</p>
            {/*
              A real table: item, points each, how many. The points have a
              column of their own so they can be read down at a glance, rather
              than trailing each name in small grey type.
            */}
            <table className="mt-4 w-full border-y border-line text-left">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                  <th scope="col" className="py-2.5 font-semibold">
                    {copy.columns.item}
                  </th>
                  <th scope="col" className="w-24 py-2.5 text-right font-semibold">
                    {copy.columns.points}
                  </th>
                  <th scope="col" className="w-36 py-2.5 text-right font-semibold">
                    <span className="sr-only tablet:not-sr-only">{copy.columns.count}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line border-t border-line">
                {items.map((item) => (
                  <tr key={item.id}>
                    <th scope="row" className="py-3 pr-3 font-normal text-ink">
                      {item.label}
                    </th>
                    <td className="py-3 text-right">
                      <span className="inline-flex min-w-[3.25rem] justify-center rounded-full bg-terracotta/15 px-2.5 py-1 text-sm font-semibold tabular-nums text-rust">
                        {copy.pointsEach(item.points)}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end">
                        <Stepper
                          label={item.label}
                          value={item.quantity}
                          full={full}
                          onChange={(v) => set(item.id, v)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </fieldset>

          <fieldset>
            <legend className="text-lg font-semibold text-ink">{copy.preparedHeading}</legend>
            <p className="mt-1 text-sm text-ink-muted">
              {copy.preparedHelp(POINTS.vaapsiDisruptorBonus)}
            </p>
            <div className="mt-4 flex items-center justify-between gap-4 border-y border-line py-3">
              <span className="text-ink">{copy.preparedLabel}</span>
              <Stepper
                label="Prepared Vaapsi pieces"
                value={safePrepared}
                max={pieces}
                full={full}
                onChange={setPrepared}
              />
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-lg font-semibold text-ink">{copy.whenHeading}</legend>
            {fromCheckout && <p className="mt-1 text-sm text-ink-muted">{copy.fromCheckout}</p>}
            <div className="mt-4 grid gap-3 tablet:grid-cols-2">
              {copy.when.map((option) => (
                <label
                  key={option.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2',
                    when === option.id
                      ? 'border-ink bg-surface'
                      : 'border-line hover:border-line-strong',
                  )}
                >
                  <input
                    type="radio"
                    name="when"
                    value={option.id}
                    checked={when === option.id}
                    onChange={() => setWhen(option.id)}
                    className="mt-0.5 accent-[hsl(var(--ink))]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-ink">{option.label}</span>
                    <span className="mt-0.5 block text-xs text-ink-muted">{option.note}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor={`${id}-address`} className="text-lg font-semibold text-ink">
              {copy.addressHeading}
            </label>
            <textarea
              id={`${id}-address`}
              name="address"
              rows={3}
              autoComplete="street-address"
              className="mt-3 w-full rounded-lg border border-line bg-surface-raised p-3 text-ink focus:border-ink focus:outline-none"
            />
          </div>
        </div>

        <aside className="h-fit rounded-xl bg-surface p-6 desktop:sticky desktop:top-24">
          <div className="flex items-center gap-5">
            <PointsBadge points={total} size="lg" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
                {copy.pointsHeading}
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {full
                  ? copy.pointsCapped(POINTS.recycleMaxPerPickup)
                  : copy.pointsNote(POINTS.recycleMaxPerPickup)}
              </p>
            </div>
          </div>
          {/* The badge is an image; this is what a screen reader hears change. */}
          <p className="sr-only" aria-live="polite">
            {copy.pointsLive(total)}
          </p>
          {error !== null && (
            <p role="alert" className="mt-4 text-sm font-medium text-accent">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-accent text-sm font-semibold uppercase tracking-[0.14em] text-accent-ink transition-colors hover:bg-ink"
          >
            {copy.submit}
          </button>
        </aside>
      </form>
    </Shell>
  )
}

export function Stepper({
  label,
  value,
  max = 20,
  full = false,
  onChange,
}: {
  label: string
  value: number
  max?: number
  /** The pickup is at its points cap: no more of anything. */
  full?: boolean
  onChange: (value: number) => void
}) {
  const btn =
    'flex size-9 items-center justify-center rounded-full border border-line text-ink hover:border-ink disabled:opacity-35'
  return (
    <span className="flex items-center gap-3">
      <button
        type="button"
        className={btn}
        disabled={value === 0}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-4" aria-hidden />
        <span className="sr-only">{`Fewer: ${label}`}</span>
      </button>
      <span className="w-6 text-center tabular-nums text-ink" aria-label={`${label}: ${value}`}>
        {value}
      </span>
      <button
        type="button"
        className={btn}
        disabled={full || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-4" aria-hidden />
        <span className="sr-only">{`More: ${label}`}</span>
      </button>
    </span>
  )
}

/** The page head: kicker, title, one line of standfirst, and when we come. */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-container px-gutter py-section">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">{copy.kicker}</p>
        <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
          {copy.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">{copy.standfirst}</p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-medium text-ink">
          <CalendarClock className="size-4 shrink-0 text-rust" strokeWidth={1.75} aria-hidden />
          {copy.timing}
        </p>
      </div>
      {children}
    </div>
  )
}
