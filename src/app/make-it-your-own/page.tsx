import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ImagePlus, Scissors, Sparkles, Type as TypeIcon } from 'lucide-react'
import { PointsBadge } from '@/components/patterns/points-badge'
import {
  ideas,
  MAKE_IT_YOURS_POINTS,
  makeItYourOwn,
  SWATCH_IDEAS,
  type IdeaId,
} from '@/content/customise'
import { getProduct } from '@/lib/data'

const copy = makeItYourOwn.page

export const metadata: Metadata = {
  title: copy.title,
  description: copy.standfirst,
}

/**
 * Make it your own: the whole story, one page.
 *
 * The product page carries only a teaser (see `MakeItYoursTeaser`); this is
 * where "how do I even do this?" is answered. Opened from a teaser it carries
 * `?piece=<slug>`, so "back to the piece" goes to the right place.
 *
 * Order: the promise, how it works, what others made, ideas, the points and
 * where to start. No terms (Kanu, Dec 9): just the rule, 100 points once per
 * piece.
 */
const ICONS: Partial<Record<IdeaId, typeof Sparkles>> = {
  initials: TypeIcon,
  repair: Scissors,
  other: Sparkles,
}

export default async function MakeItYourOwnPage({
  searchParams,
}: {
  searchParams: { piece?: string }
}) {
  const product =
    typeof searchParams.piece === 'string' ? await getProduct(searchParams.piece) : null
  // Only new stock: pre-loved pieces earn nothing for this.
  const piece = product !== null && product.listingType === 'new' ? product : null
  const techniques = SWATCH_IDEAS.map((id) => ideas.find((idea) => idea.id === id)!).filter(
    (idea) => idea.image !== undefined,
  )

  return (
    <>
      {/* ---- The promise */}
      <section className="bg-brand text-brand-ink">
        <div className="mx-auto grid max-w-container gap-10 px-gutter py-section-tight desktop:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] desktop:items-center desktop:py-section">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/40 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em]">
              <Sparkles className="size-3.5" strokeWidth={1.75} aria-hidden />
              {copy.eyebrow}
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.01em]">
              {copy.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-ink-muted desktop:text-lg">
              {copy.standfirst}
            </p>
          </div>

          {/* The techniques themselves. */}
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-ink/10">
            <div className="grid h-full grid-cols-2 grid-rows-2 gap-1">
              {techniques.map((idea, i) => (
                <div key={idea.id} className={i === 0 ? 'relative row-span-2' : 'relative'}>
                  <Image
                    src={idea.image!}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 13rem, 50vw"
                    className="object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-background/90 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-ink">
                    {idea.label}
                  </span>
                </div>
              ))}
            </div>
            <PointsBadge
              points={MAKE_IT_YOURS_POINTS}
              className="absolute -right-2 -top-2 desktop:right-4 desktop:top-4"
            />
          </div>
        </div>
      </section>

      {/* ---- How it works */}
      <section
        aria-labelledby="steps-heading"
        className="mx-auto max-w-container px-gutter py-section-tight"
      >
        <h2
          id="steps-heading"
          className="font-display text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold uppercase leading-none text-ink"
        >
          {copy.stepsHeading}
        </h2>
        <ol className="mt-8 grid gap-8 tablet:grid-cols-2 desktop:grid-cols-4">
          {copy.steps.map((step, i) => (
            <li key={step.title}>
              <span
                aria-hidden
                className="flex size-9 items-center justify-center rounded-full bg-terracotta text-sm font-bold text-terracotta-ink"
              >
                {i + 1}
              </span>
              <h3 className="mt-4 font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- What others made. Fed by submissions once there is a backend. */}
      <section
        aria-labelledby="gallery-heading"
        className="mx-auto max-w-container px-gutter pb-section-tight"
      >
        <h2
          id="gallery-heading"
          className="font-display text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold uppercase leading-none text-ink"
        >
          {copy.galleryHeading}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">{copy.galleryLede}</p>
        <ul className="mt-8 grid grid-cols-2 gap-4 tablet:grid-cols-4">
          {[0, 1, 2, 3].map((n) => (
            <li
              key={n}
              className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-surface p-4 text-center"
            >
              <ImagePlus className="size-6 text-ink-subtle" strokeWidth={1.25} aria-hidden />
              {n === 0 ? (
                <>
                  <span className="text-sm font-semibold text-ink">{copy.galleryEmpty}</span>
                  <span className="text-xs leading-snug text-ink-muted">
                    {copy.galleryEmptyNote}
                  </span>
                </>
              ) : (
                <span className="sr-only">{copy.galleryEmpty}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* ---- What you can do */}
      <section
        aria-labelledby="styles-heading"
        className="mx-auto max-w-container px-gutter pb-section-tight"
      >
        <h2
          id="styles-heading"
          className="font-display text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold uppercase leading-none text-ink"
        >
          {copy.stylesHeading}
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-4 tablet:grid-cols-3">
          {ideas.map((idea) => {
            const Icon = ICONS[idea.id] ?? Sparkles
            return (
              <li key={idea.id} className="overflow-hidden rounded-xl border border-line">
                <div className="relative aspect-[4/3] bg-surface">
                  {idea.image !== undefined ? (
                    <Image
                      src={idea.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 30vw, 50vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-ink-subtle">
                      <Icon className="size-8" strokeWidth={1.25} aria-hidden />
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-ink">{idea.label}</h3>
                  <p className="mt-1 text-xs leading-snug text-ink-muted">{idea.note}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {/* ---- Points, and where to start */}
      <section className="mx-auto max-w-container px-gutter pb-section">
        <div className="grid gap-4 desktop:grid-cols-2">
          <div className="rounded-2xl bg-brand p-6 text-brand-ink desktop:p-8">
            <h2 className="font-display text-2xl font-extrabold uppercase leading-none">
              {copy.pointsTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-ink-muted">{copy.pointsBody}</p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em]">
              {makeItYourOwn.rule}
            </p>
          </div>
          <div className="flex flex-col rounded-2xl border border-line p-6 desktop:p-8">
            <h2 className="font-display text-2xl font-extrabold uppercase leading-none text-ink">
              {copy.startTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{copy.startBody}</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link
                href="/account/purchases"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-terracotta px-6 text-sm font-semibold uppercase tracking-[0.1em] text-terracotta-ink hover:bg-rust"
              >
                {copy.startAction}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href={piece !== null ? `/product/${piece.slug}` : '/shop'}
                className="inline-flex h-11 items-center rounded-full border-2 border-ink px-6 text-sm font-semibold uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-background"
              >
                {piece !== null ? `Back to the ${piece.title.toLowerCase()}` : copy.shopAction}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
