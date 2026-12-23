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
  phoneHero,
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
  /**
   * Phones on home: no bar ground, just the logo and icons in Natural over the
   * green (user, Dec 22). `tools` shows search, account and bag beside the
   * menu button; `backed` puts Forest behind them, for the light sections.
   */
  phoneHero?: { tools: boolean; backed: boolean }
}) {
  const openMobileNav = useUiStore((state) => state.openMobileNav)
  const openCart = useUiStore((state) => state.openCart)
  const { count } = useCartCount()
  const ink =
    tone === 'brand'
      ? 'text-brand-ink'
      : phoneHero
        ? 'text-natural desktop:text-brand-forest'
        : 'text-brand-forest'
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
          className={cn(
            'shrink-0 focus-visible:outline-offset-4',
            // The negative margin cancels the padding, so the logo keeps its
            // place whether or not the ground behind it shows.
            phoneHero &&
              'pointer-events-auto -mx-3 rounded-full px-3 py-2 transition-colors duration-base desktop:mx-0 desktop:bg-transparent desktop:p-0',
            phoneHero?.backed && 'bg-brand-forest',
            ink,
          )}
        >
          <span className="relative flex desktop:block">
            <Logo decorative className="h-6 desktop:h-8" />
            <LogoTagline />
          </span>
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

      <div
        className={cn(
          'ml-auto flex items-center gap-2',
          reveal,
          phoneHero &&
            'pointer-events-auto -mr-1 rounded-full px-1 transition-colors duration-base desktop:mr-0 desktop:bg-transparent desktop:px-0',
          phoneHero?.backed && 'bg-brand-forest',
        )}
      >
        {/* `invisible` keeps them out of the tab order until they show. */}
        <div
          className={cn(
            'flex items-center gap-2 transition-opacity duration-slow',
            phoneHero?.tools === false && 'invisible opacity-0',
          )}
        >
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
        </div>
        <button type="button" onClick={openMobileNav} className={cn(tool, 'desktop:hidden')}>
          <span className="sr-only">{navLabels.openMenu}</span>
          <Menu className={icon} strokeWidth={1.5} aria-hidden />
        </button>
      </div>
    </div>
  )
}
