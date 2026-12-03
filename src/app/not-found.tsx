import Link from 'next/link'
import { Logo } from '@/components/patterns/logo'
import { Reveal } from '@/components/patterns/reveal'
import { states } from '@/content/states'

/**
 * 404.
 *
 * The body copy does real work: on a one-of-one marketplace, a dead link is
 * often a garment that sold rather than a typo. Saying so is more useful than
 * "page not found", and it quietly reinforces that stock here is singular.
 *
 * On green, the brand's ground, with the "aa" mark large and faint behind the
 * copy: a dead end that still looks like Vaapsi.
 */
export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden bg-brand text-brand-ink">
      <Logo
        variant="mark"
        decorative
        className="pointer-events-none absolute -right-[10vw] top-1/2 -z-10 !h-[70vmin] -translate-y-1/2 text-brand-olive opacity-40"
      />
      <div className="mx-auto flex min-h-[70svh] max-w-container flex-col justify-center px-gutter py-20">
        <Reveal className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-muted">
            {states.notFound.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,4rem)] font-extrabold uppercase leading-[0.95]">
            {states.notFound.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-brand-ink-muted">
            {states.notFound.body}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="btn bg-terracotta text-terracotta-ink hover:bg-brand-ink hover:text-brand"
            >
              {states.notFound.shop}
            </Link>
            <Link
              href="/"
              className="btn border-2 border-brand-ink text-brand-ink hover:bg-brand-ink hover:text-brand"
            >
              {states.notFound.home}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
