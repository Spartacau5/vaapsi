'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { ideas, makeItYourOwn } from '@/content/customise'
import { useMakeItYoursStore } from '@/lib/store/make-it-yours'

/**
 * "Make it your own" on a delivered purchase: the way into the request, or,
 * once sent from this device, "Finding your maker".
 *
 * Green like the product page's card, so the two read as one feature, and set
 * apart from Sell above it, which is the card's main action.
 *
 * Server-rendered as the link; swaps to the sent state after mount, so a
 * shopper with no requests never sees a flash.
 */
export function PurchaseMakeItYours({ lineId }: { lineId: string }) {
  const requests = useMakeItYoursStore((s) => s.requests)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const request = mounted ? requests[lineId] : undefined
  const copy = makeItYourOwn.purchases

  if (request !== undefined) {
    const idea = ideas.find((i) => i.id === request.idea)?.label ?? ''
    return (
      <div className="rounded-lg bg-brand p-3 text-brand-ink">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          {copy.requested}
        </p>
        <p className="mt-1 text-xs text-brand-ink-muted">{copy.requestedNote(idea)}</p>
      </div>
    )
  }

  return (
    <Link
      href={`/account/customise/${lineId}`}
      className="group flex items-center justify-between gap-3 rounded-lg bg-brand px-4 py-3 text-brand-ink transition-opacity hover:opacity-90"
    >
      <span className="flex items-center gap-2">
        <Sparkles className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
        <span className="text-sm font-semibold">{copy.action}</span>
      </span>
      <span className="flex items-center gap-1.5 text-xs text-brand-ink-muted">
        {copy.actionNote}
        <ArrowRight
          className="size-4 text-brand-ink transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </span>
    </Link>
  )
}
