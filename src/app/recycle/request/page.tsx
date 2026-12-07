import type { Metadata } from 'next'
import { RecycleRequest } from '@/components/patterns/brand/recycle-request'
import { recycleRequestCopy } from '@/content/brand'

export const metadata: Metadata = {
  title: recycleRequestCopy.metaTitle,
  robots: { index: false, follow: false },
}

/**
 * Book a recycling pickup. `?from=checkout` (the nudge on the order
 * confirmation) pre-selects collecting the bag with that order's delivery.
 */
export default function RecycleRequestPage({ searchParams }: { searchParams: { from?: string } }) {
  return <RecycleRequest fromCheckout={searchParams.from === 'checkout'} />
}
