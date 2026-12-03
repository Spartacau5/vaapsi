import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { makers, trinkets, type MakerId } from '@/content/customise'
import type { ProductId } from '@/lib/types'

/** One addition at one placement. See `content/customise.ts`. */
export type Customisation = {
  placementId: string
  trinketId: string
}

/**
 * What a shopper chose to add to each piece, by product.
 *
 * Kept beside the cart rather than inside it, so the cart's line identity
 * (product + colour + size) does not change when someone adds a patch. The
 * checkout reads it for every product in the bag: the price of the additions,
 * the extra lead time, and the route each piece takes to be made.
 *
 * Local to the device, like the cart. IDs only; prices resolve from content.
 */
type CustomisationsState = {
  byProduct: Readonly<Record<string, readonly Customisation[]>>
  set: (productId: ProductId, items: readonly Customisation[]) => void
  clear: (productId?: ProductId) => void
}

export const CUSTOMISATIONS_STORAGE_KEY = 'vaapsi.customisations.v1'

export const useCustomisationsStore = create<CustomisationsState>()(
  persist(
    (set) => ({
      byProduct: {},
      set: (productId, items) =>
        set((state) => {
          const next = { ...state.byProduct }
          if (items.length === 0) delete next[productId]
          else next[productId] = items
          return { byProduct: next }
        }),
      clear: (productId) =>
        set((state) => {
          if (productId === undefined) return { byProduct: {} }
          const next = { ...state.byProduct }
          delete next[productId]
          return { byProduct: next }
        }),
    }),
    { name: CUSTOMISATIONS_STORAGE_KEY },
  ),
)

const byId = new Map(trinkets.map((t) => [t.id, t]))

/** Price (paise) and lead time (longest addition wins) for a set of additions. */
export function customisationTotals(items: readonly Customisation[]): {
  priceInr: number
  leadDays: number
} {
  return items.reduce(
    (acc, item) => {
      const trinket = byId.get(item.trinketId)
      if (trinket === undefined) return acc
      return {
        priceInr: acc.priceInr + trinket.priceInr,
        leadDays: Math.max(acc.leadDays, trinket.leadDays),
      }
    },
    { priceInr: 0, leadDays: 0 },
  )
}

/**
 * Working days a set of additions adds before dispatch, travel included.
 *
 * At one maker the work is done in one pass, so the slowest addition sets the
 * time. Different makers work one after another, and a partner adds the trip
 * there; the trip back to Vaapsi is added once at the end.
 */
export function makingDaysFor(items: readonly Customisation[]): number {
  const slowest = new Map<MakerId, number>()
  for (const item of items) {
    const trinket = byId.get(item.trinketId)
    if (trinket === undefined) continue
    slowest.set(trinket.maker, Math.max(slowest.get(trinket.maker) ?? 0, trinket.leadDays))
  }
  let days = 0
  let lastTransit = 0
  for (const [maker, work] of slowest) {
    days += work + makers[maker].transitDays
    lastTransit = Math.max(lastTransit, makers[maker].transitDays)
  }
  return days + lastTransit
}
