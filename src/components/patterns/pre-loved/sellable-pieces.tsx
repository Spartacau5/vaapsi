'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { preLoved } from '@/content/pre-loved'
import { CARD_QUALITY } from '@/lib/image'
import { liveListingFor, useListingsStore } from '@/lib/store/listings'

export type SellablePiece = {
  lineId: string
  title: string
  detail: string
  image: string
  imageAlt: string
}

/**
 * The pieces you can sell, one row each: photo, name, colour and size, Sell.
 *
 * The server has already left out anything not delivered or already being
 * sold. This also drops pieces listed from this device (lib/store/listings),
 * after mount, so a piece is never offered twice.
 */
export function SellablePieces({ pieces }: { pieces: readonly SellablePiece[] }) {
  const listings = useListingsStore((s) => s.listings)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const copy = preLoved.sellPicker

  const shown = mounted
    ? pieces.filter((piece) => liveListingFor(listings, piece.lineId) === undefined)
    : pieces

  if (shown.length === 0) {
    return (
      <div className="rounded-xl bg-surface p-8 text-center">
        <p className="text-ink-muted">{copy.empty}</p>
        <Link
          href="/pre-loved#buy"
          className="mt-5 inline-flex h-11 items-center rounded-full border-2 border-ink px-6 text-sm font-semibold uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-background"
        >
          {copy.emptyAction}
        </Link>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-line border-y border-line">
      {shown.map((piece) => (
        <li key={piece.lineId} className="flex items-center gap-4 py-4">
          <span className="relative h-24 w-[4.5rem] shrink-0 overflow-hidden rounded-md bg-surface">
            <Image
              src={piece.image}
              alt={piece.imageAlt}
              fill
              sizes="4.5rem"
              quality={CARD_QUALITY}
              className="object-cover"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-ink">{piece.title}</span>
            <span className="block text-sm text-ink-muted">{piece.detail}</span>
          </span>
          <Link
            href={`/account/sell/${piece.lineId}`}
            aria-label={copy.actionLabel(piece.title)}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink px-5 text-sm font-semibold uppercase tracking-[0.1em] text-background transition-colors hover:bg-accent"
          >
            {copy.action}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}
