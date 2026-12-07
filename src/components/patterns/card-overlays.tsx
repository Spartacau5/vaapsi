'use client'

import { useId, useState } from 'react'
import { Bell, BellRing, Heart } from 'lucide-react'
import { productCard } from '@/content/product'
import { useRestockStore } from '@/lib/store/restock'
import { useWishlistStore } from '@/lib/store/wishlist'
import type { ProductId } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * The controls that sit on a card's photograph. Client components, so the
 * card itself stays a server component. Both sit at `z-10`, above the card's
 * stretched link (see ProductCard).
 */

/** The heart, top right of the photograph. Favourites only, never the cart. */
export function CardWishlistButton({ productId, name }: { productId: ProductId; name: string }) {
  const saved = useWishlistStore((state) => state.items.includes(productId))
  const toggle = useWishlistStore((state) => state.toggle)

  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-pressed={saved}
      aria-label={saved ? productCard.saved(name) : productCard.save(name)}
      className="ease absolute right-2.5 top-2.5 z-10 inline-flex size-9 items-center justify-center rounded-full bg-background/85 text-ink shadow-overlay transition-[background-color,transform] duration-fast hover:bg-background active:scale-90"
    >
      <Heart
        className={cn('size-[1.1rem]', saved && 'fill-current')}
        strokeWidth={1.5}
        aria-hidden
      />
    </button>
  )
}

/**
 * New stock that has sold out: a small "Out of stock" plate in the middle of
 * the (greyed) photograph, with a bell beside it. The bell opens an email
 * field under the plate for a back-in-stock note.
 *
 * The overlay box itself ignores the pointer, so a tap anywhere else on the
 * photograph still opens the product; only the plate, bell and form catch it.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function OutOfStockOverlay({ productId, name }: { productId: ProductId; name: string }) {
  const requested = useRestockStore((state) => state.requests[productId] !== undefined)
  const subscribe = useRestockStore((state) => state.subscribe)
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState(false)
  const formId = useId()
  const inputId = useId()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = email.trim()
    if (!EMAIL.test(value)) {
      setError(true)
      return
    }
    subscribe(productId, value)
    setError(false)
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex aspect-[3/4] flex-col items-center justify-center gap-2 px-3">
      <div className="flex items-center gap-1.5">
        <span className="bg-background/95 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink shadow-overlay">
          {productCard.outOfStock}
        </span>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={formId}
          aria-label={productCard.notify.open(name)}
          className={cn(
            'ease pointer-events-auto inline-flex size-8 items-center justify-center rounded-full shadow-overlay transition-[background-color,transform] duration-fast active:scale-90',
            requested || open
              ? 'bg-ink text-background'
              : 'bg-background/95 text-ink hover:bg-background',
          )}
        >
          {requested ? (
            <BellRing className="size-4" strokeWidth={1.75} aria-hidden />
          ) : (
            <Bell className="size-4" strokeWidth={1.75} aria-hidden />
          )}
        </button>
      </div>

      <div id={formId} hidden={!open} className="pointer-events-auto w-full max-w-[15rem]">
        {requested ? (
          <p
            role="status"
            className="bg-background/95 px-3 py-2 text-center text-xs text-ink shadow-overlay"
          >
            {productCard.notify.done}
          </p>
        ) : (
          <form
            onSubmit={submit}
            noValidate
            className="flex flex-col gap-1.5 bg-background/95 p-2 shadow-overlay"
          >
            <label htmlFor={inputId} className="sr-only">
              {productCard.notify.label}
            </label>
            <input
              id={inputId}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (error) setError(false)
              }}
              placeholder={productCard.notify.placeholder}
              aria-invalid={error}
              aria-describedby={error ? `${inputId}-error` : undefined}
              className="w-full min-w-0 border border-line-strong bg-background px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-none"
            />
            {error && (
              <p id={`${inputId}-error`} className="text-[0.7rem] text-rust">
                {productCard.notify.invalid}
              </p>
            )}
            <button
              type="submit"
              className="ease rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-ink transition-colors duration-fast hover:bg-ink"
            >
              {productCard.notify.submit}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
