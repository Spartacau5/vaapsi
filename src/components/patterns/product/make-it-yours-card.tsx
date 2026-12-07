import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react'
import { LookCycle } from './look-cycle'
import { ideas, LOOK_IDEAS, makeItYourOwn } from '@/content/customise'
import type { StyledLook } from '@/lib/data/styled-looks'
import { CARD_QUALITY } from '@/lib/image'
import type { ProductImage } from '@/lib/types'

/**
 * "Make it your own" on the product page: a teaser, nothing more.
 *
 * The shopper is buying the piece as it is, so this stays small and quiet at
 * the foot of the buy column: a picture of *this* piece made over, a tag that
 * says when (after delivery), a title, one line and one way in. The whole card
 * is a single link to /make-it-your-own, which carries the steps, the points
 * and the terms (user, Dec 6: the long version was information overload).
 *
 * The picture is the hook: the piece with embroidery, a patch, sashiko,
 * cycling. Those come from `styledLooksFor(slug)`; until a product has them,
 * its own photograph stands in with the three techniques as swatches.
 */
export function MakeItYoursTeaser({
  slug,
  name,
  photo,
  looks,
}: {
  slug: string
  name: string
  photo: ProductImage
  looks: readonly StyledLook[]
}) {
  const copy = makeItYourOwn.teaser
  const sizes = '(min-width: 1024px) 12rem, 40vw'

  return (
    <Link
      href={`/make-it-your-own?piece=${encodeURIComponent(slug)}`}
      aria-label={copy.linkLabel(name)}
      className="group flex overflow-hidden rounded-2xl bg-brand text-brand-ink transition-shadow duration-base hover:shadow-overlay focus-visible:outline-offset-4"
    >
      <div className="relative aspect-[4/5] w-[40%] shrink-0 overflow-hidden bg-brand-ink/10">
        {looks.length > 0 ? (
          <LookCycle looks={looks} sizes={sizes} className="absolute inset-0" />
        ) : (
          <SwatchFallback photo={photo} sizes={sizes} />
        )}
      </div>

      <div className="flex min-w-0 flex-col justify-center gap-2 p-4 desktop:p-5">
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-ink/40 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em]">
          <Sparkles className="size-3" strokeWidth={1.75} aria-hidden />
          {copy.tag}
        </p>
        <p className="font-display text-xl font-extrabold uppercase leading-[0.95]">{copy.title}</p>
        <p className="text-xs leading-relaxed text-brand-ink-muted">{copy.line}</p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold">
          {copy.cta}
          <ArrowRight
            className="size-3.5 transition-transform duration-fast group-hover:translate-x-0.5"
            aria-hidden
          />
        </p>
      </div>
    </Link>
  )
}

/**
 * Until a product has made-over pictures: its own photograph, with the three
 * techniques as small round swatches over it, so the card still says "this
 * piece, plus one of these".
 */
function SwatchFallback({ photo, sizes }: { photo: ProductImage; sizes: string }) {
  const swatches = LOOK_IDEAS.map((id) => ideas.find((idea) => idea.id === id)).filter(
    (idea) => idea?.image !== undefined,
  )
  return (
    <>
      <Image
        src={photo.url}
        alt=""
        fill
        sizes={sizes}
        quality={CARD_QUALITY}
        className="object-cover"
      />
      <span className="absolute bottom-2 left-2 flex -space-x-2">
        {swatches.map((idea) => (
          <span
            key={idea!.id}
            className="relative size-8 overflow-hidden rounded-full ring-2 ring-brand"
          >
            <Image src={idea!.image!} alt="" fill sizes="2rem" className="object-cover" />
          </span>
        ))}
      </span>
    </>
  )
}

/** The terms, as a list or folded. Used on /make-it-your-own and the request. */
export function MakeItYoursTerms({
  className,
  tone = 'brand',
  folded = true,
}: {
  className?: string
  tone?: 'brand' | 'natural'
  folded?: boolean
}) {
  const muted = tone === 'brand' ? 'text-brand-ink-muted' : 'text-ink-muted'
  const list = (
    <ul className={`list-disc space-y-1.5 pl-4 text-xs leading-relaxed ${muted}`}>
      {makeItYourOwn.terms.items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
  if (!folded) return <div className={className}>{list}</div>
  return (
    <details className={`group/terms ${className ?? ''}`}>
      <summary className="flex cursor-pointer list-none items-center gap-1 text-xs font-semibold underline underline-offset-2 [&::-webkit-details-marker]:hidden">
        {makeItYourOwn.terms.summary}
        <ChevronDown
          className="size-3.5 transition-transform duration-base group-open/terms:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="mt-3">{list}</div>
    </details>
  )
}
