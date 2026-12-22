'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { HERO_STARTED } from './brand/ring-hero'
import { hero } from '@/content/brand'
import { cn } from '@/lib/utils'

/**
 * The phone's Shop button: a wide pill floating just above the bottom of the
 * screen, so the shop is one tap away from anywhere without reading the story
 * first (Abhishek's mobile layouts, Dec 21). It floats rather than sitting on
 * the edge (Kanu, Dec 22: it looked too big): iPhone Safari paints whatever
 * touches the bottom edge behind its own toolbar too, which turned a 48px
 * band into a block a third of the screen tall. Phones and tablets only; desktop keeps
 * Shop in the header and the hero.
 *
 * On home it waits for the hero to leave its opening frame, where the hero's
 * own Shop button is still showing. It stays off the pages where it would only
 * compete: the shop itself, a product's Add to bag, the bag and checkout, and
 * the account and selling flows.
 *
 * A spacer sits in the flow under the footer, so the pill never covers the
 * last of the page.
 */
const HIDDEN_ON = ['/shop', '/product', '/cart', '/checkout', '/account', '/sell', '/search']

export function ShopBar() {
  const pathname = usePathname() ?? '/'
  const home = pathname === '/'
  const [heroDone, setHeroDone] = useState(false)

  useEffect(() => {
    if (!home) return
    const done = () => setHeroDone(true)
    window.addEventListener(HERO_STARTED, done)
    // Scrolling past the hero counts too.
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.5) done()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener(HERO_STARTED, done)
      window.removeEventListener('scroll', onScroll)
    }
  }, [home])

  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null

  const shown = !home || heroDone

  return (
    <>
      <div aria-hidden className="h-16 desktop:hidden" />
      <div
        className={cn(
          'fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-header mx-auto max-w-sm transition-[transform,opacity] duration-base ease-out desktop:hidden',
          shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
        )}
        aria-hidden={shown ? undefined : true}
      >
        <Link
          href={hero.shop.href}
          tabIndex={shown ? undefined : -1}
          className="flex h-11 w-full items-center justify-center rounded-full bg-terracotta text-sm font-semibold uppercase tracking-[0.14em] text-terracotta-ink shadow-overlay transition-colors hover:bg-rust active:bg-rust"
        >
          {hero.shop.label}
        </Link>
      </div>
    </>
  )
}
