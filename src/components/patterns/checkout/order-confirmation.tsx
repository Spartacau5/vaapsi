'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, Package, RotateCcw, Truck } from 'lucide-react'
import { OrderPickup } from './order-pickup'
import { OrderRating } from '../feedback/order-rating'
import { Container } from '@/components/primitives/layout'
import { checkout } from '@/content/checkout'
import { loyalty } from '@/content/loyalty'
import { formatInr } from '@/lib/format/currency'
import { CARD_QUALITY } from '@/lib/image'
import { useLastOrderStore, type PlacedOrder } from '@/lib/store/last-order'

const STEP_ICONS = [Package, Truck, RotateCcw]

/**
 * The order confirmation: that it worked, what happens next, the offer to
 * send old clothes back with the same courier, and what was bought.
 *
 * `preview` is a sample order (see the page): it is shown instead of the real
 * one, and nothing done on it is saved.
 */
export function OrderConfirmation({ preview }: { preview?: PlacedOrder }) {
  const copy = checkout.placed
  const stored = useLastOrderStore((s) => s.order)
  const addPickup = useLastOrderStore((s) => s.addPickup)
  const [mounted, setMounted] = useState(false)
  const [previewPickup, setPreviewPickup] = useState<PlacedOrder['pickup']>(null)
  useEffect(() => {
    setMounted(true)
    // Checkout's pay button is far down the page; this one starts at the top.
    document.documentElement.scrollTop = 0
  }, [])

  // The order lives on the device, so there is nothing to show until mount.
  if (preview === undefined && !mounted) return <div className="min-h-[60svh]" />

  const order = preview !== undefined ? { ...preview, pickup: previewPickup } : stored

  if (order === null) {
    return (
      <Container>
        <div className="py-section">
          <h1 className="font-display text-3xl font-extrabold uppercase text-ink">
            {copy.noneTitle}
          </h1>
          <Link href="/shop" className="btn-primary mt-6 inline-flex">
            {copy.continueAction}
          </Link>
        </div>
      </Container>
    )
  }

  // Only our own stock comes by our courier; pre-loved is posted by its seller.
  const byCourier = order.items.some((item) => !item.preLoved)
  const steps = copy.steps(order.arrival, order.preLovedArrival)

  return (
    <Container>
      <OrderRating reference={order.reference} dryRun={preview !== undefined} />
      <div className="mx-auto max-w-5xl py-section-tight">
        {preview !== undefined && (
          <p className="mb-6 rounded-lg bg-surface px-3 py-2 text-xs text-ink-muted">
            {copy.previewNote}
          </p>
        )}

        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-positive text-accent-ink">
            <Check className="size-6" strokeWidth={2.5} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
              {copy.eyebrow}
            </p>
            <h1 className="mt-1 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
              {copy.title}
            </h1>
            <p className="mt-3 text-ink-muted">{copy.body}</p>
            <p className="mt-3 text-sm text-ink-muted">
              {copy.reference}{' '}
              <span className="font-semibold tabular-nums text-ink">{order.reference}</span>
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-10 desktop:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-10">
            <section aria-labelledby="next-heading">
              <h2 id="next-heading" className="text-lg font-semibold text-ink">
                {copy.nextHeading}
              </h2>
              <ol className="mt-4 space-y-4">
                {steps.map((step, i) => {
                  const Icon = STEP_ICONS[i] ?? Package
                  return (
                    <li key={step.title} className="flex gap-4">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink">
                        <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-ink">{step.title}</span>
                        <span className="block text-sm text-ink-muted">{step.body}</span>
                      </span>
                    </li>
                  )
                })}
              </ol>
            </section>

            <OrderPickup
              byCourier={byCourier}
              arrival={order.arrival}
              booked={order.pickup}
              onBook={preview !== undefined ? setPreviewPickup : addPickup}
              dryRun={preview !== undefined}
            />
          </div>

          <aside className="h-fit rounded-xl border border-line p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
              {checkout.summary.heading}
            </h2>
            <ul className="mt-4 space-y-4">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <span className="relative h-20 w-16 shrink-0 overflow-hidden bg-surface">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="64px"
                      quality={CARD_QUALITY}
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-semibold text-ink">{item.title}</span>
                    <span className="block text-xs text-ink-muted">{item.detail}</span>
                    {item.preLoved && (
                      <span className="block text-xs text-ink-muted">{copy.preLovedNote}</span>
                    )}
                  </span>
                  <span className="text-sm tabular-nums text-ink">{formatInr(item.priceInr)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">{checkout.confirm.payingLabel}</dt>
                <dd className="text-ink">{order.paymentLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">
                  {order.preLovedArrival === undefined
                    ? checkout.delivery.arrivingLabel
                    : checkout.split.newPieces}
                </dt>
                <dd className="text-right text-ink">{order.arrival}</dd>
              </div>
              {order.preLovedArrival !== undefined && (
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-muted">{checkout.split.preLovedPieces}</dt>
                  <dd className="text-right text-ink">{order.preLovedArrival}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3 pt-1 font-semibold text-ink">
                <dt>{checkout.summary.total}</dt>
                <dd className="text-lg tabular-nums">{formatInr(order.totalInr)}</dd>
              </div>
            </dl>
            {order.donatedPoints > 0 && (
              <p className="mt-3 text-xs text-ink-muted">
                {loyalty.checkoutDonate.thanks(`${order.donatedPoints} points`)}
              </p>
            )}
            <div className="mt-5 flex flex-col gap-2">
              <Link href="/shop" className="btn-primary btn-block text-center">
                {copy.continueAction}
              </Link>
              <Link href="/account/purchases" className="btn-secondary btn-block text-center">
                {copy.purchasesAction}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </Container>
  )
}
