'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { ideas, makeItYourOwn } from '@/content/customise'
import { useMakeItYoursStore } from '@/lib/store/make-it-yours'
import { usePieceClaimsStore } from '@/lib/store/piece-claims'

/**
 * "Make it your own" on a delivered purchase: the way in, or, once the piece
 * has earned its points (here or for a repair), a quiet note saying so. One
 * claim per piece (Kanu, Dec 9).
 *
 * Server-rendered as the link; swaps after mount, so a shopper with no claims
 * never sees a flash.
 */
export function PurchaseMakeItYours({ lineId }: { lineId: string }) {
  const claims = usePieceClaimsStore((s) => s.claims)
  const submissions = useMakeItYoursStore((s) => s.submissions)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const claim = mounted ? claims[lineId] : undefined
  const copy = makeItYourOwn.purchases

  if (claim !== undefined) {
    const submission = submissions[lineId]
    const idea = ideas.find((i) => i.id === submission?.idea)?.label ?? ''
    return (
      <div className="rounded-lg bg-brand p-3 text-brand-ink">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Check className="size-4 shrink-0" strokeWidth={2} aria-hidden />
          {claim.kind === 'customise' ? copy.earned : copy.claimedByRepair}
        </p>
        {claim.kind === 'customise' && idea !== '' && (
          <p className="mt-1 text-xs text-brand-ink-muted">{copy.earnedNote(idea)}</p>
        )}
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
