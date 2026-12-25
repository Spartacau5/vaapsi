'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { HeaderBar } from './header-bar'
import { MobileNav } from './mobile-nav'
import { CartDrawer } from './cart/cart-drawer'
import { cn } from '@/lib/utils'

/**
 * Slim, sticky header on Natural, with a hairline once scrolled. The row
 * itself is `HeaderBar`, shared with the ring hero's bar so both lay out the
 * same.
 */

const SCROLL_THRESHOLD = 8

/**
 * The home page opens on the ring hero, which carries the logo and its own
 * copy of the bar. The header waits off screen until the hero has mostly
 * scrolled away, then slides in (Abhishek: the logo should not appear twice).
 *
 * Phones get no bar over the hero: the logo and a menu button on the green,
 * joined by search, account and bag on the first scroll. They then stay, even
 * back at the top (user, Dec 22). Past the hero they sit in the same full-width
 * Natural bar as desktop (user, Dec 24).
 */
const HERO_ROUTE = '/'
/** Share of the viewport height scrolled before the header appears on home. */
const HERO_REVEAL = 0.8
/** The phone header's height, in px (h-16). */
const HEADER_HEIGHT = 64

export function SiteHeader() {
  const pathname = usePathname()
  const onHero = pathname === HERO_ROUTE
  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  // Phones on home: latched by the first scroll, reset on each visit.
  const [hasScrolled, setHasScrolled] = useState(false)

  useEffect(() => {
    setHasScrolled(false)
    const onScroll = () => {
      if (window.scrollY > SCROLL_THRESHOLD) setHasScrolled(true)
      setScrolled(window.scrollY > SCROLL_THRESHOLD)
      // Phones: the hero is only as tall as its contents, so go by its edge.
      const hero = window.innerWidth < 1024 ? document.querySelector('[data-hero]') : null
      setPastHero(
        hero !== null
          ? hero.getBoundingClientRect().bottom < HEADER_HEIGHT
          : window.scrollY > window.innerHeight * HERO_REVEAL,
      )
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  return (
    <>
      <header
        data-scrolled={scrolled}
        className={cn(
          'ease top-0 z-header border-b transition-[transform,border-color,background-color] duration-base',
          // On home the header is fixed (it must not take space above the
          // hero) and slides in; everywhere else it is sticky.
          onHero
            ? 'fixed inset-x-0 desktop:pointer-events-auto desktop:bg-natural'
            : 'sticky bg-natural',
          // `invisible` as well as off screen, so the hidden header's links
          // are out of the tab order and the accessibility tree too.
          onHero && !pastHero && 'desktop:invisible desktop:-translate-y-full',
          onHero && (pastHero ? 'bg-natural' : 'pointer-events-none'),
          scrolled
            ? onHero && !pastHero
              ? 'border-transparent desktop:border-line'
              : 'border-line'
            : 'border-transparent',
        )}
      >
        <HeaderBar phoneHero={onHero ? { tools: hasScrolled, backed: pastHero } : undefined} />
      </header>

      <MobileNav />
      <CartDrawer />
    </>
  )
}
