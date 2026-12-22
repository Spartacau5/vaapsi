'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { HERO_STARTED } from './brand/ring-hero'
import { hero } from '@/content/brand'
import { cn } from '@/lib/utils'

/**
 * The phone's Shop bar: a full-width band pinned to the bottom of the screen,
 * so the shop is one tap away from anywhere without reading the story first
 * (Abhishek's mobile layouts, Dec 21). Phones and tablets only; desktop keeps
 * Shop in the header and the hero.
 *
 * On home it waits for the hero to leave its opening frame, where the hero's
 * own Shop button is still showing. It stays off the pages where it would only
 * compete: the shop itself, a product's Add to bag, the bag and checkout, and
 * the account and selling flows.
 *
 * A spacer the bar's height sits in the flow under the footer, so the bar
 * never covers the last of the page.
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
      <div aria-hidden className="h-12 desktop:hidden" />
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-header pb-[env(safe-area-inset-bottom)] transition-transform duration-base ease-out desktop:hidden',
          'bg-terracotta',
          shown ? 'translate-y-0' : 'pointer-events-none translate-y-full',
        )}
        aria-hidden={shown ? undefined : true}
      >
        <Link
          href={hero.shop.href}
          tabIndex={shown ? undefined : -1}
          className="flex h-12 w-full items-center justify-center text-base font-semibold uppercase tracking-[0.14em] text-terracotta-ink transition-colors hover:bg-rust active:bg-rust"
        >
          {hero.shop.label}
        </Link>
      </div>
    </>
  )
}
