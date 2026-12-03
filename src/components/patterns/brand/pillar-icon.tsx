import { Heart, QrCode, Recycle, ShoppingBag } from 'lucide-react'
import type { Pillar } from '@/content/brand'

/**
 * The five ring icons, as drawn on the brand team's Canva hero.
 *
 * Four are lucide glyphs. The needle is drawn here because lucide has none, and
 * a spool or scissors would say "sewing kit" rather than "repair".
 *
 * NOTE (open with the brand team): the heart and the bag also mean "save" and
 * "add to bag" on every product card. Kept as designed for now; swapping them
 * (e.g. two arrows for pre-loved, an hourglass for think-first) is a one-line
 * change in `ICONS`.
 */
export function PillarIcon({ icon, className }: { icon: Pillar['icon']; className?: string }) {
  const props = { className, strokeWidth: 1.6, 'aria-hidden': true } as const
  switch (icon) {
    case 'qr':
      return <QrCode {...props} />
    case 'bag':
      return <ShoppingBag {...props} />
    case 'heart':
      return <Heart {...props} />
    case 'recycle':
      return <Recycle {...props} />
    case 'needle':
      return <Needle className={className} />
  }
}

function Needle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {/* The needle, point down-left, with its eye at the top right. */}
      <path d="M4 20 L17.5 6.5" />
      <path d="M16 4.6 a2.2 2.2 0 1 1 3.4 3.4 L17.5 6.5" />
      {/* Thread out of the eye, looping back across. */}
      <path d="M18.7 5.3 C 22 9, 14 12, 10 9.5 C 7 7.6, 5 9, 6.5 12" />
    </svg>
  )
}
