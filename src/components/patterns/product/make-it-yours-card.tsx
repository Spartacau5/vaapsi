import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { ideas, makeItYourOwn, SWATCH_IDEAS } from '@/content/customise'
import { CARD_QUALITY } from '@/lib/image'
import type { ProductImage } from '@/lib/types'

/**
 * "Make it your own" on the product page: a teaser, nothing more.
 *
 * The shopper is buying the piece as it is, so this stays small and quiet at
 * the foot of the buy column: this piece's photograph with three technique
 * swatches over it, a tag that says when (after delivery), a title, one line
 * and one way in. The whole card is a single link to /make-it-your-own.
 *
 * AI made-over pictures were dropped (Kanu, Dec 9): the page shows what real
 * owners made instead.
 */
export function MakeItYoursTeaser({
  slug,
  name,
  photo,
}: {
  slug: string
  name: string
  photo: ProductImage
}) {
  const copy = makeItYourOwn.teaser
  const sizes = '(min-width: 1024px) 12rem, 40vw'
  const swatches = SWATCH_IDEAS.map((id) => ideas.find((idea) => idea.id === id)).filter(
    (idea): idea is (typeof ideas)[number] & { image: string } => idea?.image !== undefined,
  )

  return (
    <Link
      href={`/make-it-your-own?piece=${encodeURIComponent(slug)}`}
      aria-label={copy.linkLabel(name)}
      className="group flex overflow-hidden rounded-2xl bg-brand text-brand-ink transition-shadow duration-base hover:shadow-overlay focus-visible:outline-offset-4"
    >
      <div className="relative aspect-[4/5] w-[40%] shrink-0 overflow-hidden bg-brand-ink/10">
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
              key={idea.id}
              className="relative size-8 overflow-hidden rounded-full ring-2 ring-brand"
            >
              <Image src={idea.image} alt="" fill sizes="2rem" className="object-cover" />
            </span>
          ))}
        </span>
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
