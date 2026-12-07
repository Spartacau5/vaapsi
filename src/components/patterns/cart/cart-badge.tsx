'use client'

import { useCartCount } from './use-cart'

/**
 * The count on the header bag.
 *
 * The add-to-bag feedback is **this and nothing else**: one short, weighted
 * pop on the badge (`.badge-pop` in globals.css), the same gesture as the
 * passport seal at lower amplitude. No flying image arc from the product to
 * the header.
 *
 * Keyed on the count, so the pop replays each time it changes. CSS, not
 * Framer Motion: the header is on every page, and this was the reason every
 * page shipped the animation library. Reduced motion is the global CSS rule.
 *
 * Renders nothing until the persisted cart has been read, rather than rendering
 * a zero that jumps to three.
 */
export function CartBadge() {
  const { count, hydrated } = useCartCount()
  if (!hydrated || count === 0) return null
  const label = count > 9 ? '9+' : String(count)

  return (
    <span
      key={count}
      aria-hidden
      className="badge-pop absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] tabular-nums leading-none text-accent-ink"
    >
      {label}
    </span>
  )
}
