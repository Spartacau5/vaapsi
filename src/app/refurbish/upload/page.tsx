import type { Metadata } from 'next'
import { RefurbishUpload } from '@/components/patterns/brand/refurbish-upload'
import { refurbishUploadCopy } from '@/content/brand'
import { listOrders } from '@/lib/data'

export const metadata: Metadata = {
  title: refurbishUploadCopy.metaTitle,
  robots: { index: false, follow: false },
}

/**
 * Refurbish → Upload. Starts from a purchase, like selling does: points are
 * for Vaapsi pieces, and the order line already knows which one.
 */
export default async function RefurbishUploadPage() {
  const orders = await listOrders()
  const lines = orders
    .filter((o) => o.status === 'delivered')
    .flatMap((o) =>
      // Vaapsi's own pieces only: pre-loved stock from other brands earns no
      // refurbish points.
      o.lines
        .filter((line) => line.product.listingType === 'new')
        .map((line) => ({
          id: line.id,
          title: line.product.title,
          detail: [line.selection?.colorName, line.selection?.sizeLabel ?? line.size.label]
            .filter(Boolean)
            .join(' · '),
          image: line.product.primaryImage.url,
        })),
    )
  return <RefurbishUpload lines={lines} />
}
