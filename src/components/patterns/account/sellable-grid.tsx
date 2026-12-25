'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { accountCopy } from '@/content/account'
import { liveListingFor, useListingsStore } from '@/lib/store/listings'

export type SellableCard = { lineId: string; card: ReactNode }

/**
 * "Ready to sell" on Your purchases: the same cards, only the sellable ones.
 *
 * The server has already left out anything not delivered or already being
 * sold. This also drops pieces listed from this device (lib/store/listings),
 * after mount, so a piece is never offered twice.
 */
export function SellableGrid({ pieces }: { pieces: readonly SellableCard[] }) {
  const listings = useListingsStore((s) => s.listings)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const copy = accountCopy.purchases.ready

  const shown = mounted
    ? pieces.filter((piece) => liveListingFor(listings, piece.lineId) === undefined)
    : pieces

  if (shown.length === 0) {
    return (
      <div className="mt-8 rounded-xl bg-surface p-10 text-center">
        <p className="text-ink-muted">{copy.empty}</p>
        <Link
          href="/pre-loved#buy"
          className="mt-6 inline-flex h-11 items-center rounded-full border-2 border-ink px-6 text-sm font-semibold uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-background"
        >
          {copy.emptyAction}
        </Link>
      </div>
    )
  }

  return (
    <ul className="mt-8 grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
      {shown.map((piece) => (
        <li key={piece.lineId}>{piece.card}</li>
      ))}
    </ul>
  )
}
