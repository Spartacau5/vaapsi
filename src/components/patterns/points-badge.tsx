import { cn } from '@/lib/utils'

/**
 * Points, as a stamp: "+100 points" in a terracotta disc with a stitched
 * inner ring, tilted a few degrees.
 *
 * For places where earning points is the reason to act (refurbish, recycle,
 * Make it your own), so the number is seen before it is read. Decorative
 * twice over is avoided: the badge carries the spoken text, and copy beside it
 * can then say the number or not.
 */
export function PointsBadge({
  points,
  prefix = '+',
  upTo = false,
  size = 'md',
  label,
  className,
}: {
  points: number
  /** Before the number: "+" for points earned. */
  prefix?: string
  /** A ceiling rather than a sure thing: "up to" over the number, no "+". */
  upTo?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** Spoken instead of "Earn … Vaapsi Points", for a balance. */
  label?: string
  className?: string
}) {
  return (
    <span
      role="img"
      aria-label={label ?? `Earn ${upTo ? 'up to ' : ''}${points} Vaapsi Points`}
      className={cn(
        'relative inline-flex shrink-0 -rotate-6 flex-col items-center justify-center rounded-full bg-terracotta text-terracotta-ink shadow-overlay',
        size === 'sm' && 'size-16',
        size === 'md' && 'size-24',
        size === 'lg' && 'size-28',
        className,
      )}
    >
      {/* The stitched ring: a stamp, and a nod to the mending it rewards. */}
      <span
        aria-hidden
        className="absolute inset-1.5 rounded-full border-2 border-dashed border-terracotta-ink/45"
      />
      {upTo && (
        <span
          aria-hidden
          className={cn(
            'mb-0.5 font-semibold uppercase tracking-[0.14em]',
            size === 'sm' ? 'text-[0.45rem]' : 'text-[0.55rem]',
          )}
        >
          up to
        </span>
      )}
      <span
        aria-hidden
        className={cn(
          'font-display font-extrabold tabular-nums leading-none',
          size === 'sm' ? 'text-lg' : size === 'md' ? 'text-2xl' : 'text-3xl',
        )}
      >
        {upTo ? '' : prefix}
        {points}
      </span>
      <span
        aria-hidden
        className={cn(
          'mt-0.5 font-semibold uppercase tracking-[0.16em]',
          size === 'sm' ? 'text-[0.5rem]' : 'text-[0.6rem]',
        )}
      >
        points
      </span>
    </span>
  )
}
