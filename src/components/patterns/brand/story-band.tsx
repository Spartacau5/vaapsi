import { ArrowButton } from './brand-button'
import { FullBleedFrame } from './full-bleed-frame'
import { Reveal } from '@/components/patterns/reveal'
import { cn } from '@/lib/utils'

/**
 * A story band: "Sensibility in action", "The Vaapsi story". Same full-bleed
 * frame as the pillar sections, on whichever ground the photograph has (green
 * or cream). The arrow opens a page; these never expand in place.
 */
export function StoryBand({
  id,
  heading,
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
    >
      <Reveal className="max-w-[22rem] desktop:ml-[2%]">
        <h2
          id={headingId}
          className="font-display text-[clamp(1.9rem,3.4vw,3.25rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.01em]"
        >
          {heading.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>
        <p
          className={cn(
            'mt-4 text-base',
            tone === 'brand' ? 'text-brand-ink-muted' : 'text-brand-forest',
          )}
        >
          {sub}
        </p>
        <div className="mt-8">
          <ArrowButton href={href} label={cta} tone={tone} />
        </div>
      </Reveal>
    </FullBleedFrame>
  )
}
