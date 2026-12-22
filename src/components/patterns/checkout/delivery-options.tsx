'use client'

import { Tag } from 'lucide-react'
import { Row, Stack } from '@/components/primitives/layout'
import { Type } from '@/components/primitives/type'
import { checkout } from '@/content/checkout'
import type { DeliveryOption, DeliveryOptionId } from '@/content/checkout'
import {
  arrivalWindow,
  formatArrivalWindow,
  formatLeadSpan,
  withMakingDays,
} from '@/lib/format/arrival'
import { formatInr } from '@/lib/format/currency'
import { cn } from '@/lib/utils'

/**
 * The delivery choice: "Choose your type." Two boxes side by side, Impatient
 * and I'm patient (Abhishek's copy, Dec 17; trimmed on the call, Dec 21).
 *
 * Each box says its type, how much off (only when something is), how long it
 * takes and the dates it lands between. No line
 * explains why waiting is cheaper: the discount is for choosing to wait, and
 * the old "we send it with others going the same way" gave a different reason.
 * The saving in rupees still shows on I'm patient, because "10% off" is the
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
}: {
  subtotalInr: number
  selected: DeliveryOptionId
  onChange: (option: DeliveryOption) => void
  /** One clock for the whole page. See the note above. */
  now: Date
  /** Working days of made-to-order additions before dispatch. */
  makingDays?: number
}) {
  return (
    <Stack gap={3}>
      <fieldset>
        <legend className="mb-3">
          <Type as="span" size="sm" weight="emphasis">
            {checkout.delivery.chooseHeading}
          </Type>
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {checkout.delivery.options.map((option) => (
            <OptionRow
              key={option.id}
              option={option}
              subtotalInr={subtotalInr}
              selected={selected === option.id}
              onSelect={() => onChange(option)}
              now={now}
              makingDays={makingDays}
            />
          ))}
        </div>
      </fieldset>

      {checkout.delivery.isProvisional && (
        <Type size="xs" tone="subtle">
          {checkout.delivery.provisionalNote}
        </Type>
      )}
    </Stack>
  )
}

function OptionRow({
  option,
  subtotalInr,
  selected,
  onSelect,
  now,
  makingDays,
}: {
  option: DeliveryOption
  subtotalInr: number
  selected: boolean
  onSelect: () => void
  now: Date
  makingDays: number
}) {
  // Integer paise. Floored, so a saving is never quoted larger than it is.
  const saving = Math.floor((subtotalInr * option.discountPercent) / 100)
  const window = arrivalWindow(withMakingDays(option.lead, makingDays), now)
  const span = formatLeadSpan(window, now)
  const dates = formatArrivalWindow(window)

  return (
    <label
      className={cn(
        'ease relative flex cursor-pointer flex-col gap-3 rounded-lg border p-3 transition-colors duration-fast has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink tablet:p-4',
        selected ? 'border-ink bg-surface' : 'border-line hover:border-line-strong',
      )}
    >
      <Row gap={2} align="center" wrap={false}>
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
      </Row>

      {/*
        How long, then when. The estimate is derived from today's date, so the
        server render and the hydrated render disagree if the two straddle
        midnight: the textbook case for `suppressHydrationWarning`.
      */}
      <span className="flex flex-col">
        <Type as="span" size="xs" tone="subtle">
          {checkout.delivery.arrivesInLabel}
        </Type>
        <Type as="span" size="base" weight="emphasis" numeric suppressHydrationWarning>
          {span}
        </Type>
        <Type as="span" size="xs" tone="subtle" numeric suppressHydrationWarning>
          {dates}
        </Type>
      </span>

      {/* A discount is a tag; no tag when there is none (user, Dec 22). */}
      {option.discountPercent > 0 && (
        <span className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-positive/10 px-2 py-0.5 text-xs font-semibold text-positive">
            <Tag className="size-3" strokeWidth={2} aria-hidden />
            {checkout.delivery.off(option.discountPercent)}
          </span>
          {saving > 0 && (
            <Type as="span" size="xs" tone="positive" numeric>
              {checkout.delivery.saves(formatInr(saving))}
            </Type>
          )}
        </span>
      )}
    </label>
  )
}
