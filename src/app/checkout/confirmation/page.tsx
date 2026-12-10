import type { Metadata } from 'next'
import { OrderConfirmation } from '@/components/patterns/checkout/order-confirmation'
import { checkout } from '@/content/checkout'
import { listProducts } from '@/lib/data'
import type { PlacedOrder } from '@/lib/store/last-order'

export const metadata: Metadata = {
  title: checkout.placed.eyebrow,
  robots: { index: false, follow: false },
}

/**
 * Order confirmation, where checkout lands after paying.
 *
 * `?preview=1` shows it with a sample order, so the page can be reviewed
 * without buying anything. Nothing in a preview is saved.
 */
export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: { preview?: string }
}) {
  return (
    <OrderConfirmation preview={searchParams.preview === '1' ? await sampleOrder() : undefined} />
  )
}

async function sampleOrder(): Promise<PlacedOrder> {
  const { items } = await listProducts({
    filters: { listingType: 'new' },
    sort: 'newest',
    limit: 6,
  })
  const pieces = items.filter((item) => item.availability === 'available').slice(0, 2)
  return {
    reference: 'VP-DEMO-PREVIEW',
    items: pieces.map((item) => ({
      id: item.id,
      title: item.title,
      detail: `${item.color.name} · ${item.size.label}`,
      image: item.primaryImage.url,
      priceInr: item.priceInr,
      preLoved: false,
    })),
    totalInr:
      pieces.reduce((sum, item) => sum + item.priceInr, 0) + checkout.delivery.options[0].feeInr,
    paymentLabel: checkout.payment.methods[0].label,
    arrival: 'Wed 16 – Fri 18 Dec',
    donatedPoints: 0,
    pickup: null,
  }
}
