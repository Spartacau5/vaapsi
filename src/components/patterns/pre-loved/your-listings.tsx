'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { conditionCopy, SHOW_CONDITION_IN_LISTINGS } from '@/content/product'
import { formatInr } from '@/lib/format/currency'
import { daysLeft, useListingsStore } from '@/lib/store/listings'

/**
 * "Your listings" on /pre-loved: the pieces you put up from your purchases,
 * live, with how long until the 30-day check-in. Renders nothing until the
 * on-device store has been read, and nothing at all if you have none.
 */
export function YourListings() {
  const listings = useListingsStore((s) => s.listings)
  const withdraw = useListingsStore((s) => s.withdraw)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const live = mounted ? listings.filter((l) => l.status === 'live') : []
  if (live.length === 0) return null

  return (
    <section
      id="your-listings"
      aria-labelledby="your-listings-heading"
      className="scroll-mt-24 border-t border-line bg-surface"
    >
      <div className="mx-auto max-w-container px-gutter py-section-tight">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <h2
              id="your-listings-heading"
              className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-none text-rust"
            >
              Your listings
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Live now. Keep each piece at home until it sells; we email a prepaid label when it
              does.
            </p>
          </div>
          <Link
            href="/account/purchases"
            className="text-sm font-semibold uppercase tracking-[0.12em] text-ink underline-offset-4 hover:underline"
          >
            List another
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-4 tablet:grid-cols-3 desktop:grid-cols-4 desktop:gap-6">
          {live.map((listing) => {
            const left = daysLeft(listing.listedAt)
            const cover = listing.photos[0]
            return (
              <li key={listing.id} className="flex flex-col">
                <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-background">
                  {cover !== undefined ? (
                    // eslint-disable-next-line @next/next/no-img-element -- seller's own photo, a data URL
                    <img
                      src={cover}
                      alt={`${listing.title}, your photo`}
                      className="size-full object-cover"
                    />
                  ) : (
                    <Image
                      src={listing.fallbackImage}
                      alt={listing.title}
                      fill
                      sizes="(min-width: 1024px) 22vw, 45vw"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute left-2 top-2 rounded-full bg-brand px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-brand-ink">
                    Yours · Live
                  </span>
                  {listing.photos.length > 1 && (
                    <span className="absolute bottom-2 right-2 rounded-full bg-background/90 px-2 py-0.5 text-xs text-ink">
                      {listing.photos.length} photos
                    </span>
                  )}
                </div>
                <p className="mt-3 font-medium text-ink">{listing.title}</p>
                <p className="text-sm text-ink-muted">
                  {listing.detail}
                  {SHOW_CONDITION_IN_LISTINGS && ` · ${conditionCopy[listing.condition].label}`}
                </p>
                <p className="mt-1 font-semibold tabular-nums text-ink">
                  {formatInr(listing.askingInr)}
                </p>
                <p className="mt-1 text-xs text-ink-subtle">
                  {left > 0
                    ? `${left} ${left === 1 ? 'day' : 'days'} until we check in`
                    : 'Time to decide: relist, donate or recycle'}
                </p>
                <button
                  type="button"
                  onClick={() => withdraw(listing.id)}
                  className="mt-2 self-start text-xs text-ink-muted underline underline-offset-2 hover:text-ink"
                >
                  Take it down<span className="sr-only">{`: ${listing.title}`}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
