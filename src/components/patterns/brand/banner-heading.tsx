import { cn } from '@/lib/utils'

/**
 * Phone and tablet: the heading's distance from its photo's top, in vw, unless
 * the photo asks for another (`section.headingTop`).
 */
export const HEADING_TOP = 8

/**
 * A campaign heading set on its photograph, in the clear ground to the left of
 * the model (user, Dec 10).
 *
 * Each entry in `lines` is a line on a wide screen; a "|" inside it is where
 * that line also breaks on a phone, so the words stay narrow and off the
 * model.
 */
export function BannerHeading({
  as: Tag = 'h2',
  id,
  lines,
  size = 6.4,
  className,
}: {
  as?: 'h1' | 'h2'
  id?: string
  lines: readonly string[]
  /** Phone and tablet type size, in vw: as large as the picture's clear side allows. */
  size?: number
  className?: string
}) {
  return (
    <Tag
      id={id}
      style={{ '--banner-size': `${size}vw` } as React.CSSProperties}
      className={cn(
        'font-display text-[clamp(min(1.5rem,7vw),var(--banner-size),5rem)] font-extrabold uppercase tracking-[-0.01em]',
        className,
      )}
    >
      {lines.map((line) => (
        <span key={line} className="block">
          {line.split('|').map((part) => (
            <span key={part} className="block desktop:inline">
              {part}{' '}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}
