'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { ProductCard } from '../product-card'
import type { ProductSummary } from '@/lib/types'
import { Reveal } from '@/components/patterns/reveal'

/**
 * A row of products on the natural side of the home page: NEW, WOMEN, MEN.
 *
 * Built on NewInRail (native scroll with snap points, arrow buttons that call
 * `scrollBy`, disabled rather than wrapping at the ends), with the brand
 * team's heading: a short uppercase word in Rust, and a "See all" link that
 * opens the shop, because it is an action.
 *
 * `id` is the anchor the "Never in a hurry" tiles scroll to.
 */

const STEP = 0.8

export function ProductRail({
  id,
  heading,
  seeAll,
  products,
}: {
  id: string
  heading: string
  seeAll: { label: string; href: string }
  products: readonly ProductSummary[]
}) {
  const railRef = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const sync = useCallback(() => {
    const rail = railRef.current
    if (rail === null) return
    setAtStart(rail.scrollLeft <= 1)
    setAtEnd(rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1)
  }, [])

  useEffect(() => {
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [sync, products])

  const step = (direction: -1 | 1) => {
    const rail = railRef.current
    if (rail === null) return
    rail.scrollBy({ left: direction * rail.clientWidth * STEP, behavior: 'smooth' })
  }

  if (products.length === 0) return null
  const headingId = `${id}-heading`

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-16 bg-background py-section-tight"
    >
      <div className="mx-auto max-w-container px-gutter">
        <Reveal className="flex items-end justify-between gap-4 pb-6">
          <h2
            id={headingId}
            className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-extrabold uppercase leading-none tracking-[0.02em] text-rust"
          >
            {heading}
          </h2>
          <div className="-mr-2 flex items-center gap-1">
            <Link
              href={seeAll.href}
              className="mr-2 text-sm font-semibold uppercase tracking-[0.12em] text-ink underline-offset-4 hover:underline"
            >
              {seeAll.label}
              <span className="sr-only">{` ${heading.toLowerCase()}`}</span>
            </Link>
            <RailButton
              label={`Previous ${heading.toLowerCase()}`}
              disabled={atStart}
              onClick={() => step(-1)}
            >
              <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden />
            </RailButton>
            <RailButton
              label={`Next ${heading.toLowerCase()}`}
              disabled={atEnd}
              onClick={() => step(1)}
            >
              <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden />
            </RailButton>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <ul
            ref={railRef}
            onScroll={sync}
            aria-label={heading}
            className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-4 overflow-x-auto px-gutter pb-2 scrollbar-none desktop:gap-6"
          >
            {products.map((product) => (
              <ProductCard
                key={product.id}
                as="li"
                product={product}
                sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 58vw"
                className="w-[58vw] shrink-0 snap-start tablet:w-[30vw] desktop:w-[22vw]"
              />
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

function RailButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex size-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  )
}
