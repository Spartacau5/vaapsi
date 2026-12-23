import Image from 'next/image'
import { BrandButton } from './brand-button'
import { BannerHeading, HEADING_TOP } from './banner-heading'
import { PillarIcon } from './pillar-icon'
import { PHOTO_QUALITY } from '@/lib/image'
import { cn } from '@/lib/utils'
import type { BrandAction, Pillar } from '@/content/brand'

/**
 * The page behind a way (Read the label, Think first, Refurbish, Recycle) and
 * Sensibility.
 *
 * Branding team (Dec 9): the picture from the home section carries over as the
 * banner at the top of its page, whole and sharp, so the jump from home to the
 * page feels like one place. The title is set on the picture's clear left side
 * (user, Dec 10); the kicker and lede sit under it on green. Then the explanation on natural: body, numbered steps, children,
 * actions.
 */
export function PillarPage({
  kicker,
  lede,
  body,
  steps = [],
  actions = [],
  section,
  tone = 'brand',
  icon,
  children,
}: {
  kicker: string
  lede: string
  body: readonly string[]
  steps?: readonly { title: string; body: string }[]
  actions?: readonly BrandAction[]
  /**
   * The home section, for the banner: same picture and crop, and on phones the
   * same title size and position (user, Dec 22).
   */
  section: Pillar['section']
  /** The picture's ground: Natural words on green, Forest on cream. */
  tone?: 'brand' | 'natural'
  icon?: Pillar['icon']
  children?: React.ReactNode
}) {
  return (
    <>
      <div className="relative aspect-[16/10] w-full bg-brand tablet:aspect-[16/9] desktop:aspect-[2400/900]">
        <Image
          src={section.image}
          alt={section.imageAlt}
          fill
          priority
          sizes="100vw"
          quality={PHOTO_QUALITY}
          style={{ '--focus': section.focus } as React.CSSProperties}
          className="object-cover [object-position:var(--focus)_center]"
        />
        <div
          style={
            { '--heading-top': `${section.headingTop ?? HEADING_TOP}vw` } as React.CSSProperties
          }
          className={cn(
            'absolute inset-0 mx-auto max-w-container px-gutter pt-[var(--heading-top)] desktop:flex desktop:items-center desktop:pt-0',
            tone === 'brand' ? 'text-brand-ink' : 'text-brand-forest',
          )}
        >
          <BannerHeading
            as="h1"
            lines={section.heading}
            size={section.headingSize}
            className="leading-[0.98] desktop:text-[clamp(2rem,4vw,3.75rem)]"
          />
        </div>
      </div>

      <section className="bg-brand text-brand-ink">
        <div className="mx-auto max-w-container px-gutter py-8 desktop:py-12">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em]">
              {icon !== undefined && (
                <span className="flex size-9 items-center justify-center rounded-full bg-terracotta text-terracotta-ink">
                  <PillarIcon icon={icon} className="size-5" />
                </span>
              )}
              {kicker}
            </p>
            <p className="mt-5 text-base leading-relaxed text-brand-ink-muted desktop:text-lg">
              {lede}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-container px-gutter py-section">
        {body.length > 0 && (
          <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-ink">
            {body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}

        {steps.length > 0 && (
          <ol className="mt-14 grid gap-8 tablet:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t-2 border-ink pt-5">
                <span className="font-display text-3xl font-extrabold text-rust">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2 className="mt-3 text-lg font-semibold text-ink">{step.title}</h2>
                <p className="mt-2 text-ink-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        )}

        {children}

        {actions.length > 0 && (
          <div className="mt-14 flex flex-wrap gap-3">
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
      </div>
    </>
  )
}
