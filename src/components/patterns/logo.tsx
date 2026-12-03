import { cn } from '@/lib/utils'
import { LOGO_PATHS } from './logo-paths'

/**
 * The Vaapsi logo, from the brand guide's master artwork.
 *
 * Inline SVG in `currentColor`, so one drawing serves every ground: Forest on
 * warm white in the header, Natural on the green campaign sections, white on a
 * photograph. The guide's colour variations (white, olive, forest) are a
 * `text-*` class on the parent, not separate files.
 *
 * ## Sizing
 *
 * Sized by height, never width. The header, the footer and the mobile drawer all
 * reason in terms of how tall the mark is, and the wordmark (3.5:1) and the mark
 * (1.75:1) have different ratios. Width follows from the viewBox.
 *
 * The guide sets a minimum of 90px wide for the wordmark and 16px for the mark;
 * the header's h-5 wordmark is 70px wide on a phone, so it steps up to h-6
 * (84px) from tablet and h-7 on desktop. The phone size is a deliberate,
 * flagged exception: the header has no room for 90px beside four icons.
 */

export type LogoProps = {
  /** `word`: the full wordmark. `mark`: the infinity "aa" alone (the favicon). */
  variant?: 'word' | 'mark'
  className?: string
  /** Render as decoration when the surrounding link already has a label. */
  decorative?: boolean
}

export function Logo({ variant = 'word', className, decorative = false }: LogoProps) {
  const a11y = decorative
    ? ({ 'aria-hidden': true } as const)
    : ({ role: 'img', 'aria-label': 'Vaapsi' } as const)

  const art = LOGO_PATHS[variant]

  return (
    <span
      {...a11y}
      data-logo={variant}
      className={cn(
        'inline-flex select-none items-center',
        variant === 'word' ? 'h-5 tablet:h-6 desktop:h-7' : 'h-5',
        className,
      )}
    >
      <svg viewBox={art.viewBox} className="block h-full w-auto" aria-hidden focusable="false">
        <path fill="currentColor" fillRule="evenodd" d={art.d} />
      </svg>
    </span>
  )
}

/**
 * The accent dot on its own, at text scale.
 *
 * Reused as the active-nav marker, the passport indicator on a product card, the
 * cart badge and the loading indicator. Under the Vaapsi preset it is Rust.
 */
export function Dot({
  size = 'default',
  className,
}: {
  size?: 'small' | 'default'
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block shrink-0 rounded-full bg-accent',
        size === 'small' ? 'size-1' : 'size-1.5',
        className,
      )}
    />
  )
}
