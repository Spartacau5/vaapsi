import type { Metadata } from 'next'
import { ChevronDown } from 'lucide-react'
import { SellablePieces, type SellablePiece } from '@/components/patterns/pre-loved/sellable-pieces'
import { preLoved } from '@/content/pre-loved'
import { listOrders } from '@/lib/data'

const copy = preLoved.sellPicker

export const metadata: Metadata = {
  title: copy.title,
  robots: { index: false, follow: false },
}

/**
 * Sell: the pieces you can put on Pre-loved, and nothing else.
 *
 * Opened by "Sell" on the home page's pre-loved tiles and the pre-loved page.
 * It used to redirect to Your purchases, which showed every order with its
 * status ("On its way", "Delivered", "Pre-loved") and left the seller to work
 * out which could be sold (Kanu, Dec 3). Here only delivered pieces not
 * already being sold are listed, and one line says that is the rule.
 */
export default async function SellPage() {
  const orders = await listOrders()
  const pieces: SellablePiece[] = orders
    .filter((order) => order.status === 'delivered')
    .flatMap((order) =>
      order.lines
        .filter((line) => line.resaleRequestId === null)
        .map((line) => ({
          lineId: line.id,
          title: line.product.title,
          detail:
            line.selection !== null
              ? `${line.selection.colorName} · ${line.selection.sizeLabel}`
              : `${line.product.color.name} · ${line.size.label}`,
          image: line.product.primaryImage.url,
          imageAlt: line.product.primaryImage.alt,
        })),
    )

  return (
    <div className="mx-auto max-w-2xl px-gutter pb-section pt-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">{copy.eyebrow}</p>
      <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
        {copy.title}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-ink-muted">{copy.rule}</p>

      <div className="mt-8">
        <SellablePieces pieces={pieces} />
      </div>

      {/* How selling works, here where a seller needs it (moved from the
          pre-loved page, Abhishek, Dec 21). One line each, the detail a tap away. */}
      <details className="group/how mt-10 border-t border-line pt-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
          <h2 className="font-display text-lg font-extrabold uppercase text-ink">{copy.howLink}</h2>
          <ChevronDown
            className="size-4 shrink-0 text-ink-muted transition-transform group-open/how:rotate-180"
            aria-hidden
          />
        </summary>
        <ol className="mt-5 space-y-4">
          {preLoved.how.steps.map((step, index) => (
            <li key={step.verb} className="flex gap-4">
              <span className="font-display text-xl font-extrabold text-rust">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="font-semibold text-ink">{step.verb}</h3>
                <p className="mt-1 text-sm text-ink-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </details>
    </div>
  )
}
