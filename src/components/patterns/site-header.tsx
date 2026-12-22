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
 */
const HERO_ROUTE = '/'
/** Share of the viewport height scrolled before the header appears on home. */
const HERO_REVEAL = 0.8

export function SiteHeader() {
  const pathname = usePathname()
  const onHero = pathname === HERO_ROUTE
  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > SCROLL_THRESHOLD)
      setPastHero(window.scrollY > window.innerHeight * HERO_REVEAL)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const hidden = onHero && !pastHero

  return (
    <>
      <header
        data-scrolled={scrolled}
        data-hidden={hidden}
        className={cn(
          'ease top-0 z-header border-b bg-natural transition-[transform,border-color] duration-base',
          // On home the header is fixed (it must not take space above the
          // hero) and slides in; everywhere else it is sticky.
          onHero ? 'fixed inset-x-0' : 'sticky',
          // Phones on home keep the hero's lone menu button instead
          // (mobile layouts, Dec 21).
          onHero && 'hidden desktop:block',
          // `invisible` as well as off screen, so the hidden header's links
          // are out of the tab order and the accessibility tree too.
          hidden && 'invisible -translate-y-full',
          scrolled ? 'border-line' : 'border-transparent',
        )}
      >
        <HeaderBar />
      </header>

      <MobileNav />
      <CartDrawer />
    </>
  )
}
