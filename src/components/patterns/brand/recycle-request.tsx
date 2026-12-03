'use client'

import { useId, useState } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import { BrandButton } from './brand-button'
import { POINTS } from '@/content/brand'
import { recyclePoints, usePointsStore } from '@/lib/store/points'

/**
 * Recycle → Book a pickup.
 *
 * Any brand. The shopper says what is in the bag and sees the points add up,
 * capped per pickup. Vaapsi pieces earn a little extra when the zips and
 * buttons are already off, because that is the slow part of recycling.
 * Points show as pending until the courier delivers the bag.
 */

type ItemId = (typeof POINTS.recycleItems)[number]['id']

export function RecycleRequest() {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [prepared, setPrepared] = useState(0)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const add = usePointsStore((s) => s.add)
  const id = useId()

  const items = POINTS.recycleItems.map((item) => ({ ...item, quantity: counts[item.id] ?? 0 }))
  const pieces = items.reduce((n, i) => n + i.quantity, 0)
  const safePrepared = Math.min(prepared, pieces)
  const { total, capped } = recyclePoints(
    [
      ...items.map((i) => ({ points: i.points, quantity: i.quantity, vaapsiPrepared: 0 })),
      { points: 0, quantity: 0, vaapsiPrepared: safePrepared },
    ],
    POINTS.vaapsiDisruptorBonus,
    POINTS.recycleMaxPerPickup,
  )

  const set = (item: ItemId, value: number) =>
    setCounts((c) => ({ ...c, [item]: Math.max(0, Math.min(20, value)) }))

  if (done) {
    return (
      <Shell>
        <div role="status" className="max-w-lg">
          <span className="flex size-12 items-center justify-center rounded-full bg-positive text-accent-ink">
            <Check className="size-6" aria-hidden />
          </span>
          <h2 className="mt-6 font-display text-3xl font-extrabold uppercase text-ink">
            Pickup booked
          </h2>
          <p className="mt-3 text-ink-muted">
            A courier will be in touch to collect {pieces} {pieces === 1 ? 'piece' : 'pieces'}.{' '}
            {total} Vaapsi Points will be credited once the bag reaches us.
          </p>
          <div className="mt-8">
            <BrandButton href="/" variant="accent">
              Back to Vaapsi
            </BrandButton>
          </div>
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
            <legend className="text-lg font-semibold text-ink">1. What is in the bag?</legend>
            <p className="mt-1 text-sm text-ink-muted">
              Clothes of any brand, worn out or past repair.
            </p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="text-ink">
                    {item.label}
                    <span className="ml-2 text-sm text-ink-muted">{item.points} pts each</span>
                  </span>
                  <Stepper
                    label={item.label}
                    value={item.quantity}
                    onChange={(v) => set(item.id, v)}
                  />
                </li>
              ))}
            </ul>
          </fieldset>

          <fieldset>
            <legend className="text-lg font-semibold text-ink">
              2. Any Vaapsi pieces, ready to recycle?
            </legend>
            <p className="mt-1 text-sm text-ink-muted">
              Vaapsi garments with the zips and buttons already removed earn{' '}
              {POINTS.vaapsiDisruptorBonus} extra points each.
            </p>
            <div className="mt-4 flex items-center justify-between gap-4 border-y border-line py-3">
              <span className="text-ink">Vaapsi pieces, zips and buttons removed</span>
              <Stepper
                label="Prepared Vaapsi pieces"
                value={safePrepared}
                max={pieces}
                onChange={setPrepared}
              />
            </div>
          </fieldset>

          <div>
            <label htmlFor={`${id}-address`} className="text-lg font-semibold text-ink">
              3. Where should we pick it up?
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
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Your points
          </p>
          <p className="mt-2 font-display text-5xl font-extrabold text-rust" aria-live="polite">
            {total}
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            {capped
              ? `That is the most a single pickup earns (${POINTS.recycleMaxPerPickup}). Thank you!`
              : `Up to ${POINTS.recycleMaxPerPickup} points a pickup. Credited when the bag reaches us.`}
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
            Book pickup
          </button>
        </aside>
      </form>
    </Shell>
  )
}

function Stepper({
  label,
  value,
  max = 20,
  onChange,
}: {
  label: string
  value: number
  max?: number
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
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-4" aria-hidden />
        <span className="sr-only">{`More: ${label}`}</span>
      </button>
    </span>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-container px-gutter py-section">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
        Return to recycle
      </p>
      <h1 className="mb-10 mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
        Book a pickup
      </h1>
      {children}
    </div>
  )
}
