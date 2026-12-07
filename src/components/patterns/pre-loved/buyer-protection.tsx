import { ShieldCheck } from 'lucide-react'
import { RESALE_SHIPPING_INR, RESALE_SHIPPING_SELLER_SHARE } from '@/content/account'
import { preLoved } from '@/content/pre-loved'
import { formatInr } from '@/lib/format/currency'

/**
 * Buyer protection, on a pre-loved product page (Kanu, Dec 3): what the
 * seller has confirmed (the same three things they tick before listing), the
 * shipping split, and that the buyer pays the price plus GST.
 */
export function BuyerProtection() {
  const copy = preLoved.protection
  const half = Math.round(RESALE_SHIPPING_INR * (1 - RESALE_SHIPPING_SELLER_SHARE))
  return (
    <section
      aria-labelledby="buyer-protection-heading"
      className="rounded-xl border border-line bg-surface p-4"
    >
      <h2
        id="buyer-protection-heading"
        className="flex items-center gap-2 text-sm font-semibold text-ink"
      >
        <ShieldCheck className="size-4 text-positive" strokeWidth={1.75} aria-hidden />
        {copy.heading}
      </h2>
      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-muted">
        {copy.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
        <li>{copy.shipping(formatInr(half))}</li>
        <li>{copy.gst}</li>
      </ul>
    </section>
  )
}
