'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Overlay } from '@/components/primitives/overlay'
import { Eyebrow, Type } from '@/components/primitives/type'
import { checkout } from '@/content/checkout'
import { conditionCopy, productPage } from '@/content/product'
import { formatInr } from '@/lib/format/currency'
import { orderGalleryImages } from '@/lib/format/images'
import { PHOTO_QUALITY } from '@/lib/image'
import { MEASUREMENT_KEYS } from '@/lib/types'
import type { CartLine, MeasurementKey, Product, ProductImage } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * A piece in the order, tapped to look at again without leaving checkout
 * (user, Dec 24): its photographs and details in a pop-up.
 *
 * Only for looking. No add to cart, colour or size picker, and no link to the
 * product page: each would take the shopper out of an order they are finishing.
 */
export function ItemPreview({
  line,
  className,
  children,
}: {
  line: CartLine
  className?: string
  /** What is tapped: the thumbnail and the name. */
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  // Kept once opened, so the panel does not empty while it fades out.
  const [opened, setOpened] = useState(false)
  const { title } = line.product

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={checkout.preview.open(title, variantOf(line))}
        onClick={() => {
          setOpened(true)
          setOpen(true)
        }}
        className={cn('group/preview text-left', className)}
      >
        {children}
      </button>

      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        label={checkout.preview.label(title)}
        side="center"
        className="overflow-hidden rounded-xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink">{title}</h2>
            <Type size="sm" tone="muted" numeric>
              {formatInr(line.priceAtAddInr)}
            </Type>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={checkout.preview.close}
            className="-mr-3 -mt-2 flex size-11 shrink-0 items-center justify-center text-ink-muted transition-colors hover:text-ink"
          >
            <X className="size-5" strokeWidth={1.5} aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {opened && <PreviewBody line={line} />}
        </div>
      </Overlay>
    </>
  )
}

/** The colour and size being bought, not the ones on offer. */
export function variantOf(line: CartLine): string {
  return line.selection !== null
    ? `${line.selection.colorName} · ${line.selection.sizeLabel}`
    : `${line.product.color.name} · ${line.product.size.label}`
}

async function fetchProduct(slug: string): Promise<Product> {
  const response = await fetch(`/api/products/${encodeURIComponent(slug)}`)
  if (!response.ok) throw new Error('Could not load the product')
  return (await response.json()) as Product
}

function PreviewBody({ line }: { line: CartLine }) {
  const { slug, composition, listingType, primaryImage } = line.product
  const { data: product, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProduct(slug),
  })

  // The chosen colour's own photographs, when it has them.
  const variant = product?.colorVariants.find((v) => v.color.name === line.selection?.colorName)
  const images =
    product === undefined
      ? [primaryImage]
      : orderGalleryImages(
          variant !== undefined && variant.images.length > 0 ? variant.images : product.images,
        )
  const condition = product?.condition ? conditionCopy[product.condition] : null
  // Only a pre-loved piece is measured itself. New stock has one set of figures
  // for the style, which may not be the size in this order.
  const measured =
    product !== undefined && listingType === 'pre_loved'
      ? MEASUREMENT_KEYS.filter((key) => product.measurements[key] !== undefined)
      : []

  return (
    <>
      <Photographs images={images} />
      <div className="space-y-5 p-5">
        {product?.description !== undefined && (
          <Type size="sm" tone="muted">
            {product.description}
          </Type>
        )}

        <dl className="space-y-2">
          <Fact label={checkout.preview.variant} value={variantOf(line)} />
          <Fact label={productPage.sections.materials} value={composition} />
          {condition !== null && (
            <Fact label={productPage.sections.condition} value={condition.label} />
          )}
        </dl>

        {product === undefined && (
          <p role="status" className="text-sm text-ink-muted">
            {isError ? checkout.preview.error : checkout.preview.loading}
          </p>
        )}

        {product !== undefined && condition !== null && (
          <section className="space-y-2 border-t border-line pt-4">
            <Eyebrow as="h3">{productPage.sections.flaws}</Eyebrow>
            {product.conditionNotes && (
              <Type size="sm" tone="muted">
                {product.conditionNotes}
              </Type>
            )}
            {product.flaws.length === 0 ? (
              <Type size="sm" tone="muted">
                {checkout.preview.noFlaws}
              </Type>
            ) : (
              <ul className="space-y-1.5 text-sm text-ink-muted">
                {product.flaws.map((flaw) => (
                  <li key={flaw.imageId}>
                    <span className="font-semibold text-ink">{flaw.location}:</span>{' '}
                    {flaw.description}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {product !== undefined && measured.length > 0 && (
          <section className="space-y-2 border-t border-line pt-4">
            <Eyebrow as="h3">{productPage.sections.measurements}</Eyebrow>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2">
              {measured.map((key) => (
                <Fact
                  key={key}
                  label={MEASUREMENT_LABEL[key]}
                  value={`${product.measurements[key]} cm`}
                />
              ))}
            </dl>
          </section>
        )}
      </div>
    </>
  )
}

const MEASUREMENT_LABEL: Record<MeasurementKey, string> = {
  chest: 'Chest',
  waist: 'Waist',
  hip: 'Hip',
  shoulder: 'Shoulder',
  sleeveLength: 'Sleeve',
  length: 'Length',
  inseam: 'Inseam',
  rise: 'Rise',
  thigh: 'Thigh',
  hem: 'Hem',
  neck: 'Neck',
  cuff: 'Cuff',
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <dt className="shrink-0 text-ink-muted">{label}</dt>
      <dd className="text-right text-ink">{value}</dd>
    </div>
  )
}

/** Swiped on touch, stepped with the arrows by mouse or keyboard. */
function Photographs({ images }: { images: readonly ProductImage[] }) {
  const [index, setIndex] = useState(0)
  const trackRef = useRef<HTMLUListElement>(null)
  const copy = productPage.gallery

  function show(next: number) {
    setIndex(next)
    const track = trackRef.current
    if (track !== null) track.scrollLeft = next * track.clientWidth
  }

  return (
    <div className="relative bg-surface">
      <ul
        ref={trackRef}
        aria-label={copy.label}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget
          if (clientWidth > 0) setIndex(Math.round(scrollLeft / clientWidth))
        }}
        className="flex snap-x snap-mandatory overflow-x-auto scrollbar-none motion-safe:scroll-smooth"
      >
        {images.map((image) => (
          <li key={image.id} className="relative aspect-[4/5] w-full shrink-0 snap-start">
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes="(min-width: 480px) 448px, 100vw"
              quality={PHOTO_QUALITY}
              className="object-cover"
            />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <>
          <Step direction="previous" disabled={index === 0} onClick={() => show(index - 1)} />
          <Step
            direction="next"
            disabled={index >= images.length - 1}
            onClick={() => show(index + 1)}
          />
          <span
            aria-live="polite"
            className="absolute bottom-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-xs tabular-nums text-ink"
          >
            {copy.position(index + 1, images.length)}
          </span>
        </>
      )}
    </div>
  )
}

function Step({
  direction,
  disabled,
  onClick,
}: {
  direction: 'previous' | 'next'
  disabled: boolean
  onClick: () => void
}) {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      // Not `disabled`: that would drop keyboard focus at the last photograph.
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
      aria-label={productPage.gallery[direction]}
      className={cn(
        'absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-ink transition-opacity',
        direction === 'previous' ? 'left-3' : 'right-3',
        disabled && 'opacity-40',
      )}
    >
      <Icon className="size-5" strokeWidth={1.5} aria-hidden />
    </button>
  )
}
