import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

/**
 * Small photo tiles inside a green section.
 *
 * `href` starting with `#` scrolls the page (Men / Women / New arrivals in
 * "Never in a hurry"); anything else opens a page (Buy / Sell in pre-loved).
 * Same look either way; the rule lives in content/brand.ts.
 */
export function BrandTiles({
  tiles,
  className,
}: {
  tiles: readonly { label: string; href: string; image: string }[]
  className?: string
}) {
  return (
    <ul className={cn('grid grid-cols-3 gap-3', tiles.length === 2 && 'grid-cols-2', className)}>
      {tiles.map((tile) => (
        <li key={tile.label}>
          <Link
            href={tile.href}
            className="group relative block aspect-[3/4] overflow-hidden rounded-md focus-visible:outline-brand-ink"
          >
            <Image
              src={tile.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 10rem, 30vw"
              className="object-cover transition-transform duration-slow group-hover:scale-105"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-brand to-transparent"
            />
            <span className="absolute inset-x-2 bottom-2 text-xs font-bold uppercase tracking-[0.08em] text-brand-ink">
              {tile.label}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
