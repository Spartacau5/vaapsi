'use client'

import { useCallback, useEffect, useState } from 'react'
import { RatingDialog } from './rating-dialog'
import { emptyRating, type RatingDraft } from './rating-fields'
import { StarIcon, STARS } from './star-input'
import { feedbackCopy } from '@/content/feedback'
import { useFeedbackStore } from '@/lib/store/feedback'

const copy = feedbackCopy.purchase

/**
 * Stars on a delivered purchase card, above "Report a problem". Tapping one
 * opens the pop-up with that rating filled in; once sent, the card shows the
 * rating and it can be changed.
 */
export function PurchaseRating({ lineId, name }: { lineId: string; name: string }) {
  const stored = useFeedbackStore((s) => s.purchases[lineId])
  const rate = useFeedbackStore((s) => s.ratePurchase)
  // Ratings live on the device, so the server and first render show none.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const saved = mounted ? stored : undefined

  const [open, setOpen] = useState(false)
  const [initial, setInitial] = useState<RatingDraft>(emptyRating)
  const [hover, setHover] = useState<number | null>(null)
  const close = useCallback(() => setOpen(false), [])

  function start(overall: number) {
    setInitial({ ...(saved ?? emptyRating), overall })
    setHover(null)
    setOpen(true)
  }

  return (
    <div className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-line px-4 py-1.5 text-sm">
      <span className="font-semibold text-ink">
        {saved === undefined ? copy.prompt : copy.rated}
        {saved !== undefined && (
          <button
            type="button"
            onClick={() => start(saved.overall)}
            aria-label={copy.editLabel(name)}
            className="ml-2 text-xs font-normal text-ink-muted underline underline-offset-2 hover:text-ink"
          >
            {copy.edit}
          </button>
        )}
      </span>
      <span className="-mr-1 flex" onPointerLeave={() => setHover(null)}>
        {STARS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => start(n)}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setHover(n)}
            aria-label={copy.starLabel(name, n)}
            className="p-1"
          >
            <StarIcon filled={n <= (hover ?? saved?.overall ?? 0)} className="size-5" />
          </button>
        ))}
      </span>

      <RatingDialog
        open={open}
        onClose={close}
        text={copy}
        lede={name}
        initial={initial}
        onSubmit={(rating) => rate(lineId, rating)}
      />
    </div>
  )
}
