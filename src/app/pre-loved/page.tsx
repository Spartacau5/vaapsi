import type { Metadata } from 'next'
import Image from 'next/image'
import { BannerHeading, HEADING_TOP } from '@/components/patterns/brand/banner-heading'
import { BrandButton } from '@/components/patterns/brand/brand-button'
import { PillarIcon } from '@/components/patterns/brand/pillar-icon'
import { YourListings } from '@/components/patterns/pre-loved/your-listings'
import { Reveal } from '@/components/patterns/reveal'
import { ShopView } from '@/components/patterns/shop/shop-view'
import { pillars } from '@/content/brand'
import { preLoved } from '@/content/pre-loved'
import { PHOTO_QUALITY } from '@/lib/image'

const pillar = pillars['pre-loved']
import type { RawSearchParams } from '@/lib/plp/search-params'

export const metadata: Metadata = {
  title: preLoved.eyebrow,
  description: pillar.page.lede,
}

/**
 * Pre-loved: its own flow, not a shop filter. "Buy and sell among peeps."
 *
 * The top is only the headline, a short lead-in and two buttons (Abhishek,
 * Dec 21). Why we run resale, the selling steps and the grading notes came off:
 * the steps are on Your purchases (Ready to sell), where a seller needs them, and sellers grade their
 * own pieces, so a "how we grade" section promised checks we do not make.
 *
 * - **Buy** scrolls to the pre-loved stock on this page (`#buy`). The home
 *   page's Buy goes straight there too, never back to this choice.
 * - **Sell** opens /sell (Your purchases, on Ready to sell): only delivered pieces not already being sold, each
 *   with Sell, which runs the photo → quote → price flow at
 *   /account/sell/[lineId] and puts the piece live here under "Your listings".
 *
 * There is still no sign-in: the label photo is what proves the piece is ours.
 * Listings are kept on the device for now (lib/store/listings); the seller
 * holds the garment until it sells. See docs/brand-redesign.md.
 */
export default function PreLovedPage({ searchParams }: { searchParams: RawSearchParams }) {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand text-brand-ink">
        <div className="relative aspect-[16/10] w-full tablet:aspect-[16/9] desktop:absolute desktop:inset-y-0 desktop:left-1/2 desktop:right-0 desktop:aspect-auto desktop:w-auto">
          <Image
            src={pillar.section.image}
            alt={pillar.section.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            quality={PHOTO_QUALITY}
            style={{ '--focus': pillar.section.focus } as React.CSSProperties}
            className="object-cover [object-position:var(--focus)_center] desktop:[object-position:center]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-brand via-transparent desktop:bg-gradient-to-r desktop:from-brand desktop:via-brand/20"
          />
        </div>
        {/* Not positioned on a phone, so the title lands on the photograph. */}
        <div className="mx-auto max-w-container px-gutter pb-14 pt-6 desktop:relative desktop:flex desktop:min-h-[30rem] desktop:items-center desktop:py-20">
          <div className="max-w-lg">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em]">
              <span className="flex size-9 items-center justify-center rounded-full bg-terracotta text-terracotta-ink">
                <PillarIcon icon={pillar.icon} className="size-5" />
              </span>
              {preLoved.eyebrow}
            </p>
            <div
              style={
                {
                  '--heading-top': `${pillar.section.headingTop ?? HEADING_TOP}vw`,
                } as React.CSSProperties
              }
              className="absolute inset-x-0 top-0 px-gutter pt-[var(--heading-top)] desktop:static desktop:p-0"
            >
              <BannerHeading
                as="h1"
                lines={pillar.section.heading}
                size={pillar.section.headingSize}
                className="leading-[0.98] desktop:mt-5 desktop:text-[clamp(2rem,4vw,3.5rem)]"
              />
            </div>
            <p className="mt-5 text-lg font-semibold leading-snug">{pillar.page.lede}</p>
            {pillar.page.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-relaxed text-brand-ink-muted">
                {paragraph}
              </p>
            ))}
            {/* Two clear buttons and nothing else (Abhishek, Dec 21): Sell first, as in the copy. */}
            <div className="mt-8 flex flex-wrap gap-3">
              <BrandButton href={preLoved.cta.sellHref}>{preLoved.cta.sell}</BrandButton>
              <BrandButton href={preLoved.cta.buyHref} variant="outline">
                {preLoved.cta.buy}
              </BrandButton>
            </div>
          </div>
        </div>
      </section>

      <YourListings />

      {/*
        The stock, with its own filters.

        **This is where condition lives.** It is the first question about a
        second-hand garment and has no meaning on unworn stock, so the grade
        filter belongs here and nowhere else — the New listing's panel does not
        offer it, and the facets behind both are scoped by listing type so
        neither can.

        Rendered through the same `ShopView` as /shop rather than a bespoke grid:
        the two listings differ in which half of the catalogue they show and
        which filters that half deserves, and nothing else. A second grid
        implementation would drift.
      */}
      <Reveal>
        <div id="buy" className="scroll-mt-20 border-t border-line">
          <ShopView
            searchParams={searchParams}
            listingType="pre_loved"
            eyebrow={preLoved.grid.eyebrow}
            title={preLoved.grid.title}
          />
        </div>
      </Reveal>
    </>
  )
}
