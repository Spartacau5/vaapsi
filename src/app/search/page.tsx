import type { Metadata } from 'next'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { Reveal } from '@/components/patterns/reveal'

export const metadata: Metadata = { title: 'Search' }

const SUGGESTIONS = [
  { label: 'Linen', href: '/shop?q=linen' },
  { label: 'Shirts', href: '/shop?q=shirt' },
  { label: 'Dresses', href: '/shop?q=dress' },
  { label: 'Women', href: '/shop/women' },
  { label: 'Men', href: '/shop/men' },
  { label: 'Pre-loved', href: '/pre-loved' },
] as const

/**
 * Search. A plain GET form onto the shop, which already filters on `?q=`, so
 * results arrive with the shop's filters, sort and grid, and the URL can be
 * shared. Works without JavaScript.
 */
export default function SearchPage() {
  return (
    <section className="bg-brand text-brand-ink">
      <div className="mx-auto flex min-h-[60svh] max-w-3xl flex-col justify-center px-gutter py-16">
        <Reveal>
          <h1 className="font-display text-[clamp(2rem,5vw,3.5rem)] font-extrabold uppercase leading-none">
            Find a piece
          </h1>
          <form action="/shop" method="get" role="search" className="mt-8">
            <label htmlFor="site-search" className="sr-only">
              Search the shop
            </label>
            <div className="flex items-center gap-3 border-b-2 border-brand-ink pb-3">
              <Search className="size-6 shrink-0" aria-hidden />
              <input
                id="site-search"
                name="q"
                type="search"
                autoFocus
                autoComplete="off"
                placeholder="Linen shirt, indigo, size M…"
                className="min-w-0 flex-1 bg-transparent text-xl text-brand-ink outline-none placeholder:text-brand-ink-muted desktop:text-2xl"
              />
              <button
                type="submit"
                className="btn btn-sm bg-terracotta text-terracotta-ink hover:bg-brand-ink hover:text-brand"
              >
                Search
              </button>
            </div>
          </form>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-muted">
            Try
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="inline-flex h-10 items-center rounded-full border border-brand-ink/40 px-4 text-sm transition-colors hover:border-brand-ink hover:bg-brand-ink hover:text-brand"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
