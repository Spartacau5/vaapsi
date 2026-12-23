import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Ban, Clock, Truck } from 'lucide-react'
import { PurchaseMakeItYours } from '@/components/patterns/account/purchase-make-it-yours'
import { PurchaseReturn } from '@/components/patterns/account/purchase-return'
import { PurchaseRating } from '@/components/patterns/feedback/purchase-rating'
import {
  PurchaseListingStatus,
  PurchaseSellButton,
} from '@/components/patterns/account/purchase-sell-action'
import { accountCopy } from '@/content/account'
import { listOrders } from '@/lib/data'
import { formatInr } from '@/lib/format/currency'
import { formatMonthYear } from '@/lib/format/date'
import { CARD_QUALITY } from '@/lib/image'
import type { Order, OrderLine } from '@/lib/types'

export const metadata: Metadata = {
  title: accountCopy.purchases.title,
  robots: { index: false, follow: false },
}

/**
 * Your purchases, as cards: and the only way into a resale listing.
 *
 * Selling is gated on provenance: you can only list something you bought from
 * us, so "Sell" lives on the piece itself, right under its price. Starting from an order
 * line means the garment, its passport, the price paid and the colourway are
 * all already known, and the seller confirms rather than types.
 *
 * - Delivered pieces can be sold, and new ones made your own (see
 *   content/customise.ts): the only place that request starts.
 * - A piece still on its way says so instead.
 * - A piece already being sold shows that state, never a second Sell button.
 *
 * - A delivered piece can be rated out of five (content/feedback.ts).
 * - While a delivered piece's return window is open (14 days new, 48 hours
 *   pre-loved), "Report a problem" leads to a return request (lib/returns).
 *
 * No status or "Pre-loved" badges on the photograph (Kanu, Dec 3): beside a
 * Sell button they read as conditions on selling. What matters is said once,
 * in words, at the foot of the card: arriving, being sold, cancelled.
 */
export default async function PurchasesPage() {
  const orders = await listOrders()
  const pieces = orders.flatMap((order) => order.lines.map((line) => ({ order, line })))

  return (
    <div className="mx-auto max-w-container px-gutter pb-section pt-8">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Your account
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
            {accountCopy.purchases.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
            {accountCopy.purchases.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            {accountCopy.purchases.lede}
          </p>
        </div>
        <Link
          href="/pre-loved"
          className="text-sm font-semibold uppercase tracking-[0.12em] text-ink underline-offset-4 hover:underline"
        >
          How selling works
        </Link>
      </div>

      {pieces.length === 0 ? (
        <div className="mt-10 rounded-xl bg-surface p-10 text-center">
          <p className="text-ink-muted">{accountCopy.purchases.empty}</p>
          <Link
            href="/shop"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-accent px-8 text-sm font-semibold uppercase tracking-[0.12em] text-accent-ink hover:bg-ink"
          >
            {accountCopy.purchases.emptyAction}
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
          {pieces.map(({ order, line }) => (
            <li key={line.id}>
              <PieceCard order={order} line={line} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function PieceCard({ order, line }: { order: Order; line: OrderLine }) {
  const beingSold = line.resaleRequestId !== null
  const delivered = order.status === 'delivered'
  // Make it your own: delivered Vaapsi pieces bought new, while still yours.
  // Not pre-loved (no points for those) and not once it is being sold on.
  const customisable = delivered && !beingSold && line.product.listingType === 'new'
  const sellable = delivered && !beingSold
  const detail =
    line.selection !== null
      ? `${line.selection.colorName} · ${line.selection.sizeLabel}`
      : `${line.product.color.name} · ${line.size.label}`

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface-raised">
      <Link
        href={`/product/${line.product.slug}`}
        className="group relative block aspect-[4/3] overflow-hidden bg-surface"
      >
        <Image
          src={line.product.primaryImage.url}
          alt={line.product.primaryImage.alt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
          quality={CARD_QUALITY}
          className="object-cover transition-transform duration-slow group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-semibold text-ink">{line.product.title}</h2>
            <p className="text-sm text-ink-muted">{detail}</p>
          </div>
          {/* Price, and Sell right under it. */}
          <div className="flex shrink-0 flex-col items-end gap-2">
            <p className="font-semibold tabular-nums text-ink">{formatInr(line.pricePaidInr)}</p>
            {sellable && <PurchaseSellButton lineId={line.id} name={line.product.title} />}
          </div>
        </div>
        <p className="mt-1 text-xs text-ink-subtle">
          {accountCopy.purchases.orderRef(order.reference)} · {formatMonthYear(order.placedAt)}
        </p>

        <div className="mt-auto space-y-2 pt-5 empty:hidden">
          {beingSold ? (
            <StatusNote
              icon={<Clock className="size-4" aria-hidden />}
              title={accountCopy.purchases.resaleInProgress}
              body={accountCopy.purchases.resaleInProgressNote}
            />
          ) : order.status === 'cancelled' ? (
            <StatusNote
              icon={<Ban className="size-4" aria-hidden />}
              title={accountCopy.purchases.cancelled}
              body={accountCopy.purchases.cancelledNote}
            />
          ) : !delivered ? (
            <StatusNote
              icon={<Truck className="size-4" aria-hidden />}
              title={accountCopy.purchases.arriving}
              body={accountCopy.purchases.arrivingNote}
            />
          ) : (
            <PurchaseListingStatus lineId={line.id} />
          )}
          {customisable && <PurchaseMakeItYours lineId={line.id} />}
          {delivered && <PurchaseRating lineId={line.id} name={line.product.title} />}
          {delivered && !beingSold && (
            <PurchaseReturn
              lineId={line.id}
              listingType={line.product.listingType}
              deliveredAt={order.deliveredAt}
            />
          )}
        </div>
      </div>
    </article>
  )
}

function StatusNote({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg bg-surface p-3">
      <span className="mt-0.5 text-ink-muted">{icon}</span>
      <div className="text-xs">
        <p className="font-semibold text-ink">{title}</p>
        <p className="text-ink-muted">{body}</p>
      </div>
    </div>
  )
}
