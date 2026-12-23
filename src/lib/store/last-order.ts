import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Paise } from '@/lib/types'

/**
 * The order just placed, so /checkout/confirmation is a page that survives a
 * refresh. A stand-in for `GET /orders/:id`, on the device, and deliberately
 * without the shopper's contact details or address: nothing typed at checkout
 * is stored.
 */
export type PlacedOrder = {
  reference: string
  items: readonly {
    id: string
    title: string
    detail: string
    image: string
    priceInr: Paise
    preLoved: boolean
  }[]
  totalInr: Paise
  paymentLabel: string
  /** The estimate as shown at checkout, e.g. "Wed 16 – Fri 18 Dec". */
  arrival: string
  /**
   * Only on an order of both kinds: when the pre-loved pieces land. `arrival`
   * is then the new pieces', which our courier brings.
   */
  preLovedArrival?: string
  donatedPoints: number
  /** Old clothes the courier will take when this order arrives. */
  pickup: { pieces: number; points: number } | null
}

type LastOrderState = {
  order: PlacedOrder | null
  place: (order: Omit<PlacedOrder, 'pickup'>) => void
  addPickup: (pickup: { pieces: number; points: number }) => void
}

export const useLastOrderStore = create<LastOrderState>()(
  persist(
    (set) => ({
      order: null,
      place: (order) => set({ order: { ...order, pickup: null } }),
      addPickup: (pickup) =>
        set((state) => ({ order: state.order === null ? null : { ...state.order, pickup } })),
    }),
    { name: 'vaapsi.last-order.v1' },
  ),
)
