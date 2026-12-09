'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown } from 'lucide-react'
import { isActive } from './nav-link'
import { navGroups, navLabels } from '@/content/navigation'
import { cn } from '@/lib/utils'

/**
 * The header nav: Shop · The Vaapsi way · Sensibility · Our story.
 *
 * Each word is a link to its page, and opens its children underneath on hover
 * or keyboard focus (user, Dec 9: proper dropdowns). Pure CSS (group-hover and
 * focus-within), so it works before hydration and needs no state. The panel
 * is a plain list of links, reachable with Tab straight after its parent.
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
        {navGroups.map((group) => {
          const active =
            isActive(group, pathname) || group.items.some((item) => isActive(item, pathname))
          return (
            <li key={group.href} className="group/nav relative">
              <Link
                href={group.href}
                aria-current={isActive(group, pathname) ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-1 py-2 text-sm uppercase tracking-[0.14em] underline-offset-8 transition-opacity hover:opacity-70',
                  tone === 'brand' ? 'text-brand-ink' : 'text-brand',
                  active && 'underline decoration-1',
                )}
              >
                {group.label}
                {group.items.length > 0 && (
                  <ChevronDown
                    className="size-3.5 transition-transform duration-fast group-focus-within/nav:rotate-180 group-hover/nav:rotate-180"
                    aria-hidden
                  />
                )}
              </Link>
              {group.items.length > 0 && (
                <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-[opacity,visibility] duration-fast group-focus-within/nav:visible group-focus-within/nav:opacity-100 group-hover/nav:visible group-hover/nav:opacity-100">
                  <ul className="min-w-[13rem] rounded-xl border border-line bg-background p-2 shadow-overlay">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={isActive(item, pathname) ? 'page' : undefined}
                          className="block whitespace-nowrap rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-surface aria-[current=page]:font-semibold"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
