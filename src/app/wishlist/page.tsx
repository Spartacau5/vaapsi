import type { Metadata } from 'next'
import { SavedPieces } from './saved-pieces'
import { listProducts } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Saved pieces',
  robots: { index: false, follow: false },
}

/**
 * Saved pieces. The wishlist lives on the device (IDs only), so the server
 * hands over the catalogue and the client keeps the ones you saved.
 */
export default async function WishlistPage() {
  const page = await listProducts({ limit: 1000 })
  return <SavedPieces products={page.items} />
}
