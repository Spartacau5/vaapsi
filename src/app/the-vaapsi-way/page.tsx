import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { BrandButton } from '@/components/patterns/brand/brand-button'
import { PillarIcon } from '@/components/patterns/brand/pillar-icon'
import { pillars, RING_ORDER, vaapsiWayPage, type PillarId } from '@/content/brand'
import { PHOTO_QUALITY } from '@/lib/image'
import { cn } from '@/lib/utils'

const copy = vaapsiWayPage

export const metadata: Metadata = { title: copy.kicker, description: copy.lede }

/**
 * The Vaapsi way: the five ways, one page.
 *
 * It replaced four near-identical pillar pages (Read the label, Think first,
 * Refurbish, Recycle) during the nav consolidation; their addresses redirect
 * to the sections here (`#read-the-label` and so on, see next.config.mjs).
 * Pre-loved keeps its own page, since it is a shop, so its section here is a
 * short one that sends you there. The flows (refurbish upload, recycling
 * pickup) are still pages of their own, reached from each section's button.
 *
 * Order follows the hero ring.
 */
export default function VaapsiWayPage() {
  return (
    <>
      <section className="bg-brand text-brand-ink">
        <div className="mx-auto max-w-container px-gutter py-section-tight desktop:py-section">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-muted">
            {copy.kicker}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,5vw,4rem)] font-extrabold uppercase leading-[0.95]">
            {copy.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-ink-muted desktop:text-lg">
            {copy.lede}
          </p>

          <nav aria-label={copy.jump} className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {RING_ORDER.map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="inline-flex items-center gap-2 rounded-full border border-brand-ink/40 py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors hover:bg-brand-ink hover:text-brand"
                  >
                    <span className="flex size-7 items-center justify-center rounded-full bg-terracotta text-terracotta-ink">
                      <PillarIcon icon={pillars[id].icon} className="size-4" />
                    </span>
                    {pillars[id].page.navLabel}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {RING_ORDER.map((id, i) => (
        <WaySection key={id} id={id} flip={i % 2 === 1} />
      ))}
    </>
  )
}

function WaySection({ id, flip }: { id: PillarId; flip: boolean }) {
  const pillar = pillars[id]
  const page = pillar.page
  const isPreLoved = id === 'pre-loved'
  const actions = isPreLoved ? copy.preLovedActions : page.actions
  // Pre-loved's own page carries the story; here it is one paragraph and a door.
  const body = isPreLoved ? [] : page.body
  const steps = isPreLoved ? [] : page.steps

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-20 border-b border-line"
    >
      <div
        className={cn(
          'mx-auto grid max-w-container gap-10 px-gutter py-section-tight desktop:grid-cols-2 desktop:items-center desktop:gap-16 desktop:py-section',
        )}
      >
        <div
          className={cn(
            'relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface',
            flip && 'desktop:order-last',
          )}
        >
          <Image
            src={pillar.section.image}
            alt={pillar.section.imageAlt}
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            quality={PHOTO_QUALITY}
            className="object-cover"
          />
        </div>

        <div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-rust">
            <span className="flex size-9 items-center justify-center rounded-full bg-terracotta text-terracotta-ink">
              <PillarIcon icon={pillar.icon} className="size-5" />
            </span>
            {page.kicker}
          </p>
          <h2
            id={`${id}-heading`}
            className="mt-4 font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-extrabold uppercase leading-[0.98] text-ink"
          >
            {page.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">{page.lede}</p>

          {body.length > 0 && (
            <div className="mt-4 space-y-3 leading-relaxed text-ink">
              {body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          )}

          {steps.length > 0 && (
            <ol className="mt-6 space-y-3">
              {steps.map((step, n) => (
                <li key={step.title} className="flex gap-3">
                  <span className="font-display text-lg font-extrabold tabular-nums text-rust">
                    {String(n + 1).padStart(2, '0')}
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{step.title}</span>
                    <span className="block text-sm text-ink-muted">{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}

          {actions.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {actions.map((action, n) => (
                <BrandButton
                  key={action.href}
                  href={action.href}
                  variant="accent"
                  className={
                    n > 0
                      ? 'bg-transparent text-ink ring-2 ring-ink hover:bg-ink hover:text-accent-ink'
                      : undefined
                  }
                >
                  {action.label}
                </BrandButton>
              ))}
            </div>
          )}

          {/* Refurbish's neighbour: the made-for-you version. */}
          {id === 'refurbish' && (
            <Link
              href="/make-it-your-own"
              className="group mt-8 flex items-center justify-between gap-4 rounded-xl bg-brand p-4 text-brand-ink"
            >
              <span>
                <span className="block text-sm font-semibold">{copy.makeItYours.title}</span>
                <span className="mt-0.5 block text-xs text-brand-ink-muted">
                  {copy.makeItYours.body}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs font-semibold">
                {copy.makeItYours.action}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
