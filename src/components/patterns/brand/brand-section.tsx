import { BrandButton } from './brand-button'
import { FullBleedFrame } from './full-bleed-frame'
import type { Pillar } from '@/content/brand'
import { cn } from '@/lib/utils'
import { Reveal } from '@/components/patterns/reveal'

/**
 * One green campaign section: a pillar, told on the brand's own ground.
 *
 * Full-bleed and tall (see `FullBleedFrame`): the model right of centre, the
 * copy on the photograph's own wall. On a phone the photo stacks above the
 * text.
 *
 * `id` is the pillar's anchor, which the ring links to. `scroll-mt` keeps the
 * heading clear of the header that slides in on scroll.
 *
 * `children` go under the copy: the in-section tiles (Men / Women, Buy / Sell).
 */
export function BrandSection({
  pillar,
  children,
  showActions = true,
}: {
  pillar: Pillar
  children?: React.ReactNode
  showActions?: boolean
}) {
  const { section } = pillar
  const headingId = `${pillar.id}-heading`

  return (
    <FullBleedFrame
      id={pillar.id}
      labelledBy={headingId}
      image={section.wide}
      imageAlt={section.imageAlt}
      focus={section.focus}
    >
      <Reveal className="max-w-[22rem] desktop:ml-[2%]">
        <h2
          id={headingId}
          className="font-display text-[clamp(1.9rem,3.4vw,3.25rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.01em]"
        >
          {section.heading.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>

        <div className="mt-6 space-y-4 text-[0.95rem] leading-relaxed text-brand-ink-muted">
          {section.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {children !== undefined && <div className="mt-8">{children}</div>}

        {showActions && section.actions.length > 0 && (
          // Side by side, always. On a phone they share the row by label length,
          // with padding and tracking eased so "Read the label" fits on one line.
          <div className="mt-8 flex gap-3">
            {section.actions.map((action, i) => (
              <BrandButton
                key={action.href}
                href={action.href}
                variant={i === 0 ? 'solid' : 'outline'}
                className="min-w-0 flex-auto whitespace-nowrap px-4 text-[0.8rem] tracking-[0.08em] tablet:flex-none tablet:px-8 tablet:text-[0.95rem] tablet:tracking-[0.14em]"
              >
                {action.label}
              </BrandButton>
            ))}
          </div>
        )}
      </Reveal>
    </FullBleedFrame>
  )
}
