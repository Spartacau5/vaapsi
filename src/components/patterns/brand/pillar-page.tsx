import Image from 'next/image'
import { BrandButton } from './brand-button'
import { PillarIcon } from './pillar-icon'
import { PHOTO_QUALITY } from '@/lib/image'
import type { BrandAction, Pillar } from '@/content/brand'

/**
 * The page behind a pillar (and the two story pages, which pass no icon).
 *
 * A green intro, the brand's ground, then the explanation on natural: body
 * copy, the numbered steps, the action. Copy is placeholder where marked, for
 * the brand team to replace in content/brand.ts.
 */
export function PillarPage({
  kicker,
  title,
  lede,
  body,
  steps = [],
  actions = [],
  image,
  imageAlt,
  icon,
  placeholder,
  children,
}: {
  kicker: string
  title: string
  lede: string
  body: readonly string[]
  steps?: readonly { title: string; body: string }[]
  actions?: readonly BrandAction[]
  image?: string
  imageAlt?: string
  icon?: Pillar['icon']
  placeholder?: boolean
  children?: React.ReactNode
}) {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand text-brand-ink">
        {image !== undefined && (
          <div className="relative aspect-[16/9] w-full desktop:absolute desktop:inset-y-0 desktop:left-1/2 desktop:right-0 desktop:aspect-auto">
            <Image
              src={image}
              alt={imageAlt ?? ''}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              quality={PHOTO_QUALITY}
              className="object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-brand via-transparent desktop:bg-gradient-to-r desktop:from-brand desktop:via-brand/20"
            />
          </div>
        )}
        <div className="relative mx-auto max-w-container px-gutter pb-14 pt-6 desktop:flex desktop:min-h-[30rem] desktop:items-center desktop:py-20">
          <div className="max-w-lg">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em]">
              {icon !== undefined && (
                <span className="flex size-9 items-center justify-center rounded-full bg-terracotta text-terracotta-ink">
                  <PillarIcon icon={icon} className="size-5" />
                </span>
              )}
              {kicker}
            </p>
            <h1 className="mt-5 font-display text-[clamp(2rem,4vw,3.5rem)] font-extrabold uppercase leading-[0.98]">
              {title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-brand-ink-muted">{lede}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-container px-gutter py-section">
        {placeholder === true && (
          <p className="mb-8 inline-block rounded-full border border-line px-3 py-1 text-xs text-ink-muted">
            Placeholder copy: brand team to confirm.
          </p>
        )}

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
            {actions.map((action) => (
              <BrandButton key={action.href} href={action.href} variant="accent">
                {action.label}
              </BrandButton>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
