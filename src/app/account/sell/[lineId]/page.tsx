import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { SellClient } from './sell-client'
import { accountCopy } from '@/content/account'
import { getOrderLine, listResaleShots } from '@/lib/data'

export const metadata: Metadata = {
  title: accountCopy.sell.eyebrow,
  robots: { index: false, follow: false },
}

/**
 * Sell a purchase back onto Pre-loved. The flow and its live listing preview
 * are in `SellFlow`; this page is the frame.
 */
export default async function SellPage({
  params,
  searchParams,
}: {
  params: { lineId: string }
  searchParams: { from?: string | string[] }
}) {
  const [found, shots] = await Promise.all([getOrderLine(params.lineId), listResaleShots()])
  if (found === null) notFound()

  // Already being sold. Offering the flow again would let someone list the
  // same garment twice.
  if (found.line.resaleRequestId !== null) notFound()

  return (
    <div className="mx-auto max-w-container px-gutter pb-section pt-8">
      <Link
        // Back to the view they came from, as the browser's back button does.
        href={searchParams.from === 'ready' ? '/account/purchases?view=sell' : '/account/purchases'}
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Your purchases
      </Link>

      <div className="mb-10 mt-6 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
          {accountCopy.sell.eyebrow}
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
          {accountCopy.sell.title(found.line.product.title)}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">{accountCopy.sell.lede}</p>
      </div>

      <SellClient line={found.line} shots={shots} />
    </div>
  )
}
