'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * `Reveal` fades a block up as it scrolls into view. CSS does the motion
 * (`[data-reveal]` in globals.css, timings from tokens.css); this only decides
 * when.
 *
 * ## Never hide what is already on screen
 *
 * The server sends every block visible. After mount, a block that is already
 * in view is left exactly as it is; only blocks *below* the fold are set to
 * "waiting" (transparent, nudged down) and revealed as they scroll in. The
 * Framer Motion version it replaces did the opposite: it re-rendered every
 * block as hidden on hydration, so content painted, vanished and faded back
 * in, and it shipped ~40 kB of script to do it.
 *
 * Reduced motion: nothing waits, nothing animates. No IntersectionObserver
 * (old browsers, tests): the same.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
}: {
  children: React.ReactNode
  /** Seconds, added to the reveal's start. */
  delay?: number
  className?: string
  as?: 'div' | 'section' | 'li'
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'waiting' | 'shown'>('idle')

  useEffect(() => {
    const el = ref.current
    if (el === null || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    // On screen already: leave it be.
    if (el.getBoundingClientRect().top < window.innerHeight) return

    setState('waiting')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting !== true) return
        setState('shown')
        io.disconnect()
      },
      // Starts a little before the block's top reaches the bottom edge.
      { rootMargin: '0px 0px -64px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const Component = as as 'div'
  return (
    <Component
      ref={ref}
      data-reveal={state}
      className={className}
      style={delay > 0 ? ({ '--reveal-delay': `${delay}s` } as React.CSSProperties) : undefined}
    >
      {children}
    </Component>
  )
}
