import Image from 'next/image'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * A story band on home: "Sensibility in action", "The Vaapsi story" (mobile
 * layouts, Dec 21). A photograph and a Natural panel: an optional eyebrow, the
 * heading, a terracotta rule, then the sub and the link line in terracotta
 * with a round "+" that opens the page. Stacked on phones (photograph first
 * or last, per band), side by side from desktop.
 */
export function StoryBand({
  id,
  eyebrow,
  heading,
  sub,
  image,
  wideImage,
  imageAlt,
  imageFirst,
  href,
  cta,
  fullScreen = false,
}: {
  id: string
  eyebrow?: string
  heading: string
  sub?: string
  image: string
  /**
   * The original landscape photograph. On desktop it shows whole, at its own
   * ratio, and sets the height of the band. On phones it sits in a shorter
   * frame, except with `fullScreen`, which keeps the tall `image` there.
   */
  wideImage?: { src: string; width: number; height: number }
  imageAlt: string
  imageFirst: boolean
  href: string
  cta: string
  /** Fill the screen under the site header: the opening frame of a page. */
  fullScreen?: boolean
}) {
  const headingId = `${id}-heading`
  const wideOnPhone = wideImage && !fullScreen
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        'flex scroll-mt-20 flex-col bg-natural text-brand-forest desktop:grid desktop:grid-cols-2',
        fullScreen && 'min-h-[calc(100svh-7rem)]',
        wideImage
          ? 'desktop:min-h-0'
          : fullScreen
            ? 'desktop:min-h-[min(calc(100svh-5rem),56rem)]'
            : 'desktop:min-h-[min(100svh,56rem)]',
      )}
    >
      <div
        className={cn(
          'relative',
          wideImage ? 'desktop:aspect-[var(--wide-ratio)]' : 'desktop:aspect-auto',
          fullScreen ? 'min-h-64 flex-1' : wideOnPhone ? 'aspect-video' : 'aspect-[4/5]',
          imageFirst ? 'order-first' : 'order-last',
        )}
        style={
          wideImage &&
          ({ '--wide-ratio': `${wideImage.width} / ${wideImage.height}` } as React.CSSProperties)
        }
      >
        {wideImage && (
          <Image
            src={wideImage.src}
            alt={imageAlt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={cn(
              'object-cover object-[center_71%]',
              !wideOnPhone && 'hidden desktop:block',
            )}
          />
        )}
        {!wideOnPhone && (
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes={wideImage ? '100vw' : '(min-width: 1024px) 50vw, 100vw'}
            className={cn('object-cover', wideImage && 'desktop:hidden')}
          />
        )}
      </div>
      <div className="flex flex-col justify-center px-gutter py-12 desktop:px-16">
        <div className="mx-auto w-full max-w-lg">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h2
            id={headingId}
            className="font-display text-[clamp(1.75rem,4.2vw,3.25rem)] font-extrabold uppercase leading-[1.02]"
          >
            {heading}
          </h2>
          <hr className="my-5 border-t border-terracotta" />
          <Link href={href} className="group flex items-center justify-between gap-6">
            <span>
              {sub && (
                <span className="block text-[clamp(1.5rem,3vw,2.25rem)] uppercase leading-tight">
                  {sub}
                </span>
              )}
              <span className="block text-lg text-rust desktop:text-xl">{cta}</span>
            </span>
            <PlusDisc />
          </Link>
        </div>
      </div>
    </section>
  )
}

/** The small terracotta caps line above a heading. */
export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        'mb-2 text-xs font-bold uppercase tracking-[0.06em] text-rust desktop:text-sm',
        className,
      )}
    >
      {children}
    </p>
  )
}

/** The round terracotta "+", as on the hero. Decorative: its link has the words. */
export function PlusDisc() {
  return (
    <span
      aria-hidden
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-terracotta text-terracotta-ink shadow-overlay transition-[background-color,transform] group-hover:bg-rust group-active:scale-[0.95]"
    >
      <Plus className="size-5" strokeWidth={1.75} />
    </span>
  )
}
