import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ReturnRequest } from '@/components/patterns/account/return-request'
import { returnsCopy as copy } from '@/content/returns'
import { getOrderLine } from '@/lib/data'
import { CARD_QUALITY } from '@/lib/image'

export const metadata: Metadata = {
  title: copy.eyebrow,
  robots: { index: false, follow: false },
}

/**
 * Report a problem with one delivered purchase. Reached from Your purchases
 * while the piece's return window is open (lib/returns). A piece not yet
 * delivered, or already being sold on, is a 404 rather than a form that
 * cannot work. The window itself is checked on the card, which knows the
 * customer's clock.
 */
export default async function ReturnPage({ params }: { params: { lineId: string } }) {
  const found = await getOrderLine(params.lineId)
  if (found === null) notFound()
  const { order, line } = found
  if (order.status !== 'delivered' || line.resaleRequestId !== null) notFound()

  const kind = line.product.listingType === 'new' ? 'new' : 'pre_loved'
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
          <p className="mt-4 text-base leading-relaxed text-ink-muted">{copy.lede[kind]}</p>

          <div className="mt-10">
            <ReturnRequest lineId={line.id} kind={kind} />
          </div>
        </div>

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
            <p className="mt-1 text-xs text-ink-subtle">{order.reference}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
