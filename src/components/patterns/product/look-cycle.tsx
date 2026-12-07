'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import type { StyledLook } from '@/lib/data/styled-looks'
import { cn } from '@/lib/utils'

/**
 * A piece made over, cycling through its techniques: embroidery, then a
 * patch, then sashiko. Crossfades in place, because the pictures share the
 * original photograph's framing, so only the work appears to change.
 *
 * Still under reduced motion (first picture only). Labels name each technique
 * so the change reads as "this, or this", not as a slideshow.
 */
const HOLD_MS = 2600

export function LookCycle({
  looks,
  sizes,
  className,
}: {
  looks: readonly StyledLook[]
  sizes: string
  className?: string
}) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (looks.length < 2) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % looks.length), HOLD_MS)
    return () => window.clearInterval(timer)
  }, [looks.length])

  return (
    <div className={cn('relative', className)}>
      {looks.map((look, i) => (
        <div
          key={look.url}
          aria-hidden={i !== index}
          className={cn(
            'absolute inset-0 transition-opacity duration-slower ease-out',
            i === index ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Image
            src={look.url}
            alt=""
            fill
            sizes={sizes}
            className="object-cover"
            // Only the first is needed for first paint.
            priority={false}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
          <span className="absolute bottom-2 left-2 rounded-full bg-background/90 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-ink">
            {look.label}
          </span>
        </div>
      ))}
    </div>
  )
}
