import { HEADING_TOP } from './banner-heading'
import { FadeImage } from '@/components/primitives/fade-image'
import { Reveal } from '@/components/patterns/reveal'
import { PHOTO_QUALITY } from '@/lib/image'
import { cn } from '@/lib/utils'

/**
 * The campaign frame shared by the pillar sections and the story bands.
 *
 * Desktop: the photograph fills the section edge to edge, tall, with the model
 * right of centre and the copy on the photo's own wall to the left, the way the
 * brand team's Canva frames are built. The images are composed for this
 * (2400 × 1100, wall carried under the copy), so nothing is washed out to make
 * room for text.
 *
 * Phone and tablet: the photograph sits on top, cropped around `focus` so the
 * model stays right of centre, with the heading set on the photo's clear left
 * side (user, Dec 10). The rest of the copy follows below.
 */
export function FullBleedFrame({
  id,
  labelledBy,
  image,
  imageAlt,
  focus,
  headingTop = HEADING_TOP,
  tone = 'brand',
  heading,
  children,
}: {
  id: string
  labelledBy: string
  image: string
  imageAlt: string
  /** CSS object-position x for narrow screens, e.g. "60%". */
  focus: string
  /** Phone and tablet: the heading's distance from the photo's top, in vw. */
  headingTop?: number
  /** brand: Natural copy on green. natural: Forest copy on cream. */
  tone?: 'brand' | 'natural'
  /** On the photo on a phone; above the copy on a wide screen. */
  heading: React.ReactNode
  children: React.ReactNode
}) {
  const brand = tone === 'brand'
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'relative isolate scroll-mt-16 overflow-hidden',
        brand ? 'bg-brand text-brand-ink' : 'bg-natural text-brand-forest',
      )}
    >
      <div className="relative aspect-[16/10] w-full tablet:aspect-[16/9] desktop:absolute desktop:inset-0 desktop:aspect-auto">
        <FadeImage
          src={image}
          alt={imageAlt}
          fill
          sizes="100vw"
          quality={PHOTO_QUALITY}
          style={{ '--focus': focus } as React.CSSProperties}
          className="object-cover [object-position:var(--focus)_center] desktop:[object-position:72%_center]"
        />
        {/* Phone: the photo settles into the ground the copy sits on. Desktop:
            only a whisper of shade behind the copy, never over the model. */}
        <div
          aria-hidden
          className={cn(
            'absolute inset-0 bg-gradient-to-t via-transparent via-25% to-transparent desktop:bg-gradient-to-r desktop:via-transparent desktop:via-40%',
            brand ? 'from-brand desktop:from-brand/45' : 'from-natural desktop:from-natural/40',
          )}
        />
      </div>

      {/* Not positioned below desktop, so the heading's box is placed against
          the section, whose top is the photograph. */}
      <div className="mx-auto max-w-container px-gutter pb-12 pt-6 desktop:relative desktop:flex desktop:min-h-[clamp(36rem,46vw,56rem)] desktop:items-center desktop:py-24">
        <div className="max-w-[22rem] desktop:ml-[2%]">
          <div
            style={{ '--heading-top': `${headingTop}vw` } as React.CSSProperties}
            className="absolute inset-x-0 top-0 px-gutter pt-[var(--heading-top)] desktop:static desktop:p-0"
          >
            {heading}
          </div>
          <Reveal>{children}</Reveal>
        </div>
      </div>
    </section>
  )
}
