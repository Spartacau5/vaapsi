'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { Row, Stack } from '@/components/primitives/layout'
import { Eyebrow, Type } from '@/components/primitives/type'
import { shop } from '@/content/shop'
import { conditionCopy, SHOW_CONDITION_IN_LISTINGS } from '@/content/product'
import { formatInr } from '@/lib/format/currency'
import type { ProductFacets } from '@/lib/data'
import type { PlpState } from '@/lib/plp/search-params'
import type { Condition, ListingType } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * The filter controls themselves, shared by the desktop rail and the mobile
 * sheet.
 *
 * Both surfaces render exactly these components against exactly the same state
 * shape. The only difference between them is the container and when the state is
 * committed — desktop navigates on every change, mobile holds a pending draft
 * and commits on "Show N". Building them as one set of controls is what stops
 * the two from drifting, which is the usual failure here.
 *
 * Checkboxes are native inputs, restyled. A div with `role="checkbox"` would
 * need keyboard handling, indeterminate state and form semantics reimplemented,
 * and it would be worse at all three.
 */

export type FilterDraft = Pick<
  PlpState,
  | 'brands'
  | 'conditions'
  | 'genders'
  | 'materials'
  | 'types'
  | 'sizes'
  | 'minRupees'
  | 'maxRupees'
  | 'sizeSystem'
>

export type FilterControlsProps = {
  facets: ProductFacets
  draft: FilterDraft
  onChange: (next: FilterDraft) => void
  /**
   * Which half of the catalogue is being filtered.
   *
   * `new` gets For / Type / Size / Price. `pre_loved` gets Condition
   * as well, because a grade is the first question about a second-hand garment
   * and meaningless on unworn stock.
   */
  listingType: ListingType
  /**
   * True when the route already fixes the category (`/shop/outerwear`), so the
   * Type group is hidden rather than offering a choice that contradicts the URL.
   */
  categoryLocked?: boolean
}

function toggle<T>(list: readonly T[], value: T): readonly T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export function FilterControls({
  facets,
  draft,
  onChange,
  listingType,
  categoryLocked = false,
}: FilterControlsProps) {
  return (
    <Stack gap={8}>
      {/*
        No passport filter and no brand filter.

        Every garment has a record, so filtering on the passport sorted the
        catalogue by how complete our data is rather than by anything a shopper
        chooses between — and every garment is Vaapsi, so a brand group was one
        checkbox that matched everything.

        Condition is pre-loved only. It is the first question about a second-hand
        garment and has no meaning on unworn stock, which is why the facets are
        scoped to a listing type rather than computed across the catalogue.
      */}
      {SHOW_CONDITION_IN_LISTINGS &&
        listingType === 'pre_loved' &&
        facets.conditions.length > 0 && (
          <FilterGroup label={shop.filters.groups.condition}>
            <Stack gap={2}>
              {facets.conditions.map((facet) => (
                <CheckboxRow
                  key={facet.value}
                  label={conditionCopy[facet.value as Condition].label}
                  hint={conditionCopy[facet.value as Condition].short}
                  count={facet.count}
                  checked={draft.conditions.includes(facet.value)}
                  onChange={() =>
                    onChange({
                      ...draft,
                      conditions: toggle(draft.conditions, facet.value) as readonly Condition[],
                    })
                  }
                />
              ))}
            </Stack>
          </FilterGroup>
        )}

      {/* Who it is cut for. `unisex` is not offered as a choice — it would read
          as a third department when it actually means "appears under both". */}
      {facets.genders.length > 1 && (
        <FilterGroup label={shop.filters.groups.gender}>
          <Stack gap={2}>
            {facets.genders
              .filter((facet) => facet.value !== 'unisex')
              .map((facet) => (
                <CheckboxRow
                  key={facet.value}
                  label={shop.filters.genderLabels[facet.value]}
                  count={facet.count}
                  checked={draft.genders.includes(facet.value)}
                  onChange={() =>
                    onChange({ ...draft, genders: toggle(draft.genders, facet.value) })
                  }
                />
              ))}
          </Stack>
        </FilterGroup>
      )}

      {!categoryLocked && facets.categories.length > 1 && (
        <FilterGroup label={shop.filters.groups.type}>
          <Stack gap={2}>
            {facets.categories.map((facet) => (
              <CheckboxRow
                key={facet.value}
                label={shop.filters.typeLabels[facet.value]}
                count={facet.count}
                checked={draft.types.includes(facet.value)}
                onChange={() => onChange({ ...draft, types: toggle(draft.types, facet.value) })}
              />
            ))}
          </Stack>
        </FilterGroup>
      )}

      {/* Indian sizes only. The IN/UK/EU toggle is gone: the labels collide —
          an "M" exists on all three scales and means three different garments —
          so the list repeated the same letter and a shopper could not tell which
          one matched their own clothes. The conversions live in the size guide,
          which has room to show them side by side. */}
      <FilterGroup label={shop.filters.groups.size}>
        <Stack gap={2}>
          {facets.sizes.map((facet) => (
            <CheckboxRow
              key={facet.value}
              label={facet.label}
              count={facet.count}
              checked={draft.sizes.includes(facet.value)}
              onChange={() => onChange({ ...draft, sizes: toggle(draft.sizes, facet.value) })}
            />
          ))}
        </Stack>
      </FilterGroup>

      <PriceFilter
        min={facets.priceRangeInr.min}
        max={facets.priceRangeInr.max}
        from={draft.minRupees}
        to={draft.maxRupees}
        onChange={(minRupees, maxRupees) => onChange({ ...draft, minRupees, maxRupees })}
      />
    </Stack>
  )
}

function FilterGroup({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <fieldset>
      <legend className="w-full">
        <Row gap={2} justify="between" className="pb-3">
          <Eyebrow as="span">{label}</Eyebrow>
          {hint !== undefined && (
            <Type as="span" size="xs" tone="subtle" numeric>
              {hint}
            </Type>
          )}
        </Row>
      </legend>
      {children}
    </fieldset>
  )
}

function CheckboxRow({
  label,
  hint,
  count,
  checked,
  onChange,
}: {
  label: string
  hint?: string
  count?: number
  checked: boolean
  onChange: () => void
}) {
  return (
    <label className="group/check flex cursor-pointer items-center gap-3">
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer absolute size-4 cursor-pointer appearance-none border border-line checked:border-ink checked:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent group-hover/check:border-line-strong"
        />
        <Check
          className="pointer-events-none relative size-3 text-background opacity-0 peer-checked:opacity-100"
          strokeWidth={2.5}
          aria-hidden
        />
      </span>

      <Type as="span" size="sm" tone={checked ? 'default' : 'muted'} truncate>
        {label}
      </Type>

      {hint !== undefined && (
        <Type as="span" size="xs" tone="subtle" truncate>
          {hint}
        </Type>
      )}

      {count !== undefined && (
        <Type as="span" size="xs" tone="subtle" numeric className="ml-auto shrink-0">
          {count}
        </Type>
      )}
    </label>
  )
}

const PRICE_STEP = 100

/**
 * Price, as a slider with a handle at each end (user, Dec 10; it was two boxes
 * to type in). Two native range inputs share one track, so the keyboard and
 * screen readers get both for free.
 *
 * Dragging only moves the handles; the filter is applied on release, since
 * every change is a navigation on desktop and a count request in the sheet.
 * A handle resting at its end of the track means "no limit".
 */
function PriceFilter({
  min,
  max,
  from,
  to,
  onChange,
}: {
  /** Paise: the cheapest and dearest piece there is. */
  min: number
  max: number
  /** Rupees, or null for no limit. */
  from: number | null
  to: number | null
  onChange: (from: number | null, to: number | null) => void
}) {
  const floor = Math.floor(min / 100 / PRICE_STEP) * PRICE_STEP
  const ceiling = Math.ceil(max / 100 / PRICE_STEP) * PRICE_STEP
  const clamp = (value: number) => Math.max(floor, Math.min(ceiling, value))
  const [low, setLow] = useState(clamp(from ?? floor))
  const [high, setHigh] = useState(clamp(to ?? ceiling))

  // Follow the URL: Clear all, the back button, the sheet reopening.
  useEffect(() => {
    setLow(Math.max(floor, Math.min(ceiling, from ?? floor)))
    setHigh(Math.max(floor, Math.min(ceiling, to ?? ceiling)))
  }, [from, to, floor, ceiling])

  if (ceiling <= floor) return null

  const commit = () => {
    const nextFrom = low <= floor ? null : low
    const nextTo = high >= ceiling ? null : high
    if (nextFrom !== from || nextTo !== to) onChange(nextFrom, nextTo)
  }
  const at = (value: number) => ((value - floor) / (ceiling - floor)) * 100
  const money = (rupees: number) => formatInr(rupees * 100, { paise: 'never' })
  const shared = {
    min: floor,
    max: ceiling,
    step: PRICE_STEP,
    onPointerUp: commit,
    onKeyUp: commit,
    onBlur: commit,
    className: 'range-dual',
  } as const

  return (
    <FilterGroup label={shop.filters.groups.price} hint={`${money(low)} – ${money(high)}`}>
      <div className="relative mx-0.5 h-8">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink"
          style={{ left: `${at(low)}%`, right: `${100 - at(high)}%` }}
        />
        <input
          type="range"
          {...shared}
          aria-label={shop.filters.priceMin}
          aria-valuetext={money(low)}
          value={low}
          onChange={(event) => setLow(Math.min(Number(event.target.value), high - PRICE_STEP))}
          // With both handles at the top, the lower one must stay reachable.
          style={{ zIndex: at(low) > 50 ? 2 : 1 }}
        />
        <input
          type="range"
          {...shared}
          aria-label={shop.filters.priceMax}
          aria-valuetext={money(high)}
          value={high}
          onChange={(event) => setHigh(Math.max(Number(event.target.value), low + PRICE_STEP))}
          style={{ zIndex: 1 }}
        />
      </div>
    </FilterGroup>
  )
}
