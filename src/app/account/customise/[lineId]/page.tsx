import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { MakeItYoursRequest } from '@/components/patterns/account/make-it-yours-request'
import { makeItYourOwn } from '@/content/customise'
import { getOrderLine } from '@/lib/data'
import { CARD_QUALITY } from '@/lib/image'

export const metadata: Metadata = {
  title: makeItYourOwn.request.eyebrow,
  robots: { index: false, follow: false },
}

/**
 * Make it your own: show us the work on one delivered purchase.
 *
 * Reached only from Your purchases, and only for a piece that qualifies:
 * delivered, bought new (pre-loved pieces earn no points for it), and not
 * being sold on. Anything else is a 404 rather than a form that cannot work.
 */
export default async function CustomisePage({ params }: { params: { lineId: string } }) {
  const found = await getOrderLine(params.lineId)
  if (found === null) notFound()
  const { order, line } = found
  if (
    order.status !== 'delivered' ||
    line.product.listingType !== 'new' ||
    line.resaleRequestId !== null
  ) {
    notFound()
  }

  const copy = makeItYourOwn.request
  const detail =
    line.selection !== null
      ? `${line.selection.colorName} · ${line.selection.sizeLabel}`
      : `${line.product.color.name} · ${line.size.label}`

  return (
    <div className="mx-auto max-w-container px-gutter pb-section pt-8">
      <Link
        href="/account/purchases"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {copy.back}
      </Link>

      <div className="mt-6 grid gap-10 desktop:grid-cols-[minmax(0,1fr)_22rem] desktop:items-start">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
            {copy.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
            {copy.title(line.product.title)}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">{copy.lede}</p>

          <div className="mt-10">
            <MakeItYoursRequest lineId={line.id} pieceName={line.product.title} />
          </div>
        </div>

        {/* The piece itself, so nobody wonders which one they are asking about. */}
        <aside className="order-first overflow-hidden rounded-xl border border-line bg-surface-raised desktop:sticky desktop:top-24 desktop:order-none">
          <div className="relative aspect-[4/3] bg-surface">
            <Image
              src={line.product.primaryImage.url}
              alt={line.product.primaryImage.alt}
              fill
              sizes="(min-width: 1024px) 22rem, 100vw"
              quality={CARD_QUALITY}
              className="object-cover"
            />
          </div>
          <div className="p-4">
            <p className="font-semibold text-ink">{line.product.title}</p>
            <p className="text-sm text-ink-muted">{detail}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
