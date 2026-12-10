import { ArrowButton } from './brand-button'
import { BannerHeading } from './banner-heading'
import { FullBleedFrame } from './full-bleed-frame'
import { cn } from '@/lib/utils'

/**
 * A story band: "Sensibility in action", "The Vaapsi story". Same full-bleed
 * frame as the pillar sections, on whichever ground the photograph has (green
 * or cream). The arrow opens a page; these never expand in place.
 */
export function StoryBand({
  id,
  heading,
  headingSize,
  sub,
  image,
  imageAlt,
  focus,
  tone,
  href,
  cta,
}: {
  id: string
  heading: readonly string[]
  /** See BannerHeading's `size`. */
  headingSize?: number
  sub: string
  image: string
  imageAlt: string
  focus: string
  tone: 'brand' | 'natural'
  href: string
  cta: string
}) {
  const headingId = `${id}-heading`
  return (
    <FullBleedFrame
      id={id}
      labelledBy={headingId}
      image={image}
      imageAlt={imageAlt}
      focus={focus}
      tone={tone}
      heading={
        <BannerHeading
          id={headingId}
          lines={heading}
          size={headingSize}
          className="leading-[0.98] desktop:text-[clamp(1.9rem,3.4vw,3.25rem)]"
        />
      }
    >
      <p
        className={cn(
          'text-base desktop:mt-4',
          tone === 'brand' ? 'text-brand-ink-muted' : 'text-brand-forest',
        )}
      >
        {sub}
      </p>
      <div className="mt-8">
        <ArrowButton href={href} label={cta} tone={tone} />
      </div>
    </FullBleedFrame>
  )
}
