'use client'

import { useMemo, useState } from 'react'
import { Check, Clock, Gem, X } from 'lucide-react'
import { FadeImage } from '@/components/primitives/fade-image'
import { Row, Stack } from '@/components/primitives/layout'
import { Eyebrow, Type } from '@/components/primitives/type'
import { customise, makers, placementsFor, trinkets, type Trinket } from '@/content/customise'
import { formatInr } from '@/lib/format/currency'
import {
  makingDaysFor,
  useCustomisationsStore,
  type Customisation,
} from '@/lib/store/customisations'
import type { ProductCategory, ProductId } from '@/lib/types'
import { cn } from '@/lib/utils'

export type { Customisation } from '@/lib/store/customisations'

/**
 * "Make it your own" — the customisation configurator.
 *
 * ## The model
 *
 * A customisation is a set of **place → thing** pairs. That is the whole state,
 * and it is deliberately that small: it makes the current configuration
 * readable at a glance ("Sashiko stitching on the back yoke, initials inside the
 * cuff"), and it makes the one real physical constraint expressible — a placement
 * can hold one addition, because two patches cannot be sewn in the same spot.
 *
 * Placements are filtered by the garment's category (`placementsFor`), so a bag
 * is not offered a back yoke.
 *
 * ## Why the consequences are in the component and not in a policy link
 *
 * Four things change when you add to a garment: the price, the dispatch date,
 * whether it can be returned, and the passport. All four appear as soon as
 * anything is added, and they update as the list grows. The returns line is the
 * important one — hand work cannot be undone, so a customised garment is final
 * sale, and a shopper who learns that after delivery has a legitimate complaint
 * that no amount of copy fixes afterwards. It is stated flatly.
 *
 * The lead time (`makingDaysFor`): at one maker the work is done in one pass, so
 * the slowest addition sets the time rather than the sum. A partner workshop
 * adds the trip there and back, and two different makers work one after the
 * other. The number should match what operations actually does.
 *
 * ## Where the selection goes
 *
 * Given a `productId`, it is saved per product in `useCustomisationsStore`,
 * beside the cart rather than in it, and the checkout prices it and shows the
 * route each addition takes to be made. Without one (tests, the kitchen sink)
 * it is local state. Either way it also reports upward through `onChange`.
 */

export function Customiser({
  productId,
  category,
  hasPassport,
  onChange,
}: {
  /** Save the choice for this product, so it reaches the bag and checkout. */
  productId?: ProductId
  category: ProductCategory
  hasPassport: boolean
  onChange?: (state: {
    items: readonly Customisation[]
    priceInr: number
    leadDays: number
  }) => void
}) {
  const available = useMemo(() => placementsFor(category), [category])

  const saveItems = useCustomisationsStore((state) => state.set)
  const [items, setItems] = useState<readonly Customisation[]>(() =>
    productId === undefined ? [] : (useCustomisationsStore.getState().byProduct[productId] ?? []),
  )
  const [trinketId, setTrinketId] = useState<string | null>(null)
  const [placementId, setPlacementId] = useState<string | null>(null)

  const byTrinket = useMemo(() => new Map(trinkets.map((t) => [t.id, t])), [])
  const byPlacement = useMemo(() => new Map(available.map((p) => [p.id, p])), [available])

  const selectedTrinket = trinketId === null ? null : (byTrinket.get(trinketId) ?? null)

  const priceInr = items.reduce(
    (sum, item) => sum + (byTrinket.get(item.trinketId)?.priceInr ?? 0),
    0,
  )
  // Max, not sum. The studio does the work in one pass — see the note above.
  const leadDays = makingDaysFor(items)

  function report(next: readonly Customisation[]) {
    const nextPrice = next.reduce(
      (sum, item) => sum + (byTrinket.get(item.trinketId)?.priceInr ?? 0),
      0,
    )
    const nextLead = makingDaysFor(next)
    if (productId !== undefined) saveItems(productId, next)
    onChange?.({ items: next, priceInr: nextPrice, leadDays: nextLead })
  }

  function addSelection() {
    if (trinketId === null || placementId === null) return
    if (items.some((item) => item.placementId === placementId)) return
    const next = [...items, { placementId, trinketId }]
    setItems(next)
    report(next)
    // Clear the placement but keep the thing selected: adding the same charm to
    // two loops is a real thing people do, and re-picking it every time is
    // friction for no reason.
    setPlacementId(null)
  }

  function removeAt(id: string) {
    const next = items.filter((item) => item.placementId !== id)
    setItems(next)
    report(next)
  }

  const takenBy = new Map(items.map((item) => [item.placementId, item.trinketId]))
  const canAdd = trinketId !== null && placementId !== null

  return (
    <Stack gap={5}>
      <Stack gap={2}>
        <Eyebrow as="h2">{customise.eyebrow}</Eyebrow>
        <Type as="p" size="lg" family="display" weight="heading">
          {customise.title}
        </Type>
        <Type size="sm" tone="muted" measure="default">
          {customise.standfirst}
        </Type>
      </Stack>

      {/* ---- 1. What to add */}
      <Stack gap={2}>
        <Type as="h3" size="xs" tone="subtle" tracking="caps">
          {customise.chooseTrinket}
        </Type>
        <Stack gap={2} as="ul">
          {trinkets.map((trinket) => {
            const isSelected = trinket.id === trinketId
            return (
              <li key={trinket.id}>
                <button
                  type="button"
                  onClick={() => setTrinketId(trinket.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    'ease group/option flex w-full gap-4 rounded-xl border-2 p-3 text-left transition-[border-color,background-color,transform] duration-fast active:scale-[0.99]',
                    isSelected
                      ? 'border-accent bg-surface'
                      : 'border-line hover:border-line-strong',
                  )}
                >
                  <TrinketVisual trinket={trinket} selected={isSelected} />
                  <span className="min-w-0 flex-1 py-0.5">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold text-ink">{trinket.label}</span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                        {formatInr(trinket.priceInr)}
                      </span>
                    </span>
                    <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {trinket.description}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 font-medium',
                          trinket.maker === 'studio'
                            ? 'bg-brand text-brand-ink'
                            : 'bg-terracotta text-terracotta-ink',
                        )}
                      >
                        {makers[trinket.maker].label}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-ink-subtle">
                        <Clock className="size-3" aria-hidden />+{trinket.leadDays}{' '}
                        {trinket.leadDays === 1 ? 'day' : 'days'}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </Stack>
      </Stack>

      {/* ---- 2. Where it goes. Only once something is chosen — an empty
               placement grid with nothing to place is a dead control. */}
      {selectedTrinket !== null && (
        <Stack gap={2}>
          <Type as="h3" size="xs" tone="subtle" tracking="caps">
            {customise.choosePlacement}
          </Type>
          <Row gap={2} align="center" wrap>
            {available.map((placement) => {
              const occupiedBy = takenBy.get(placement.id)
              const taken = occupiedBy !== undefined
              const isSelected = placement.id === placementId
              return (
                <button
                  key={placement.id}
                  type="button"
                  onClick={() => setPlacementId(placement.id)}
                  disabled={taken}
                  aria-pressed={isSelected}
                  aria-label={
                    taken
                      ? customise.placementTakenOption(
                          placement.label,
                          byTrinket.get(occupiedBy)?.label ?? '',
                        )
                      : placement.label
                  }
                  className={cn(
                    'ease rounded-full border px-3.5 py-2 text-xs transition-colors duration-fast',
                    taken
                      ? 'cursor-not-allowed border-line text-ink-subtle line-through'
                      : isSelected
                        ? 'border-accent bg-accent text-accent-ink'
                        : 'border-line-strong text-ink hover:border-ink',
                  )}
                >
                  {placement.label}
                </button>
              )
            })}
          </Row>

          <button
            type="button"
            onClick={addSelection}
            aria-disabled={!canAdd}
            className={cn(
              'btn btn-sm mt-1 self-start border',
              canAdd
                ? 'border-accent bg-accent text-accent-ink hover:bg-ink'
                : 'cursor-default border-line text-ink-subtle',
            )}
          >
            {customise.addAction}
          </button>
        </Stack>
      )}

      {/* ---- 3. What is on the garment */}
      <Stack gap={2} className="border-t border-line pt-4">
        <Type as="h3" size="xs" tone="subtle" tracking="caps">
          {customise.added}
        </Type>

        {items.length === 0 ? (
          <Stack gap={1}>
            <Type size="sm" tone="muted">
              {customise.empty}
            </Type>
            <Type size="xs" tone="subtle">
              {customise.emptyHelp}
            </Type>
          </Stack>
        ) : (
          <Stack gap={2} as="ul">
            {items.map((item) => {
              const trinket = byTrinket.get(item.trinketId)
              const placement = byPlacement.get(item.placementId)
              if (trinket === undefined || placement === undefined) return null
              return (
                <li key={item.placementId}>
                  <Row gap={3} justify="between" align="baseline" wrap={false}>
                    <Type as="span" size="sm">
                      {trinket.label}
                      <Type as="span" size="sm" tone="muted">
                        {' '}
                        — {placement.label}
                      </Type>
                    </Type>
                    <Row gap={2} align="baseline" wrap={false} className="shrink-0">
                      <Type as="span" size="sm" tone="muted" numeric>
                        {formatInr(trinket.priceInr)}
                      </Type>
                      <button
                        type="button"
                        onClick={() => removeAt(item.placementId)}
                        aria-label={customise.removeAction(trinket.label, placement.label)}
                        className="ease -m-1 p-1 text-ink-subtle transition-colors duration-fast hover:text-ink"
                      >
                        <X className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                      </button>
                    </Row>
                  </Row>
                </li>
              )
            })}
          </Stack>
        )}
      </Stack>

      {/* ---- 4. The consequences. All four, as soon as anything is added. */}
      {items.length > 0 && (
        <Stack gap={2} className="border border-line bg-surface p-4">
          <Type as="h3" size="xs" tone="subtle" tracking="caps">
            {customise.consequences.heading}
          </Type>
          <Stack gap={2} as="ul">
            <Consequence>{customise.consequences.cost(formatInr(priceInr))}</Consequence>
            <Consequence>{customise.consequences.lead(leadDays)}</Consequence>
            {/* Emphasised, because it is the one that cannot be undone. */}
            <Consequence emphasis>{customise.consequences.returns}</Consequence>
            <Consequence>
              {hasPassport ? customise.consequences.passport : customise.noPassportNote}
            </Consequence>
          </Stack>

          <Row gap={3} justify="between" align="baseline" className="border-t border-line pt-3">
            <Type as="span" size="sm" tone="muted">
              {customise.totalLabel}
            </Type>
            <Type as="span" size="lg" weight="heading" numeric>
              {formatInr(priceInr)}
            </Type>
          </Row>

          {customise.isProvisional && (
            <Type size="xs" tone="subtle">
              {customise.provisionalNote}
            </Type>
          )}
        </Stack>
      )}
    </Stack>
  )
}

/**
 * The square on the left of each option: a photograph of the technique, or a
 * drawn tile where no photograph exists yet (initials, the charm).
 */
function TrinketVisual({ trinket, selected }: { trinket: Trinket; selected: boolean }) {
  return (
    <span className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-surface tablet:size-24">
      {trinket.image !== undefined ? (
        <FadeImage
          src={trinket.image}
          alt=""
          fill
          sizes="96px"
          className="object-cover transition-transform duration-slow group-hover/option:scale-105"
        />
      ) : trinket.id === 'initials' ? (
        <span className="flex size-full items-center justify-center bg-brand-forest">
          <span className="border-b-2 border-dashed border-terracotta pb-0.5 font-display text-2xl font-extrabold italic tracking-wider text-brand-ink">
            AV
          </span>
        </span>
      ) : (
        <span className="flex size-full items-center justify-center bg-brand-olive text-brand-ink">
          <span className="flex size-12 items-center justify-center rounded-full border-2 border-brand-ink/70">
            <Gem className="size-5" strokeWidth={1.5} aria-hidden />
          </span>
        </span>
      )}
      {selected && (
        <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-accent text-accent-ink">
          <Check className="size-3" strokeWidth={3} aria-hidden />
        </span>
      )}
    </span>
  )
}

function Consequence({
  children,
  emphasis = false,
}: {
  children: React.ReactNode
  emphasis?: boolean
}) {
  return (
    <Type
      as="li"
      size="xs"
      tone={emphasis ? 'default' : 'muted'}
      weight={emphasis ? 'emphasis' : 'regular'}
    >
      {children}
    </Type>
  )
}
