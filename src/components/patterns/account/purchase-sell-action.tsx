'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Tag } from 'lucide-react'
import { accountCopy } from '@/content/account'
import { formatInr } from '@/lib/format/currency'
import { liveListingFor, useListingsStore } from '@/lib/store/listings'

/**
 * Selling, on a purchase card, in two parts that sit in different places:
 *
 * - `PurchaseSellButton`: a compact "Sell" right under the price (Kanu,
 *   Dec 3). Gone once the piece is listed.
 * - `PurchaseListingStatus`: once listed from this device, "Live on
 *   Pre-loved for ₹…" with a link to it and a way to take it down, at the foot
 *   of the card. Nothing before then.
 *
 * Both read the device's listings after mount, so a shopper with no listings
 * never sees a flash, and server-render as the not-listed state.
 */
function useListing(lineId: string) {
  const listings = useListingsStore((s) => s.listings)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? liveListingFor(listings, lineId) : undefined
}

export function PurchaseSellButton({
  lineId,
  name,
  fromReady = false,
}: {
  lineId: string
  name: string
  /** Pressed in "Ready to sell", so the sell page's back link returns there. */
  fromReady?: boolean
}) {
  const listing = useListing(lineId)
  if (listing !== undefined) return null
  return (
    <Link
      href={`/account/sell/${lineId}${fromReady ? '?from=ready' : ''}`}
      aria-label={accountCopy.purchases.sellActionLabel(name)}
      className="inline-flex h-8 items-center gap-1 rounded-full bg-ink px-3.5 text-xs font-semibold uppercase tracking-[0.1em] text-background transition-colors hover:bg-accent"
    >
      {accountCopy.purchases.sellAction}
      <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  )
}

export function PurchaseListingStatus({ lineId }: { lineId: string }) {
  const listing = useListing(lineId)
  const withdraw = useListingsStore((s) => s.withdraw)
  if (listing === undefined) return null

  return (
    <div className="rounded-lg bg-brand p-3 text-brand-ink">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Tag className="size-4 shrink-0" aria-hidden />
        {accountCopy.purchases.listedTitle(formatInr(listing.askingInr))}
      </p>
      <p className="mt-1 text-xs text-brand-ink-muted">{accountCopy.purchases.listedNote}</p>
      <p className="mt-2 flex gap-4 text-xs">
        <Link
          href="/pre-loved#your-listings"
          className="font-semibold underline underline-offset-2"
        >
          {accountCopy.purchases.listedView}
        </Link>
        <button
          type="button"
          onClick={() => withdraw(listing.id)}
          className="underline underline-offset-2 opacity-80 hover:opacity-100"
        >
          {accountCopy.purchases.listedWithdraw}
        </button>
      </p>
    </div>
  )
}
