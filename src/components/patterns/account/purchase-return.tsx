'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AlertCircle, Clock } from 'lucide-react'
import { returnsCopy } from '@/content/returns'
import { returnWindow, timeLeft } from '@/lib/returns'
import { usePieceClaimsStore } from '@/lib/store/piece-claims'
import { useReturnsStore } from '@/lib/store/returns'
import type { ListingType } from '@/lib/types'

/**
 * "Report a problem" on a delivered purchase, while its return window is
 * open: 14 days for new, 48 hours for pre-loved (Kanu, Dec 9). Once sent, it
 * says the request is being looked at.
 *
 * Rendered only after mount: the window depends on the clock, and a piece
 * made your own (claimed for points) can no longer be returned.
 */
export function PurchaseReturn({
  lineId,
  listingType,
  deliveredAt,
}: {
  lineId: string
  listingType: ListingType
  deliveredAt: string | undefined
}) {
  const request = useReturnsStore((s) => s.requests[lineId])
  const claim = usePieceClaimsStore((s) => s.claims[lineId])
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => setNow(new Date()), [])
  if (now === null) return null

  if (request !== undefined) {
    return (
      <div className="flex items-start gap-3 rounded-lg bg-surface p-3 text-xs">
        <Clock className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
        <div>
          <p className="font-semibold text-ink">{returnsCopy.requested}</p>
          <p className="text-ink-muted">{returnsCopy.requestedNote}</p>
        </div>
      </div>
    )
  }

  const win = returnWindow(listingType, deliveredAt, now)
  if (!win.open || claim?.kind === 'customise') return null

  return (
    <Link
      href={`/account/returns/${lineId}`}
      className="flex items-center justify-between gap-3 rounded-lg border border-line px-4 py-2.5 text-sm text-ink transition-colors hover:border-ink"
    >
      <span className="flex items-center gap-2 font-semibold">
        <AlertCircle className="size-4 text-ink-muted" aria-hidden />
        {returnsCopy.action}
      </span>
      <span className="text-xs text-ink-muted">{timeLeft(win.hoursLeft)}</span>
    </Link>
  )
}
