import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * The campaign's pill button.
 *
 * `solid` is the brand team's terracotta pill, used on the green sections where
 * its label is set large and bold enough for terracotta's 3.6:1 (WCAG large
 * text). On the natural side, buttons are Rust (the theme accent), which clears
 * 4.5:1 at any size.
 *
 * Always a link: every action button opens a page (see content/brand.ts).
 */
export function BrandButton({
  href,
  children,
  variant = 'solid',
  className,
}: {
  href: string
  children: React.ReactNode
  variant?: 'solid' | 'outline' | 'accent'
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex h-11 min-w-36 items-center justify-center gap-2 rounded-full px-8 text-[0.95rem] font-semibold uppercase tracking-[0.14em] transition-colors',
        variant === 'solid' && 'bg-terracotta text-terracotta-ink hover:bg-rust',
        variant === 'outline' &&
          'border-2 border-brand-ink text-brand-ink hover:bg-brand-ink hover:text-brand',
        variant === 'accent' && 'bg-accent text-accent-ink hover:bg-ink',
        className,
      )}
    >
      {children}
    </Link>
  )
}

/** The round arrow on the natural story bands: "this opens a page". */
export function ArrowButton({
  href,
  label,
  tone = 'natural',
}: {
  href: string
  label: string
  /** brand: on green, so the label is Natural rather than Rust. */
  tone?: 'brand' | 'natural'
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group inline-flex items-center gap-3 text-sm font-semibold',
        tone === 'brand' ? 'text-brand-ink' : 'text-rust',
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-terracotta text-terracotta-ink transition-transform group-hover:translate-x-1">
        <ArrowRight className="size-5" strokeWidth={2} aria-hidden />
      </span>
      <span className="underline-offset-4 group-hover:underline">{label}</span>
    </Link>
  )
}
