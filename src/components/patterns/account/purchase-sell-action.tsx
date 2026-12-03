'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Tag } from 'lucide-react'
import { accountCopy } from '@/content/account'
import { formatInr } from '@/lib/format/currency'
import { liveListingFor, useListingsStore } from '@/lib/store/listings'

/**
 * The action on a purchase card: "Sell this back", or, once listed from this
 * device, its live state with a link to it and a way to take it down.
 *
 * Server-rendered as the Sell button; swaps to the listed state after mount,
 * so a shopper with no listings never sees a flash.
 */
export function PurchaseSellAction({ lineId }: { lineId: string }) {
  const listings = useListingsStore((s) => s.listings)
  const withdraw = useListingsStore((s) => s.withdraw)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const listing = mounted ? liveListingFor(listings, lineId) : undefined

  if (listing === undefined) {
    return (
      <Link
        href={`/account/sell/${lineId}`}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-ink text-sm font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-ink hover:text-background"
      >
        {accountCopy.purchases.sellAction}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    )
  }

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
