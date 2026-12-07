'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { User } from 'lucide-react'
import { Stack } from '@/components/primitives/layout'
import { Type } from '@/components/primitives/type'
import { accountCopy } from '@/content/account'
import { cn } from '@/lib/utils'

/**
 * The profile control in the header.
 *
 * ## Why it took the wishlist's place
 *
 * The heart was one saved list behind a permanent slot in the header. Everything
 * an account holds — purchases, addresses, cards, and the resale flow that runs
 * off a purchase — had nowhere to live at all. The wishlist is not gone; it is
 * the first item in this menu, which is a demotion it earns: a saved list is one
 * of the things an account is for, not the only one.
 *
 * ## A menu, not a route
 *
 * It opens in place. Every destination in here is a page, but the *chooser*
 * should not cost a navigation — a shopper opening the profile mid-browse to
 * check an order should not lose the listing they were on. The same reasoning as
 * the bag drawer beside it.
 *
 * Closes on Escape, on an outside click, and on navigation — that last one for
 * the same reason the bag drawer does it: every item in here leaves the page,
 * and a menu left hanging over the destination hides what was asked for.
 *
 * ## Purchases sit at the top, and say why
 *
 * They are the entry point to resale — the only legitimate one, since a listing
 * has to start from something you actually bought. The item carries that as its
 * own line of copy rather than leaving "Sell something" as an orphan action
 * elsewhere in the menu with no route into it.
 */
export function ProfileMenu({
  className = 'p-2 text-ink-muted transition-colors hover:text-ink',
  iconClassName = 'size-5',
}: {
  /** The trigger's look, so the header bar can set it per tone. */
  className?: string
  iconClassName?: string
} = {}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  // Close on navigation. Same rule as `CartDrawer`, and fires only on a change
  // so mounting while open cannot shut it.
  const lastPathname = useRef(pathname)
  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current?.contains(event.target as Node) === false) setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={accountCopy.menu.trigger}
        className={cn('relative', className)}
      >
        <User className={iconClassName} strokeWidth={1.5} aria-hidden />
        {/* Signed in (the demo account always is). */}
        <span aria-hidden className="absolute right-1 top-1 size-2.5 rounded-full bg-brand-olive" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={accountCopy.menu.trigger}
          // Above the header it sits in, and anchored to the right edge so it
          // never runs off-screen on a narrow viewport.
          className="absolute right-0 top-full z-overlay mt-2 w-64 border border-line bg-background p-2 shadow-overlay"
        >
          <Stack gap={0}>
            {accountCopy.menu.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                className={cn(
                  'ease block px-3 py-2.5 transition-colors duration-fast hover:bg-surface',
                )}
              >
                <Type as="span" size="sm">
                  {item.label}
                </Type>
                {item.note !== undefined && (
                  <Type as="span" size="xs" tone="subtle" className="mt-0.5 block">
                    {item.note}
                  </Type>
                )}
              </Link>
            ))}

            {/* "Your account" is the first item now, so the old greeting
                header would only repeat it. The demo note moves to the foot. */}
            <Type
              as="p"
              size="xs"
              tone="subtle"
              truncate
              className="mt-1 border-t border-line px-3 pb-1 pt-2.5"
            >
              {accountCopy.menu.demoNote}
            </Type>
          </Stack>
        </div>
      )}
    </div>
  )
}
