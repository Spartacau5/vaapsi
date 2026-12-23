'use client'

import { Tag } from 'lucide-react'
import { Row, Stack } from '@/components/primitives/layout'
import { Type } from '@/components/primitives/type'
import { checkout } from '@/content/checkout'
import type { DeliveryOption, DeliveryOptionId } from '@/content/checkout'
import type { ArrivalWindow } from '@/lib/format/arrival'
import {
  arrivalWindow,
  formatArrivalWindow,
  formatLeadSpan,
  withMakingDays,
} from '@/lib/format/arrival'
import { formatInr } from '@/lib/format/currency'
import { cn } from '@/lib/utils'

/**
 * The delivery choice: "Choose your type." Two boxes side by side, Now
 * and Wow, the one that waits for 10% off (user, Dec 22).
 *
 * Each box says its type, how much off (only when something is), how long it
 * takes and the dates it lands between. No line
 * explains why waiting is cheaper: the discount is for choosing to wait, and
 * the old "we send it with others going the same way" gave a different reason.
 * The saving in rupees still shows on Wow, because "10% off" is the
 * label and "You save ₹390" is what makes it a decision.
 *
 * ## Every option states how long and the date
 *
 * "4–6 working days" makes a shopper do arithmetic, so each box says
 * "Arrives in 6–8 days" and, under it, "Tue 9 – Thu 11 Sep": how long, in
 * calendar days counted to those same dates, then when. See `lib/format/arrival`. `now` is a prop
 * rather than a `new Date()` in here, so the whole page agrees on one clock and
 * the estimate is testable.
 *
 * ## Real radios
 *
 * One `<fieldset>` whose legend is the question, and native radios sharing one
 * `name`, so arrow keys move between the two and each is announced with its
 * discount and date.
 */
export function DeliveryOptions({
  subtotalInr,
  selected,
  onChange,
  now,
  makingDays = 0,
  compact = false,
}: {
  subtotalInr: number
  selected: DeliveryOptionId
  onChange: (option: DeliveryOption) => void
  /** One clock for the whole page. See the note above. */
  now: Date
  /** Working days of made-to-order additions before dispatch. */
  makingDays?: number
  /** One slim row per option, for a card that has more than delivery in it. */
  compact?: boolean
}) {
  return (
    <Stack gap={3}>
      <fieldset>
        <legend className={compact ? 'mb-2' : 'mb-3'}>
          <Type as="span" size="sm" weight="emphasis">
            {checkout.delivery.chooseHeading}
          </Type>
        </legend>
        <div
          className={
            compact
              ? 'divide-y divide-line overflow-hidden rounded-lg border border-line'
              : 'grid grid-cols-2 gap-2'
          }
        >
          {checkout.delivery.options.map((option) => (
            <OptionRow
              key={option.id}
              option={option}
              subtotalInr={subtotalInr}
              selected={selected === option.id}
              onSelect={() => onChange(option)}
              now={now}
              makingDays={makingDays}
              compact={compact}
            />
          ))}
        </div>
      </fieldset>

      {checkout.delivery.isProvisional && !compact && (
        <Type size="xs" tone="subtle">
          {checkout.delivery.provisionalNote}
        </Type>
      )}
    </Stack>
  )
}

/**
 * Pre-loved: one way to receive it, so a statement rather than a choice. No
 * radio, no "Choose your type.", no discount (user, Dec 22).
 */
export function StandardDelivery({ now, compact = false }: { now: Date; compact?: boolean }) {
  const { label, lead } = checkout.delivery.preLoved
  if (compact) {
    return (
      <div className="flex items-center justify-between gap-1 rounded-lg border border-line px-3 py-2">
        <Type as="span" size="sm" weight="emphasis" tracking="caps">
          {label}
        </Type>
        <Arrival window={arrivalWindow(lead, now)} now={now} compact />
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line p-3 tablet:p-4">
      <Type as="span" size="sm" weight="emphasis" tracking="caps">
        {label}
      </Type>
      <Arrival window={arrivalWindow(lead, now)} now={now} />
    </div>
  )
}

/**
 * How long, then when. The estimate is derived from today's date, so the
 * server render and the hydrated render disagree if the two straddle
 * midnight: the textbook case for `suppressHydrationWarning`.
 */
function Arrival({
  window,
  now,
  compact = false,
}: {
  window: ArrivalWindow
  now: Date
  compact?: boolean
}) {
  return (
    <span className={cn('flex flex-col', compact && 'shrink-0 text-right')}>
      <Type as="span" size="xs" tone="subtle" className={compact ? 'sr-only' : undefined}>
        {checkout.delivery.arrivesInLabel}
      </Type>
      <Type
        as="span"
        size={compact ? 'sm' : 'base'}
        weight="emphasis"
        numeric
        suppressHydrationWarning
      >
        {formatLeadSpan(window, now)}
      </Type>
      <Type as="span" size="xs" tone="subtle" numeric suppressHydrationWarning>
        {formatArrivalWindow(window)}
      </Type>
    </span>
  )
}

function OptionRow({
  option,
  subtotalInr,
  selected,
  onSelect,
  now,
  makingDays,
  compact,
}: {
  option: DeliveryOption
  subtotalInr: number
  selected: boolean
  onSelect: () => void
  now: Date
  makingDays: number
  compact: boolean
}) {
  // Integer paise. Floored, so a saving is never quoted larger than it is.
  const saving = Math.floor((subtotalInr * option.discountPercent) / 100)
  const window = arrivalWindow(withMakingDays(option.lead, makingDays), now)

  if (compact) {
    return (
      <label
        className={cn(
          'ease flex min-h-14 cursor-pointer items-center justify-between gap-3 px-3 py-2 transition-colors duration-fast has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-ink',
          selected ? 'bg-surface' : 'hover:bg-surface/50',
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <input
            type="radio"
            name="delivery-option"
            value={option.id}
            checked={selected}
            onChange={onSelect}
            className="h-4 w-4 shrink-0 accent-ink"
          />
          <span className="flex min-w-0 flex-col">
            <span className="flex flex-wrap items-center gap-x-1.5">
              <Type as="span" size="sm" weight="emphasis" tracking="caps">
                {option.label}
              </Type>
              {option.discountPercent > 0 && (
                <span className="whitespace-nowrap rounded-full bg-positive/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-positive">
                  {checkout.delivery.off(option.discountPercent)}
                </span>
              )}
            </span>
            {saving > 0 && (
              // The narrowest phones have no room beside the dates; the tag
              // and the discount line still say it.
              <Type
                as="span"
                size="xs"
                tone="positive"
                numeric
                className="hidden whitespace-nowrap [@media(min-width:360px)]:inline"
              >
                {checkout.delivery.saves(formatInr(saving))}
              </Type>
            )}
          </span>
        </span>
        <Arrival window={window} now={now} compact />
      </label>
    )
  }

  return (
    <label
      className={cn(
        'ease relative flex cursor-pointer flex-col gap-3 rounded-lg border p-3 transition-colors duration-fast has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink tablet:p-4',
        selected ? 'border-ink bg-surface' : 'border-line hover:border-line-strong',
      )}
    >
      <Row gap={1} align="center" justify="between">
        <span className="flex items-center gap-2">
          <input
            type="radio"
            name="delivery-option"
            value={option.id}
            checked={selected}
            onChange={onSelect}
            className="h-4 w-4 shrink-0 accent-ink"
          />
          <Type as="span" size="sm" weight="emphasis" tracking="caps">
            {option.label}
          </Type>
        </span>
        {/* A discount is a tag, beside the name; no tag when there is none
            (user, Dec 22). Phones drop its icon to fit, and
            the narrowest let it wrap under the name. */}
        {option.discountPercent > 0 && (
          <span className="-mr-1.5 inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-positive/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-positive tablet:mr-0 tablet:px-2 tablet:text-xs">
            <Tag className="hidden size-3 tablet:block" strokeWidth={2} aria-hidden />
            {checkout.delivery.off(option.discountPercent)}
          </span>
        )}
      </Row>

      <Arrival window={window} now={now} />

      {saving > 0 && (
        <Type as="span" size="xs" tone="positive" numeric className="mt-auto">
          {checkout.delivery.saves(formatInr(saving))}
        </Type>
      )}
    </label>
  )
}
