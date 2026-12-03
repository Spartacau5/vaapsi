'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { isActive } from './nav-link'
import { navLabels, primaryNav } from '@/content/navigation'
import { cn } from '@/lib/utils'

/**
 * The header nav: Read · Shop · Refurbish · Pre-loved · Recycle · Sensibility ·
 * Story. Flat links, no menus; every one opens a page.
 *
 * `tone="brand"` is the same nav in Natural, for the bar over the green hero.
 */
export function PrimaryNav({
  tone = 'default',
  label = navLabels.mainNav,
  className,
}: {
  tone?: 'default' | 'brand'
  /** Landmark name. The hero bar takes its own, so two navs never share one. */
  label?: string
  className?: string
}) {
  const pathname = usePathname() ?? '/'
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-x-7">
        {primaryNav.map((item) => {
          const active = isActive(item, pathname)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'py-2 text-sm uppercase tracking-[0.14em] underline-offset-8 transition-opacity hover:opacity-70',
                  tone === 'brand' ? 'text-brand-ink' : 'text-brand',
                  active && 'underline decoration-1',
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
