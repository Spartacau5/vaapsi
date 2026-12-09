import Image from 'next/image'
import { BrandButton } from './brand-button'
import { PillarIcon } from './pillar-icon'
import { PHOTO_QUALITY } from '@/lib/image'
import type { BrandAction, Pillar } from '@/content/brand'

/**
 * The page behind a way (Read the label, Think first, Refurbish, Recycle) and
 * Sensibility.
 *
 * Branding team (Dec 9): the picture from the home section carries over as the
 * banner at the top of its page, whole and sharp, so the jump from home to the
 * page feels like one place. The words sit under it on green, never blurred
 * over it. Then the explanation on natural: body, numbered steps, children,
 * actions.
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
  children?: React.ReactNode
}) {
  return (
    <>
      {image !== undefined && (
        <div className="relative aspect-[16/9] w-full bg-brand desktop:aspect-[2400/900]">
          <Image
            src={image}
            alt={imageAlt ?? ''}
            fill
            priority
            sizes="100vw"
            quality={PHOTO_QUALITY}
            className="object-cover"
          />
        </div>
      )}

      <section className="bg-brand text-brand-ink">
        <div className="mx-auto max-w-container px-gutter py-12 desktop:py-16">
          <div className="max-w-2xl">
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
