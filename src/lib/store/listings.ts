import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Condition } from '@/lib/types'
import type { PayoutMethod } from '@/content/account'

/**
 * Pre-loved listings made on this device: the seller side of "Buy and sell
 * among peeps", mocked until there is a listings backend.
 *
 * The model (agreed Dec 2026): the seller keeps the garment at home. The
 * listing goes live once the label photo confirms it is a Vaapsi piece from
 * their purchases. When it sells, Vaapsi emails a prepaid label. After 30 days
 * unsold the seller is asked to relist, donate or recycle; no answer in 14 more
 * days ends the listing. See docs/brand-redesign.md.
 *
 * The India team replaces this with `createResaleRequest` returning a live
 * listing, and the pre-loved grid reading it like any other product.
 */
export type MyListing = {
  id: string
  orderLineId: string
  productSlug: string
  title: string
  detail: string
  /** Integer paise, like every price in the app. */
  askingInr: number
  /** How the seller chose to be paid. Optional for listings made before. */
  payoutMethod?: PayoutMethod
  condition: Condition
  /** Downscaled JPEG data URLs; the first is the cover. */
  photos: readonly string[]
  /** Falls back to the catalogue shot when no photo was uploaded. */
  fallbackImage: string
  listedAt: string
  status: 'live' | 'withdrawn'
}

type ListingsState = {
  listings: readonly MyListing[]
  add: (listing: Omit<MyListing, 'listedAt' | 'status'>) => void
  withdraw: (id: string) => void
}

export const LISTINGS_STORAGE_KEY = 'vaapsi.listings.v1'

/** Days a listing runs before the seller is asked what to do with it. */
export const LISTING_REVIEW_DAYS = 30

export const useListingsStore = create<ListingsState>()(
  persist(
    (set) => ({
      listings: [],
      add: (listing) =>
        set((state) => ({
          listings: [
            { ...listing, listedAt: new Date().toISOString(), status: 'live' },
            // One listing per purchase line: relisting replaces the old one.
            ...state.listings.filter((l) => l.orderLineId !== listing.orderLineId),
          ],
        })),
      withdraw: (id) =>
        set((state) => ({
          listings: state.listings.map((l) => (l.id === id ? { ...l, status: 'withdrawn' } : l)),
        })),
    }),
    { name: LISTINGS_STORAGE_KEY },
  ),
)

export function liveListingFor(listings: readonly MyListing[], orderLineId: string) {
  return listings.find((l) => l.orderLineId === orderLineId && l.status === 'live')
}

/** Days left before the 30-day check-in. Never below zero. */
export function daysLeft(listedAt: string, now: Date = new Date()): number {
  const elapsed = (now.getTime() - Date.parse(listedAt)) / 86_400_000
  return Math.max(0, Math.ceil(LISTING_REVIEW_DAYS - elapsed))
}
