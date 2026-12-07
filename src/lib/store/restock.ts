import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ProductId } from '@/lib/types'

/**
 * "Email me when it's back": the out-of-stock card's bell.
 *
 * A stand-in, like the wishlist: it remembers on this device which products
 * the shopper asked about, so the card can say "we'll email you" on the next
 * visit. Nothing is sent. When the backend exists, `subscribe` becomes a call
 * to it and this store keeps only the confirmation state.
 */
type RestockState = {
  /** Product id → the email it was requested for. */
  requests: Readonly<Record<ProductId, string>>
  subscribe: (productId: ProductId, email: string) => void
}

export const RESTOCK_STORAGE_KEY = 'vaapsi.restock.v1'

export const useRestockStore = create<RestockState>()(
  persist(
    (set) => ({
      requests: {},
      subscribe: (productId, email) =>
        set((state) => ({ requests: { ...state.requests, [productId]: email } })),
    }),
    { name: RESTOCK_STORAGE_KEY },
  ),
)
