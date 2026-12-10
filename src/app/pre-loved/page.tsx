import type { Metadata } from 'next'
import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import { BannerHeading } from '@/components/patterns/brand/banner-heading'
import { BrandButton } from '@/components/patterns/brand/brand-button'
import { PillarIcon } from '@/components/patterns/brand/pillar-icon'
import { ConditionGrades } from '@/components/patterns/pre-loved/condition-grades'
import { YourListings } from '@/components/patterns/pre-loved/your-listings'
import { Reveal } from '@/components/patterns/reveal'
import { Col, Grid, Rule, Stack } from '@/components/primitives/layout'
import { Section } from '@/components/primitives/section'
import { Eyebrow, Type } from '@/components/primitives/type'
import { ShopView } from '@/components/patterns/shop/shop-view'
import { pillars } from '@/content/brand'
import { preLoved } from '@/content/pre-loved'
import { PHOTO_QUALITY } from '@/lib/image'

const pillar = pillars['pre-loved']
import type { RawSearchParams } from '@/lib/plp/search-params'

export const metadata: Metadata = {
  title: preLoved.eyebrow,
  description: preLoved.standfirst,
}

/**
 * Pre-loved: its own flow, not a shop filter. "Buy and sell among peeps."
 *
 * - **Buy** scrolls to the pre-loved stock on this page (`#buy`). The home
 *   page's Buy goes straight there too, never back to this choice.
 * - **Sell** opens /sell: only delivered pieces not already being sold, each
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
            <div className="absolute inset-x-0 top-0 px-gutter pt-[8vw] desktop:static desktop:p-0">
              <BannerHeading
                as="h1"
                lines={pillar.section.heading}
                className="text-[clamp(1.5rem,6.4vw,3rem)] leading-[0.98] desktop:mt-5 desktop:text-[clamp(2rem,4vw,3.5rem)]"
              />
            </div>
            <p className="mt-5 text-base leading-relaxed text-brand-ink-muted">
              {preLoved.standfirst}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <BrandButton href={preLoved.cta.buyHref}>{preLoved.cta.buy}</BrandButton>
              <BrandButton href={preLoved.cta.sellHref} variant="outline">
                {preLoved.cta.sell}
              </BrandButton>
            </div>
            <p className="mt-3 text-xs text-brand-ink-muted">{preLoved.cta.sellNote}</p>
          </div>
        </div>
      </section>

      <YourListings />

      <Reveal>
        <Section
          divider
          eyebrow={preLoved.why.eyebrow}
          heading={preLoved.why.title}
          headingSize="3xl"
        >
          <Stack gap={3}>
            {preLoved.why.body.map((paragraph) => (
              <Type key={paragraph} size="lg" tone="muted" measure="default">
                {paragraph}
              </Type>
            ))}
          </Stack>
        </Section>
      </Reveal>

      {/*
        Numbered, and one of only two numbered things on the site. The licence is
        the same one the home page's passport steps have: this is a real sequence
        where the order carries meaning, not a set of feature tiles wearing
        numbers for decoration.
      */}
      <Reveal>
        <Section
          tone="surface"
          eyebrow={preLoved.how.eyebrow}
          heading={preLoved.how.title}
          headingSize="3xl"
        >
          <Grid gap="loose" rowGap="default" as="ol">
            {preLoved.how.steps.map((step, index) => (
              <Col key={step.verb} mobile={2} tablet={4} desktop={3} as="li">
                <Stack gap={2}>
                  <div className="border-t border-line-strong pt-3">
                    <Type size="xs" tone="subtle" numeric tracking="caps">
                      {String(index + 1).padStart(2, '0')}
                    </Type>
                  </div>
                  {/* Just the step; what it involves is a tap away (user, Dec 10). */}
                  <details className="group/step">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-2 [&::-webkit-details-marker]:hidden">
                      <Type as="h3" family="display" size="lg" weight="heading">
                        {step.verb}
                      </Type>
                      <ChevronDown
                        className="mt-1 size-4 shrink-0 text-ink-muted transition-transform group-open/step:rotate-180"
                        aria-hidden
                      />
                    </summary>
                    <Type size="sm" tone="muted" className="mt-2">
                      {step.body}
                    </Type>
                  </details>
                </Stack>
              </Col>
            ))}
          </Grid>
        </Section>
      </Reveal>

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

      {/* How we grade (was /condition). */}
      <section
        id="condition"
        aria-labelledby="condition-heading"
        className="mx-auto max-w-container scroll-mt-20 px-gutter py-section"
      >
        <h2
          id="condition-heading"
          className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-none text-ink"
        >
          {preLoved.grading.title}
        </h2>
        <p className="mb-8 mt-3 max-w-2xl text-ink-muted">{preLoved.grading.lede}</p>
        <ConditionGrades />
      </section>

      {/* How we check (was /authentication). */}
      <section
        id="authentication"
        aria-labelledby="authentication-heading"
        className="scroll-mt-20 border-t border-line"
      >
        <div className="mx-auto max-w-container px-gutter py-section">
          <h2
            id="authentication-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-none text-ink"
          >
            {preLoved.authentication.title}
          </h2>
          <p className="mt-3 max-w-2xl text-ink-muted">{preLoved.authentication.lede}</p>
          <div className="mt-8 grid gap-8 tablet:grid-cols-2">
            {preLoved.authentication.sections.map((section) => (
              <div key={section.title} className="border-t-2 border-ink pt-5">
                <h3 className="text-lg font-semibold text-ink">{section.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{section.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/*
        Two columns, not a tick/cross table. What we decline needs the reason
        beside it — "other brands, not yet, because authentication is per-brand
        work" is a different message from a red cross, and it is the one that
        stops a seller feeling rejected.
      */}
      <Reveal>
        <Section
          divider
          eyebrow={preLoved.accepts.eyebrow}
          heading={preLoved.accepts.title}
          headingSize="3xl"
        >
          <Grid gap="loose" rowGap="default">
            <Col mobile={4} tablet={4} desktop={6}>
              <ClauseList heading="Yes" items={preLoved.accepts.yes} />
            </Col>
            <Col mobile={4} tablet={4} desktop={6}>
              <ClauseList heading="Not yet" items={preLoved.accepts.no} tone="subtle" />
            </Col>
          </Grid>
        </Section>
      </Reveal>
    </>
  )
}

function ClauseList({
  heading,
  items,
  tone = 'muted',
}: {
  heading: string
  items: readonly string[]
  tone?: 'muted' | 'subtle'
}) {
  return (
    <Stack gap={3}>
      <Eyebrow as="h3">{heading}</Eyebrow>
      <Rule />
      <Stack gap={3} as="ul">
        {items.map((item) => (
          <Type key={item} as="li" size="sm" tone={tone}>
            {item}
          </Type>
        ))}
      </Stack>
    </Stack>
  )
}
