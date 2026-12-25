'use client'

import { useState } from 'react'
import { Ruler } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ConfirmOrder } from './confirm-order'
import { DeliveryOptions, StandardDelivery } from './delivery-options'
import { ItemPreview, variantOf } from './item-preview'
import { MockPayment } from './mock-payment'
import { PointsRedeem } from './points-redeem'
import { OrderCard, SplitOrder, SplitTotal } from './split-order'
import { SummaryRow } from './summary-row'
import type { PaymentMethodId } from './mock-payment'
import { useCart } from '../cart/use-cart'
import { Col, Container, Grid, Row, Rule, Stack } from '@/components/primitives/layout'
import { Eyebrow, Type } from '@/components/primitives/type'
import { checkout } from '@/content/checkout'
import { loyalty, PAISE_PER_POINT, POINT_STEP } from '@/content/loyalty'
import { spendable, usePool } from '@/lib/store/circle'
import type { DeliveryOption } from '@/content/checkout'
import { CARD_QUALITY } from '@/lib/image'
import { formatArrival } from '@/lib/format/arrival'
import { formatInr } from '@/lib/format/currency'
import { orderGst, preLovedGst, preLovedGstRate } from '@/lib/format/gst'
import { returnsCopy } from '@/content/returns'
import { PromoCode } from './promo-code'
import type { PromoResult } from '@/lib/promo'
import { RESALE_SHIPPING_INR, RESALE_SHIPPING_SELLER_SHARE } from '@/content/account'
import { useCartStore } from '@/lib/store/cart'
import { useLastOrderStore } from '@/lib/store/last-order'

/**
 * The checkout page.
 *
 * ## What is real and what is a mock
 *
 * The form, the delivery choice and the totals are real. **Payment is a demo
 * mock, labelled as one on screen** — see `MockPayment`, which documents the
 * four safeguards that keep it impossible to mistake for a live checkout.
 * Nothing on this page is sent anywhere; there is no network call in the flow
 * except the one that resolves the bag.
 *
 * ## The summary shows the garments
 *
 * It used to show a subtotal and a count, which meant a shopper reached the last
 * step of a purchase without ever seeing what they were buying. It now lists
 * every line with its photograph, the chosen colour and size, and its price —
 * resolved live through `useCart`, so a garment that sells while someone fills
 * in their address is caught here rather than after payment.
 *
 * ## The arithmetic
 *
 * Subtotal comes from the resolved lines. A delivery fee adds; a delivery
 * discount subtracts and is floored, so a saving is never quoted larger than it
 * is.
 *
 * **GST is now a line on the summary**, replacing the note that used to say tax
 * would be shown at payment. It is a *component* of the total rather than an
 * addition to it, because every price on this site is GST-inclusive — which is
 * what a displayed price means in India — so the total does not move when the
 * row appears. `lib/format/gst` carries the rate split, the reason it is
 * extracted rather than added, and the resale question still open with the
 * accountants.
 *
 * ## One clock
 *
 * `now` is captured once, here, and handed to everything that states a delivery
 * date — the option rows, the summary, the confirmation dialog. Three
 * components each calling `new Date()` would eventually disagree with each
 * other by a day at midnight, and the estimate has to be the same number
 * everywhere it appears on one page.
 */
export function CheckoutView() {
  const { cart, isLoading } = useCart()
  const clear = useCartStore((state) => state.clear)

  const [delivery, setDelivery] = useState<DeliveryOption>(checkout.delivery.options[0]!)
  const [paymentReady, setPaymentReady] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card')
  const router = useRouter()
  const placeOrder = useLastOrderStore((state) => state.place)
  // Paid, on the way to the confirmation: the bag is empty but not "empty".
  const [placed, setPlaced] = useState(false)
  // Vaapsi Points to spend on this order, from the circle's shared pool.
  const pool = usePool()
  const [pointsWanted, setPointsWanted] = useState(0)
  // Promo code: one per order (lib/promo is a placeholder for the backend).
  const [promo, setPromo] = useState<Extract<PromoResult, { ok: true }> | null>(null)

  /*
    One clock for the page, captured once on first render. A state initialiser
    rather than a bare `new Date()` in the body, so a re-render (choosing a
    delivery tier, typing a card number) does not silently re-date the order
    mid-session.
  */
  const [now] = useState(() => new Date())

  const lines = cart?.lines ?? []
  const activeLines = lines.filter((line) => line.status === 'active')
  const subtotalInr = activeLines.reduce((sum, line) => sum + line.priceAtAddInr, 0)

  /*
    New stock and pre-loved are priced differently (Kanu, Dec 9):
    - New: GST is inside the price; our delivery tiers and their discount apply.
    - Pre-loved: GST is added on top (5% up to ₹2,500, 18% above), and each
      piece ships from its seller, the buyer paying half of that shipping.
      Standard delivery only, no Now or Wow, and no paying with points
      (user, Dec 22).
  */
  const newLines = activeLines.filter((line) => line.product.listingType === 'new')
  const preLovedLines = activeLines.filter((line) => line.product.listingType !== 'new')
  const newSubtotalInr = newLines.reduce((sum, line) => sum + line.priceAtAddInr, 0)
  const preLovedShippingInr =
    preLovedLines.length * Math.round(RESALE_SHIPPING_INR * (1 - RESALE_SHIPPING_SELLER_SHARE))
  const preLovedGstInr = preLovedLines.reduce(
    (sum, line) => sum + preLovedGst(line.priceAtAddInr),
    0,
  )
  // Our delivery is for our own stock; a bag of only pre-loved has none.
  const deliveryFeeInr = newLines.length > 0 ? delivery.feeInr : 0

  // The tier discount applies to new garments: it rewards waiting for our stock.
  const tierDiscount = Math.floor((newSubtotalInr * delivery.discountPercent) / 100)
  // A promo code, on what is left of the new garments.
  const promoInr =
    promo === null ? 0 : Math.floor(((newSubtotalInr - tierDiscount) * promo.percentOff) / 100)
  const discount = tierDiscount + promoInr

  // Points: one per rupee, in blocks of 50, never more than the new garments
  // cost after the discounts, nor more than the circle has. Not on pre-loved.
  const pointsMax = spendable(
    pool.total,
    Math.floor((newSubtotalInr - discount) / PAISE_PER_POINT),
    POINT_STEP,
  )
  const pointsUsed = Math.min(pointsWanted, pointsMax)
  const pointsInr = pointsUsed * PAISE_PER_POINT

  // Each kind's own cost, everything included: the two cards of a mixed bag.
  const newTotalInr = newSubtotalInr - discount - pointsInr + deliveryFeeInr
  const preLovedTotalInr = subtotalInr - newSubtotalInr + preLovedShippingInr + preLovedGstInr
  const total = newTotalInr + preLovedTotalInr

  // New stock: contained in the prices above, not added to them. See the note
  // on the arithmetic — this figure is why the total does not change.
  const gst = orderGst({
    lineInr: newLines.map((line) => line.priceAtAddInr),
    discountInr: Math.min(newSubtotalInr, discount + pointsInr),
    deliveryInr: deliveryFeeInr,
  })

  // Nothing is made to order any more: "Make it your own" happens after
  // delivery (Kanu, Dec 3), so the tier's lead time is the whole story.
  // Pre-loved keeps its own dates whichever tier the new pieces take.
  const newArrival = formatArrival(delivery.lead, now)
  const preLovedArrival = formatArrival(checkout.delivery.preLoved.lead, now)
  const mixedBag = newLines.length > 0 && preLovedLines.length > 0
  // One date for the order: the new pieces' in a mixed bag, which also states
  // the pre-loved one beside it.
  const arrivalText = newLines.length > 0 ? newArrival : preLovedArrival
  const arrival = checkout.delivery.arrives(arrivalText)

  // The dialog names the method back to the shopper rather than showing an id.
  const paymentLabel =
    checkout.payment.methods.find((entry) => entry.id === paymentMethod)?.label ?? ''

  // New and pre-loved together: a card each, then one total. See `SplitOrder`.
  const mixedSummary = (
    <SplitOrder count={lines.length}>
      <OrderCard
        title={checkout.split.newPieces}
        sender={checkout.split.newSender}
        lines={lines.filter((line) => line.product.listingType === 'new')}
        subtotalInr={newTotalInr}
        note={checkout.split.includesGst(formatInr(gst))}
        charges={
          <>
            {tierDiscount > 0 && (
              <SummaryRow
                label={`${checkout.summary.discount} (${delivery.discountPercent}%)`}
                value={`− ${formatInr(tierDiscount)}`}
                positive
              />
            )}
            {promo !== null && promoInr > 0 && (
              <SummaryRow
                label={checkout.promo.summary(promo.code)}
                value={`− ${formatInr(promoInr)}`}
                positive
              />
            )}
            {pointsUsed > 0 && (
              <SummaryRow
                label={loyalty.checkout.summaryLabel(pointsUsed)}
                value={`− ${formatInr(pointsInr)}`}
                positive
              />
            )}
            <SummaryRow label={checkout.summary.deliveryLabel} value={formatInr(deliveryFeeInr)} />
          </>
        }
      >
        <DeliveryOptions
          subtotalInr={newSubtotalInr}
          selected={delivery.id}
          onChange={setDelivery}
          now={now}
          compact
        />
        <PointsRedeem
          available={pool.total}
          max={pointsMax}
          value={pointsUsed}
          onChange={setPointsWanted}
          compact
        />
        <PromoCode applied={promo} onApply={setPromo} />
      </OrderCard>

      <OrderCard
        title={checkout.split.preLovedPieces}
        sender={checkout.split.preLovedSender(preLovedLines.length)}
        lines={lines.filter((line) => line.product.listingType !== 'new')}
        subtotalInr={preLovedTotalInr}
        charges={
          <>
            <SummaryRow
              label={checkout.split.shipping}
              value={`+ ${formatInr(preLovedShippingInr)}`}
            />
            <SummaryRow
              label={checkout.split.preLovedGst(
                [...new Set(preLovedLines.map((line) => preLovedGstRate(line.priceAtAddInr)))].sort(
                  (a, b) => a - b,
                ),
              )}
              value={`+ ${formatInr(preLovedGstInr)}`}
            />
          </>
        }
      >
        <StandardDelivery now={now} compact />
      </OrderCard>

      <SplitTotal newInr={newTotalInr} preLovedInr={preLovedTotalInr} />
    </SplitOrder>
  )

  if (placed) return <div className="min-h-[60svh]" aria-busy />

  if (!isLoading && lines.length === 0) return <EmptyBag />

  return (
    <Container>
      <Stack gap={6} className="py-section-tight">
        <Stack gap={2}>
          <Eyebrow>{checkout.eyebrow}</Eyebrow>
          <Type as="h1" family="display" size="3xl" weight="heading">
            {checkout.title}
          </Type>
        </Stack>

        {/* Desktop: the form runs down both rows; the second row takes the slack. */}
        <Grid gap="loose" rowGap="default" className="desktop:grid-rows-[auto_1fr]">
          {/* ---- The form */}
          <Col mobile={4} tablet={8} desktop={7} className="desktop:row-span-2">
            {/* Capped on wide screens: full-column fields ran too long (user, Dec 22). */}
            <Stack gap={8} className="desktop:max-w-xl">
              <Fieldset legend={checkout.steps.address}>
                <Field label={checkout.address.name} autoComplete="name" />
                <Field label={checkout.address.line1} autoComplete="address-line1" />
                <Field label={checkout.address.line2} autoComplete="address-line2" />
                <Row gap={3} wrap>
                  <div className="min-w-0 flex-1">
                    <Field label={checkout.address.city} autoComplete="address-level2" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Field label={checkout.address.state} autoComplete="address-level1" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Field
                      label={checkout.address.pin}
                      autoComplete="postal-code"
                      inputMode="numeric"
                    />
                  </div>
                </Row>
              </Fieldset>

              <Stack gap={3} className="border-t border-line pt-6">
                <Eyebrow as="h2">{checkout.payment.heading}</Eyebrow>
                <MockPayment onValidityChange={setPaymentReady} onMethodChange={setPaymentMethod} />
              </Stack>

              {/*
                Contact last, just before paying (call, Dec 21): a shopper
                arriving from a link sets up the order first and only gives an
                email and phone once they are ready to pay. Both stay required.
              */}
              <div className="border-t border-line pt-6">
                <Fieldset legend={checkout.steps.contact}>
                  <Field
                    label={checkout.contact.email}
                    help={checkout.contact.emailHelp}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                  />
                  <Field
                    label={checkout.contact.phone}
                    help={checkout.contact.phoneHelp}
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                  />
                </Fieldset>
              </div>
            </Stack>
          </Col>

          {/* ---- The summary, with the actual garments in it */}
          <Col mobile={4} tablet={8} desktop={5} className="order-first desktop:order-none">
            {mixedBag ? (
              mixedSummary
            ) : (
              <Stack gap={4} className="border border-line p-6">
                <Row gap={3} justify="between" align="baseline">
                  <Eyebrow as="h2">{checkout.summary.heading}</Eyebrow>
                  <Type as="span" size="xs" tone="subtle" numeric>
                    {checkout.summary.itemsHeading(lines.length)}
                  </Type>
                </Row>
                <Rule />

                <Stack gap={4} as="ul">
                  {lines.map((line) => (
                    <li key={line.id}>
                      <Row gap={3} align="start" wrap={false}>
                        <ItemPreview line={line} className="flex min-w-0 flex-1 items-start gap-3">
                          <span className="relative block h-20 w-16 shrink-0 overflow-hidden bg-surface">
                            <Image
                              src={line.product.primaryImage.url}
                              alt={line.product.primaryImage.alt}
                              fill
                              sizes="64px"
                              quality={CARD_QUALITY}
                              className="object-cover"
                            />
                          </span>

                          <span className="flex min-w-0 flex-1 flex-col">
                            <Type
                              as="span"
                              size="sm"
                              weight="emphasis"
                              truncate
                              className="underline decoration-line-strong underline-offset-4 group-hover/preview:decoration-ink"
                            >
                              {line.product.title}
                            </Type>
                            {/* What is actually being charged for: the variant. */}
                            <Type as="span" size="xs" tone="muted" truncate>
                              {variantOf(line)}
                            </Type>
                            <Type as="span" size="xs" tone="subtle" truncate>
                              {line.product.composition}
                            </Type>
                          </span>
                        </ItemPreview>

                        <Type as="span" size="sm" numeric className="shrink-0">
                          {formatInr(line.priceAtAddInr)}
                        </Type>
                      </Row>
                    </li>
                  ))}
                </Stack>

                {/*
                Delivery and points beside the garments and the total (call,
                Dec 21), so the price visibly moves as they are chosen, like a
                cash-or-points fare picker. On a phone this whole box comes
                first, for the same reason.
              */}
                <Rule />
                <Stack gap={3}>
                  <Eyebrow as="h2">{checkout.delivery.heading}</Eyebrow>
                  {newLines.length > 0 && (
                    <DeliveryOptions
                      subtotalInr={newSubtotalInr}
                      selected={delivery.id}
                      onChange={setDelivery}
                      now={now}
                    />
                  )}
                  {preLovedLines.length > 0 && <StandardDelivery now={now} />}
                </Stack>

                {/* Vaapsi Points (Kanu, Dec 3): spent here, in blocks of 50, on new
                  pieces only (user, Dec 22). */}
                {newLines.length > 0 && (
                  <Stack gap={3} className="border-t border-line pt-4">
                    <Eyebrow as="h2">{loyalty.checkout.heading}</Eyebrow>
                    <PointsRedeem
                      available={pool.total}
                      max={pointsMax}
                      value={pointsUsed}
                      onChange={setPointsWanted}
                    />
                  </Stack>
                )}

                <PromoCode applied={promo} onApply={setPromo} />

                <Rule />

                <Stack gap={2}>
                  <SummaryRow label={checkout.summary.subtotal} value={formatInr(subtotalInr)} />

                  {/*
                  A negative number in the accent read as an error — red for
                  "− ₹1,845" tells a shopper something went wrong, when it is
                  the one line on the summary that is purely in their favour.
                  Green, and the same green as the tier that produced it, so
                  the two are visibly the same fact. See `--positive`.
                */}
                  {tierDiscount > 0 && (
                    <SummaryRow
                      label={`${checkout.summary.discount} (${delivery.discountPercent}%)`}
                      value={`− ${formatInr(tierDiscount)}`}
                      positive
                    />
                  )}

                  {promo !== null && promoInr > 0 && (
                    <SummaryRow
                      label={checkout.promo.summary(promo.code)}
                      value={`− ${formatInr(promoInr)}`}
                      positive
                    />
                  )}

                  {pointsUsed > 0 && (
                    <SummaryRow
                      label={loyalty.checkout.summaryLabel(pointsUsed)}
                      value={`− ${formatInr(pointsInr)}`}
                      positive
                    />
                  )}

                  {/*
                  One delivery row, labelled just "Delivery".

                  It used to read "Delivery · 15% off — Included", which was two
                  faults in one line: it repeated the tier name that the green
                  discount row above already carries, and "Included" described a
                  charge that now exists. The tier is named once, on the row that
                  says what it saved.
                */}
                  {newLines.length > 0 && (
                    <SummaryRow
                      label={checkout.summary.deliveryLabel}
                      value={formatInr(deliveryFeeInr)}
                    />
                  )}

                  {preLovedLines.length > 0 && (
                    <SummaryRow
                      label={checkout.summary.preLovedShipping(preLovedLines.length)}
                      value={formatInr(preLovedShippingInr)}
                    />
                  )}

                  {/*
                  GST. Inside the total rather than added to it, hence the
                  "included" qualifier — without it a shopper reasonably reads a
                  tax row as a further charge and expects the total to be higher
                  than the arithmetic above it.
                */}
                  {newLines.length > 0 && (
                    <SummaryRow
                      label={`${checkout.summary.gst} (${checkout.summary.gstIncluded})`}
                      value={formatInr(gst)}
                    />
                  )}

                  {/* Pre-loved: added on top, so it is a charge, and says so. */}
                  {preLovedLines.length > 0 && (
                    <div>
                      <SummaryRow
                        label={checkout.summary.preLovedGst}
                        value={`+ ${formatInr(preLovedGstInr)}`}
                      />
                      <Type size="xs" tone="subtle">
                        {checkout.summary.preLovedGstNote}
                      </Type>
                    </div>
                  )}
                </Stack>

                <Rule />
                <SummaryRow label={checkout.summary.total} value={formatInr(total)} strong />

                {/*
                When it lands. The page never said this outside the confirmation
                dialog, which meant the one fact a shopper most wants before
                committing was behind the commit button.
              */}
                <Row gap={3} justify="between" align="baseline" wrap={false} className="pt-1">
                  <Type as="span" size="sm" tone="muted">
                    {checkout.delivery.arrivingLabel}
                  </Type>
                  <Type
                    as="span"
                    size="sm"
                    weight="emphasis"
                    numeric
                    className="text-right"
                    suppressHydrationWarning
                  >
                    {arrivalText}
                  </Type>
                </Row>

                <Type size="xs" tone="subtle">
                  {checkout.delivery.provisionalNote}
                </Type>
              </Stack>
            )}
          </Col>

          {/*
            Paying: last on phones; on desktop under the summary, beside the form
            (user, Dec 22). One button in its own cell, not one per layout, so
            there is a single review dialog.
          */}
          <Col
            mobile={4}
            tablet={8}
            desktop={5}
            startDesktop={8}
            className="border-t border-line pt-6 desktop:border-t-0 desktop:pt-0"
          >
            {/* Returns are for defects, not fit (Kanu, Dec 9). */}
            <p className="mb-4 flex items-start gap-2 rounded-lg bg-surface px-3 py-2.5 text-sm text-ink-muted">
              <Ruler className="mt-0.5 size-4 shrink-0" aria-hidden />
              {returnsCopy.sizeWarningCheckout}
            </p>
            <ConfirmOrder
              lines={activeLines}
              subtotalInr={subtotalInr}
              savingInr={discount}
              pointsInr={pointsInr}
              pointsLabel={loyalty.checkout.summaryLabel(pointsUsed)}
              totalInr={total}
              deliveryWindow={arrival}
              parts={
                mixedBag
                  ? [
                      {
                        label: checkout.split.newPieces,
                        totalInr: newTotalInr,
                        arrival: newArrival,
                      },
                      {
                        label: checkout.split.preLovedPieces,
                        totalInr: preLovedTotalInr,
                        arrival: preLovedArrival,
                      },
                    ]
                  : undefined
              }
              paymentLabel={paymentLabel}
              disabled={!paymentReady || lines.length === 0}
              onPlaced={() => {
                const ref = reference()
                if (pointsUsed > 0) pool.spend(pointsUsed, 'redeem', `Order ${ref}`)
                placeOrder({
                  reference: ref,
                  items: activeLines.map((line) => ({
                    id: line.id,
                    title: line.product.title,
                    detail: variantOf(line),
                    image: line.product.primaryImage.url,
                    priceInr: line.priceAtAddInr,
                    preLoved: line.product.listingType !== 'new',
                  })),
                  totalInr: total,
                  paymentLabel,
                  arrival: arrivalText,
                  preLovedArrival: mixedBag ? preLovedArrival : undefined,
                  // Giving is off at checkout (user, Dec 22); see /account points.
                  donatedPoints: 0,
                })
                setPlaced(true)
                clear()
                router.push('/checkout/confirmation')
              }}
            />
          </Col>
        </Grid>
      </Stack>
    </Container>
  )
}

/** A demo order reference. Not an order number — there is no order. */
function reference(): string {
  return `VP-DEMO-${Math.floor(Math.random() * 9000 + 1000)}`
}

function EmptyBag() {
  return (
    <Container>
      <Stack gap={4} className="max-w-measure py-section">
        <Type as="h1" family="display" size="2xl" weight="heading">
          {checkout.summary.empty}
        </Type>
        <Link href="/shop" className="btn-primary self-start">
          {checkout.summary.emptyAction}
        </Link>
      </Stack>
    </Container>
  )
}

function Fieldset({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3">
        <Eyebrow as="span">{legend}</Eyebrow>
      </legend>
      <Stack gap={4}>{children}</Stack>
    </fieldset>
  )
}

/**
 * One field. A visible `<label>` wrapping its input rather than a placeholder
 * standing in for one — a placeholder disappears the moment someone types, which
 * is exactly when they most need to know what the box is for.
 */
function Field({
  label,
  help,
  type = 'text',
  autoComplete,
  inputMode,
}: {
  label: string
  help?: string
  type?: string
  autoComplete?: string
  inputMode?: 'text' | 'email' | 'tel' | 'numeric'
}) {
  return (
    <label className="block">
      <Type as="span" size="xs" tone="subtle" tracking="caps">
        {label}
      </Type>
      <input
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className="ease mt-1.5 w-full border border-line bg-background px-3 py-2.5 text-sm text-ink transition-colors duration-fast focus:border-ink focus:outline-none"
      />
      {help !== undefined && (
        <Type size="xs" tone="subtle" className="mt-1">
          {help}
        </Type>
      )}
    </label>
  )
}
