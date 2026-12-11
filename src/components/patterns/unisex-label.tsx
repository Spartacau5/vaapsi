import { productCard } from '@/content/product'
import { cn } from '@/lib/utils'

/**
 * "Unisex", on the photograph. A unisex piece is listed under both women and
 * men, so the label says why it turns up in either.
 */
export function UnisexLabel({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'pointer-events-none absolute z-10 rounded-full bg-brand px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-brand-ink shadow-overlay',
        className,
      )}
    >
      {productCard.unisex}
    </span>
  )
}
