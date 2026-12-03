'use client'

import Image from 'next/image'
import { Hammer, PackageCheck, Scissors, Sparkles, Truck, Warehouse } from 'lucide-react'
import { Reveal } from '@/components/patterns/reveal'
import { customise, makers, placements, trinkets, type MakerId } from '@/content/customise'
import { formatInr } from '@/lib/format/currency'
import { PHOTO_QUALITY } from '@/lib/image'
import type { Customisation } from '@/lib/store/customisations'
import type { CartLine } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * "How your piece gets made": the supply chain of a customised piece, drawn as
 * a route. Picked at Vaapsi → to whoever does the work → back to Vaapsi for a
 * check and the passport entry → to you.
 *
 * Only shown when something in the bag has additions. Partners stay generic on
 * the product page; this is where the shopper, having chosen, sees the detail.
 */
export function MakingJourney({
  lines,
  byProduct,
}: {
  lines: readonly CartLine[]
  byProduct: Readonly<Record<string, readonly Customisation[]>>
}) {
  const customised = lines.filter((line) => (byProduct[line.product.id] ?? []).length > 0)
  if (customised.length === 0) return null

  return (
    <section
      aria-labelledby="journey-heading"
      className="rounded-2xl bg-brand p-6 text-brand-ink tablet:p-8"
    >
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-muted">
        <Sparkles className="size-4" aria-hidden />
        Made to order
      </p>
      <h2
        id="journey-heading"
        className="mt-2 font-display text-2xl font-extrabold uppercase leading-none"
      >
        {customise.journey.heading}
      </h2>
      <p className="mt-3 max-w-lg text-sm text-brand-ink-muted">{customise.journey.lede}</p>

      <div className="mt-8 space-y-10">
        {customised.map((line) => (
          <PieceJourney key={line.id} line={line} items={byProduct[line.product.id] ?? []} />
        ))}
      </div>

      <p className="mt-8 text-xs text-brand-ink-muted">{customise.journey.placeholder}</p>
    </section>
  )
}

const MAKER_ICON: Record<MakerId, typeof Hammer> = {
  studio: Scissors,
  metalwork: Hammer,
  embroiderers: Sparkles,
}

type Stop = {
  key: string
  icon: typeof Hammer
  title: string
  note: string
  meta?: string
  /** Label on the link leading *to* this stop. */
  via?: string
  highlight?: boolean
}

function PieceJourney({ line, items }: { line: CartLine; items: readonly Customisation[] }) {
  const resolved = items
    .map((item) => ({
      trinket: trinkets.find((t) => t.id === item.trinketId),
      placement: placements.find((p) => p.id === item.placementId),
    }))
    .filter(
      (
        entry,
      ): entry is {
        trinket: NonNullable<typeof entry.trinket>
        placement: NonNullable<typeof entry.placement>
      } => entry.trinket !== undefined && entry.placement !== undefined,
    )

  // One stop per maker, in a stable order: in-house first, then partners.
  const order: MakerId[] = ['studio', 'metalwork', 'embroiderers']
  const usedMakers = order.filter((m) => resolved.some((r) => r.trinket.maker === m))

  const stops: Stop[] = [
    {
      key: 'picked',
      icon: Warehouse,
      title: customise.journey.picked,
      note: customise.journey.pickedNote,
    },
  ]
  for (const maker of usedMakers) {
    const here = resolved.filter((r) => r.trinket.maker === maker)
    const days = Math.max(...here.map((r) => r.trinket.leadDays))
    stops.push({
      key: maker,
      icon: MAKER_ICON[maker],
      title: makers[maker].label,
      note: here.map((r) => `${r.trinket.label}, ${r.placement.label.toLowerCase()}`).join(' · '),
      meta: customise.journey.working(days),
      via:
        makers[maker].transitDays > 0
          ? customise.journey.travel(makers[maker].transitDays)
          : undefined,
      highlight: true,
    })
  }
  const partnerTransit = Math.max(0, ...usedMakers.map((m) => makers[m].transitDays))
  if (partnerTransit > 0) {
    stops.push({
      key: 'back',
      icon: PackageCheck,
      title: customise.journey.back,
      note: customise.journey.backNote,
      via: customise.journey.travel(partnerTransit),
    })
  }
  stops.push({
    key: 'you',
    icon: Truck,
    title: customise.journey.toYou,
    note:
      partnerTransit > 0
        ? customise.journey.toYouNote
        : `${customise.journey.backNote} ${customise.journey.toYouNote}`,
  })

  const total = resolved.reduce((sum, r) => sum + r.trinket.priceInr, 0)

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-brand-forest">
          <Image
            src={line.product.primaryImage.url}
            alt=""
            fill
            sizes="44px"
            quality={PHOTO_QUALITY}
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{line.product.title}</p>
          <p className="text-xs text-brand-ink-muted">
            {resolved.map((r) => r.trinket.label).join(' + ')} · {formatInr(total)}
          </p>
        </div>
      </div>

      <ol className="mt-6 flex flex-col tablet:flex-row">
        {stops.map((stop, i) => {
          const Icon = stop.icon
          return (
            <li key={stop.key} className="flex flex-1 flex-row tablet:flex-col">
              {/* The rail: node + link, vertical on a phone, horizontal from tablet. */}
              <div className="flex flex-col items-center tablet:flex-row">
                <Reveal delay={i * 0.12}>
                  <span
                    className={cn(
                      'flex size-12 shrink-0 items-center justify-center rounded-full border-2',
                      stop.highlight
                        ? 'border-terracotta bg-terracotta text-terracotta-ink'
                        : 'border-brand-ink/60 text-brand-ink',
                    )}
                  >
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                  </span>
                </Reveal>
                {i < stops.length - 1 && (
                  <span
                    aria-hidden
                    className="journey-link my-1 min-h-10 w-0.5 flex-1 tablet:mx-1 tablet:my-0 tablet:h-0.5 tablet:min-h-0 tablet:w-auto"
                  />
                )}
              </div>

              <Reveal
                delay={i * 0.12 + 0.05}
                className="min-w-0 flex-1 pb-6 pl-4 tablet:pb-0 tablet:pl-0 tablet:pr-4 tablet:pt-3"
              >
                {stop.via !== undefined && (
                  <p className="mb-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-terracotta">
                    {stop.via}
                  </p>
                )}
                <p className="text-sm font-semibold">{stop.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-brand-ink-muted">{stop.note}</p>
                {stop.meta !== undefined && (
                  <p className="mt-1 text-xs font-semibold tabular-nums">{stop.meta}</p>
                )}
              </Reveal>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
