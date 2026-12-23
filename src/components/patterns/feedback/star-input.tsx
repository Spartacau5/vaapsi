'use client'

import { useId, useState } from 'react'
import { Star } from 'lucide-react'
import { feedbackCopy as copy } from '@/content/feedback'
import { cn } from '@/lib/utils'

export const STARS = [1, 2, 3, 4, 5] as const

/** The drawn star, filled or not. */
export function StarIcon({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <Star
      aria-hidden
      strokeWidth={1.5}
      className={cn(
        'transition-colors duration-fast',
        filled ? 'fill-accent text-accent' : 'fill-transparent text-ink-subtle',
        className,
      )}
    />
  )
}

/**
 * One rating out of five. Real radio buttons under the stars, so arrow keys
 * and screen readers work without any code of ours.
 */
export function StarInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: number | undefined
  onChange: (value: number) => void
}) {
  const name = useId()
  const [hover, setHover] = useState<number | null>(null)
  const shown = hover ?? value ?? 0

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onPointerLeave={() => setHover(null)}
      className="flex shrink-0"
    >
      {STARS.map((n) => (
        <label
          key={n}
          onPointerEnter={(event) => event.pointerType === 'mouse' && setHover(n)}
          className="relative cursor-pointer rounded p-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink"
        >
          <input
            type="radio"
            name={name}
            value={n}
            checked={value === n}
            onChange={() => onChange(n)}
            aria-label={copy.stars(n)}
            className="sr-only"
          />
          <StarIcon filled={n <= shown} className="size-9" />
        </label>
      ))}
    </div>
  )
}
