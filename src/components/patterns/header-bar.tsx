'use client'

import Link from 'next/link'
import { Menu, Search, ShoppingBag } from 'lucide-react'
import { Logo } from './logo'
import { LogoTagline } from './logo-tagline'
import { ProfileMenu } from './account/profile-menu'
import { PrimaryNav } from './primary-nav'
import { CartBadge } from './cart/cart-badge'
import { useCartCount } from './cart/use-cart'
import { navLabels } from '@/content/navigation'
import { useUiStore } from '@/lib/store/ui'
import { cn } from '@/lib/utils'

/**
 * The one header row: logo · links · tools.
 *
 * Used twice, so the two can never drift apart:
 * - `tone="natural"`, the site header (and the one that slides in on home);
 * - `tone="brand"`, over the green ring hero, with the logo held as an
 *   invisible spacer (the hero shows the big logo), so the links and icons sit
 *   at exactly the same spots in both and nothing jumps when one replaces the
 *   other.
 */
export function HeaderBar({
  tone = 'natural',
  showLogo = true,
  navLabel,
  toolsHidden = false,
}: {
  tone?: 'natural' | 'brand'
  showLogo?: boolean
  navLabel?: string
  /**
   * Fade out the links and icons, leaving the logo. Visual only: they stay in
   * the tab order and the accessibility tree, so the owner must reveal them
   * on focus (the ring hero does, on any first interaction).
   */
  toolsHidden?: boolean
}) {
  const openMobileNav = useUiStore((state) => state.openMobileNav)
  const openCart = useUiStore((state) => state.openCart)
  const { count } = useCartCount()
  const ink = tone === 'brand' ? 'text-brand-ink' : 'text-brand-forest'
  const tool = cn('relative p-2 transition-opacity hover:opacity-70', ink)
  const icon = 'size-6'
  const reveal = cn(
    'transition-opacity duration-slow',
    toolsHidden && 'pointer-events-none opacity-0',
  )

  return (
    <div className="mx-auto flex h-16 max-w-[74rem] items-center gap-8 px-gutter desktop:h-20">
      {showLogo ? (
        <Link
          href="/"
          aria-label={navLabels.home}
          className={cn('relative shrink-0 focus-visible:outline-offset-4', ink)}
        >
          <Logo decorative className="h-6 desktop:h-8" />
          <LogoTagline />
        </Link>
      ) : (
        <span aria-hidden className="invisible shrink-0">
          <Logo decorative className="h-6 desktop:h-8" />
        </span>
      )}

      <PrimaryNav
        tone={tone === 'brand' ? 'brand' : 'default'}
        label={navLabel}
        className={cn('hidden flex-1 justify-center desktop:flex', reveal)}
      />

      <div className={cn('ml-auto flex items-center gap-2', reveal)}>
        <Link href="/search" aria-label={navLabels.search} className={tool}>
          <Search className={icon} strokeWidth={1.5} aria-hidden />
        </Link>
        <ProfileMenu className={tool} iconClassName={icon} />
        <button
          type="button"
          onClick={openCart}
          aria-label={count === 0 ? navLabels.cartEmpty : navLabels.cartCount(count)}
          className={tool}
        >
          <ShoppingBag className={icon} strokeWidth={1.5} aria-hidden />
          <CartBadge />
        </button>
        <button type="button" onClick={openMobileNav} className={cn(tool, 'desktop:hidden')}>
          <span className="sr-only">{navLabels.openMenu}</span>
          <Menu className={icon} strokeWidth={1.5} aria-hidden />
        </button>
      </div>
    </div>
  )
}
