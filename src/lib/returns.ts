import type { ListingType } from '@/lib/types'

/**
 * Return windows (Kanu, Dec 9 call).
 *
 * - **New pieces: 14 days** from delivery, and only for a manufacturing
 *   defect or damage in delivery. Not for fit or a change of mind: a size
 *   guide is provided, and fit returns are where an online brand loses money.
 * - **Pre-loved: 48 hours** from delivery, to report a piece that is not as
 *   described (or arrived damaged).
 *
 * Either way the customer shows us (photos and a description) and we review
 * it before arranging a collection.
 */
export const RETURN_WINDOW_HOURS: Record<'new' | 'pre_loved', number> = {
  new: 24 * 14,
  pre_loved: 48,
}

export type ReturnWindow = { open: true; endsAt: Date; hoursLeft: number } | { open: false }

export function returnWindow(
  listingType: ListingType,
  deliveredAt: string | undefined,
  now: Date = new Date(),
): ReturnWindow {
  if (deliveredAt === undefined) return { open: false }
  const hours = RETURN_WINDOW_HOURS[listingType === 'new' ? 'new' : 'pre_loved']
  const endsAt = new Date(Date.parse(deliveredAt) + hours * 3_600_000)
  const hoursLeft = Math.floor((endsAt.getTime() - now.getTime()) / 3_600_000)
  return hoursLeft > 0 ? { open: true, endsAt, hoursLeft } : { open: false }
}

/** "12 days left" (to the nearest day), "30 hours left" in the last two days. */
export function timeLeft(hoursLeft: number): string {
  if (hoursLeft > 48) {
    const days = Math.round(hoursLeft / 24)
    return `${days} days left`
  }
  return hoursLeft === 1 ? '1 hour left' : `${hoursLeft} hours left`
}
