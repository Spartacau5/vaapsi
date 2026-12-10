'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown } from 'lucide-react'
import { isActive } from './nav-link'
import { navGroups, navLabels } from '@/content/navigation'
import { cn } from '@/lib/utils'

/**
 * The header nav: Shop · The Vaapsi way · Sensibility · Our story · Help.
 *
 * Each word is a link to its page, and opens its children underneath on hover
 * or keyboard focus (user, Dec 9: proper dropdowns). Only one panel is open at
 * a time, and the one under the pointer wins: clicking a word leaves focus on
 * it, so pure CSS focus-within kept that panel open beside the hovered one.
 * Escape closes the panel. The panel is a plain list of links, reachable with
 * Tab straight after its parent.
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
  const [open, setOpen] = useState<string | null>(null)

  // A new page closes whatever was open.
  useEffect(() => setOpen(null), [pathname])

  return (
    <nav aria-label={label} className={className}>
      <ul className="min-[1200px]:gap-x-7 flex items-center gap-x-4">
        {navGroups.map((group) => {
          const active =
            isActive(group, pathname) || group.items.some((item) => isActive(item, pathname))
          return (
            <li
              key={group.href}
              className="relative"
              data-open={open === group.href || undefined}
              onMouseEnter={() => setOpen(group.href)}
              onMouseLeave={() => setOpen((o) => (o === group.href ? null : o))}
              onFocus={() => setOpen(group.href)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setOpen((o) => (o === group.href ? null : o))
                }
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setOpen(null)
              }}
            >
              <Link
                href={group.href}
                aria-current={isActive(group, pathname) ? 'page' : undefined}
                className={cn(
                  'min-[1200px]:text-sm min-[1200px]:tracking-[0.14em] flex items-center gap-1 whitespace-nowrap py-2 text-[0.8rem] uppercase tracking-[0.08em] underline-offset-8 transition-opacity hover:opacity-70',
                  tone === 'brand' ? 'text-brand-ink' : 'text-brand',
                  active && 'underline decoration-1',
                )}
              >
                {group.label}
                {group.items.length > 0 && (
                  <ChevronDown
                    className={cn(
                      'size-3.5 transition-transform duration-fast',
                      open === group.href && 'rotate-180',
                    )}
                    aria-hidden
                  />
                )}
              </Link>
              {group.items.length > 0 && (
                <div
                  className={cn(
                    'absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 transition-[opacity,visibility] duration-fast',
                    open === group.href ? 'visible opacity-100' : 'invisible opacity-0',
                  )}
                >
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
