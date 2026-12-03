'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ProductCard } from '@/components/patterns/product-card'
import { useWishlistStore } from '@/lib/store/wishlist'
import type { ProductSummary } from '@/lib/types'

export function SavedPieces({ products }: { products: readonly ProductSummary[] }) {
  const ids = useWishlistStore((s) => s.items)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const saved = mounted ? products.filter((p) => ids.includes(p.id)) : []

  return (
    <div className="mx-auto max-w-container px-gutter pb-section pt-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">Your account</p>
      <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink">
        Saved pieces
      </h1>
      <p className="mt-4 max-w-xl text-ink-muted">
        We cannot hold a piece for you, but we can remember you wanted it. Saved on this device.
      </p>

      {!mounted ? null : saved.length === 0 ? (
        <div className="mt-10 rounded-xl bg-surface p-10 text-center">
          <p className="text-ink-muted">
            Nothing saved yet. Tap the heart on any piece to keep it here.
          </p>
          <Link href="/shop" className="btn-primary mt-6">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 tablet:grid-cols-3 desktop:grid-cols-4">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} as="li" />
          ))}
        </ul>
      )}
    </div>
  )
}
