import { cn } from '@/lib/utils'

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
  className,
}: {
  as?: 'h1' | 'h2'
  id?: string
  lines: readonly string[]
  className?: string
}) {
  return (
    <Tag
      id={id}
      className={cn('font-display font-extrabold uppercase tracking-[-0.01em]', className)}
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
