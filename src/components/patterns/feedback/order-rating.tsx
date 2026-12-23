'use client'

import { useCallback, useEffect, useState } from 'react'
import { RatingDialog } from './rating-dialog'
import { emptyRating } from './rating-fields'
import { feedbackCopy } from '@/content/feedback'
import { useFeedbackStore } from '@/lib/store/feedback'

/** Long enough to see that the order went through before being asked. */
const DELAY_MS = 900

/**
 * The thank-you pop-up on the order confirmation, asking how the shopping
 * went. Once per order: sending it or closing it means it does not come back
 * on a refresh. `dryRun` (the page's preview) saves nothing.
 */
export function OrderRating({
  reference,
  dryRun = false,
}: {
  reference: string
  dryRun?: boolean
}) {
  const rate = useFeedbackStore((s) => s.rateOrder)
  const dismiss = useFeedbackStore((s) => s.dismissOrder)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const { orders, dismissed } = useFeedbackStore.getState()
    if (!dryRun && (orders[reference] !== undefined || dismissed.includes(reference))) return
    const timer = window.setTimeout(() => setOpen(true), DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [reference, dryRun])

  const close = useCallback(() => {
    setOpen(false)
    if (!dryRun) dismiss(reference)
  }, [dismiss, dryRun, reference])

  return (
    <RatingDialog
      open={open}
      onClose={close}
      text={feedbackCopy.order}
      lede={feedbackCopy.order.lede}
      initial={emptyRating}
      skipLabel={feedbackCopy.order.skip}
      onSubmit={(rating) => {
        if (!dryRun) rate(reference, rating)
      }}
    />
  )
}
