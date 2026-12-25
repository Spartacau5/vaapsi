import { useId } from 'react'
import Image from 'next/image'
import { ItemPreview, variantOf } from './item-preview'
import { SummaryRow } from './summary-row'
import { Eyebrow, Type } from '@/components/primitives/type'
import { checkout } from '@/content/checkout'
import { formatInr } from '@/lib/format/currency'
import { CARD_QUALITY } from '@/lib/image'
import type { CartLine } from '@/lib/types'

/**
 * The summary for a bag holding both new and pre-loved pieces (user, Dec 22):
 * two cards, because they are two different purchases. New comes from us, with
 * a delivery choice and points; pre-loved comes from its seller, with neither.
 *
 * ## Nothing is said twice
 *
 * The cards have to stay slim, since on a phone they come before the form. So
 * each fact has one home: an item, its delivery and its charges are in its own
 * card, which ends on its own subtotal, and the total block only adds the two
 * subtotals. Each arrival date is beside its delivery and nowhere else, and the
 * delivery and points controls are rows here rather than boxes within a box.
 */
export function SplitOrder({ children, count }: { children: React.ReactNode; count: number }) {
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <Eyebrow as="h2">{checkout.summary.heading}</Eyebrow>
        <Type as="span" size="xs" tone="subtle" numeric>
          {checkout.split.count(count)}
        </Type>
      </div>
      {children}
    </div>
  )
}

export function OrderCard({
  title,
  sender,
  lines,
  charges,
  subtotalInr,
  note,
  children,
}: {
  title: string
  /** Who posts it: the reason there are two cards. */
  sender: string
  lines: readonly CartLine[]
  /** What is added to or taken off the items' prices, as `SummaryRow`s. */
  charges: React.ReactNode
  subtotalInr: number
  note?: string
  /** Delivery, and for new pieces points and a promo code. */
  children: React.ReactNode
}) {
  const headingId = useId()
  return (
    <section
      aria-labelledby={headingId}
      className="space-y-4 rounded-xl border border-line p-4 tablet:p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={headingId} className="text-base font-semibold text-ink">
          {title}
        </h3>
        <Type as="span" size="xs" tone="subtle">
          {sender}
        </Type>
      </div>

      <ul className="space-y-3">
        {lines.map((line) => (
          <li key={line.id} className="flex items-center gap-3">
            <ItemPreview line={line} className="flex min-w-0 flex-1 items-center gap-3">
              <span className="relative h-14 w-11 shrink-0 overflow-hidden bg-surface">
                <Image
                  src={line.product.primaryImage.url}
                  alt={line.product.primaryImage.alt}
                  fill
                  sizes="44px"
                  quality={CARD_QUALITY}
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 flex-1">
                <Type
                  as="span"
                  size="sm"
                  weight="emphasis"
                  truncate
                  className="block underline decoration-line-strong underline-offset-4 group-hover/preview:decoration-ink"
                >
                  {line.product.title}
                </Type>
                <Type as="span" size="xs" tone="muted" truncate className="block">
                  {variantOf(line)}
                </Type>
              </span>
            </ItemPreview>
            <Type as="span" size="sm" numeric className="shrink-0">
              {formatInr(line.priceAtAddInr)}
            </Type>
          </li>
        ))}
      </ul>

      {children}

      <div className="space-y-1.5 border-t border-line pt-3">
        {charges}
        <div className="flex items-baseline justify-between gap-3">
          <span>
            <Type as="span" size="sm" weight="emphasis">
              {checkout.summary.subtotal}
            </Type>
            {note !== undefined && (
              <Type as="span" size="xs" tone="subtle" numeric className="ml-2">
                {note}
              </Type>
            )}
          </span>
          <Type as="span" size="base" weight="emphasis" numeric>
            {formatInr(subtotalInr)}
          </Type>
        </div>
      </div>
    </section>
  )
}

/** The two subtotals, added up. */
export function SplitTotal({ newInr, preLovedInr }: { newInr: number; preLovedInr: number }) {
  return (
    <div className="space-y-1.5 rounded-xl bg-surface p-4 tablet:p-5">
      <SummaryRow label={checkout.split.newPieces} value={formatInr(newInr)} />
      <SummaryRow label={checkout.split.preLovedPieces} value={formatInr(preLovedInr)} />
      <SummaryRow label={checkout.summary.total} value={formatInr(newInr + preLovedInr)} strong />
      <Type size="xs" tone="subtle">
        {checkout.delivery.provisionalNote}
      </Type>
    </div>
  )
}
