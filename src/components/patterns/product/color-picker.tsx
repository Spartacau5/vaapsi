'use client'

import { useEffect, useState } from 'react'
import { ColorSwatch } from '../color-swatch'
import { Row, Stack } from '@/components/primitives/layout'
import { Type } from '@/components/primitives/type'
import { productPage } from '@/content/product'
import { formatInr } from '@/lib/format/currency'
import { groupSizes } from '@/lib/format/size'
import { useSelectionStore } from '@/lib/store/selection'
import type { ColorVariant, Size } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * The colour picker, for new stock.
 *
 * ## Why this only appears on new stock
 *
 * A pre-loved listing is one physical garment. Offering colours on it would be
 * advertising objects that do not exist, so the picker is gated on
 * `colorVariants` being non-empty — which the fixtures guarantee is true only
 * for `listingType: 'new'`. See `ListingType`.
 *
 * ## Sold-out colours stay in the row
 *
 * Struck through, dimmed, and unclickable, rather than removed. Two reasons: a
 * row that silently loses a swatch makes a shopper who saw it earlier think the
 * site is broken, and knowing that the black sold out is genuinely useful
 * information about what people buy. It is announced as unavailable rather than
 * just looking grey.
 *
 * ## Sizes are per colour
 *
 * Picking a colour re-renders the size row, because stock differs by colourway —
 * the light wash has two sizes left, the mid indigo has five. A size list that
 * ignored the selected colour would offer sizes that cannot be bought, which is
 * the failure this component exists to prevent. Selecting a colour whose sizes
 * do not include the current selection clears the size rather than silently
 * keeping an impossible pair.
 *
 * ## Unisex pieces
 *
 * Sold in both ladders, so the sizes come as two labelled rows, women's and
 * men's. See `Size.fit`.
 *
 * ## The bag
 *
 * With a `productId`, the choice is shared with the page's "Add to bag" button
 * through `lib/store/selection`.
 */
export function ColorPicker({
  productId,
  variants,
  /** The colourway a shopper lands on. Defaults to the first available one. */
  defaultColorSlug,
  /** Product-level price, used when a colourway does not override it. */
  priceInr,
}: {
  productId?: string
  variants: readonly ColorVariant[]
  defaultColorSlug?: string
  priceInr: number
}) {
  const firstSelectable =
    variants.find((variant) => variant.availability !== 'sold') ?? variants[0]!
  const initial =
    variants.find(
      (variant) => variant.color.slug === defaultColorSlug && variant.availability !== 'sold',
    ) ?? firstSelectable

  const [selectedSlug, setSelectedSlug] = useState(initial.color.slug)
  const [selectedSize, setSelectedSize] = useState<Size | null>(
    // One size only (a bag): nothing to choose, so it is already chosen.
    initial.sizes.length === 1 ? initial.sizes[0]! : null,
  )

  const selected = variants.find((variant) => variant.color.slug === selectedSlug) ?? initial

  const choose = useSelectionStore((state) => state.choose)
  const askSize = useSelectionStore(
    (state) => productId !== undefined && state.askSize === productId && selectedSize === null,
  )
  const sizeNormalized = selectedSize?.normalized ?? null
  useEffect(() => {
    if (productId !== undefined) choose(productId, { colorSlug: selectedSlug, sizeNormalized })
  }, [choose, productId, selectedSlug, sizeNormalized])

  function pick(variant: ColorVariant) {
    setSelectedSlug(variant.color.slug)
    // Clear a size that this colourway does not carry, rather than leaving an
    // impossible colour/size pair selected.
    setSelectedSize((current) =>
      current !== null && variant.sizes.some((size) => size.normalized === current.normalized)
        ? current
        : null,
    )
  }

  const effectivePrice = selected.priceInr ?? priceInr

  return (
    <Stack gap={4}>
      <Stack gap={2}>
        <Row gap={2} align="baseline">
          <Type as="span" size="xs" tone="subtle" tracking="caps">
            {productPage.colorPicker.label}
          </Type>
          {/* The name of the selected colour, always spelled out beside the row. */}
          <Type as="span" size="sm" weight="emphasis">
            {selected.color.name}
          </Type>
        </Row>

        {/* A group, so the swatches are announced as one control and not as
            eight unrelated buttons. `Row` takes no ARIA props, hence the div. */}
        <div role="group" aria-label={productPage.colorPicker.label}>
          <Row gap={2} align="center">
            {variants.map((variant) => {
              const isSelected = variant.color.slug === selected.color.slug
              const soldOut = variant.availability === 'sold'
              return (
                <button
                  key={variant.color.slug}
                  type="button"
                  onClick={() => pick(variant)}
                  disabled={soldOut}
                  aria-pressed={isSelected}
                  aria-label={
                    soldOut
                      ? productPage.colorPicker.soldOutOption(variant.color.name)
                      : variant.color.name
                  }
                  className={cn(
                    'ease relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-fast',
                    isSelected
                      ? 'ring-1 ring-ink ring-offset-2'
                      : 'hover:ring-1 hover:ring-line-strong',
                    soldOut && 'cursor-not-allowed opacity-40',
                  )}
                >
                  <ColorSwatch color={variant.color} size="large" />
                  {soldOut && (
                    // A diagonal bar, not a tooltip. Visible without hover, which
                    // is the only version that works on touch.
                    <span aria-hidden className="absolute h-px w-7 rotate-45 bg-ink" />
                  )}
                </button>
              )
            })}
          </Row>
        </div>

        {selected.priceInr !== null && (
          <Type size="xs" tone="muted">
            {productPage.colorPicker.pricedDifferently(formatInr(effectivePrice))}
          </Type>
        )}
      </Stack>

      <Stack gap={2} className="border-t border-line pt-4">
        <Row gap={2} align="baseline">
          <Type as="span" size="xs" tone="subtle" tracking="caps">
            {productPage.colorPicker.sizeLabel}
          </Type>
          <Type as="span" size="sm" weight="emphasis">
            {selectedSize?.label ?? productPage.colorPicker.sizeUnchosen}
          </Type>
        </Row>

        {askSize && (
          <p role="status">
            <Type as="span" size="xs" tone="accent">
              {productPage.colorPicker.pickSize}
            </Type>
          </p>
        )}

        {selected.sizes.length === 0 ? (
          <Type size="xs" tone="muted">
            {productPage.colorPicker.colorSoldOut}
          </Type>
        ) : (
          <div role="group" aria-label={productPage.colorPicker.sizeLabel}>
            <Stack gap={4}>
              {groupSizes(selected.sizes).map((entry) => (
                <Stack key={entry.group ?? 'all'} gap={2}>
                  {entry.group !== null && (
                    <Type as="p" size="sm">
                      {productPage.colorPicker.fit[entry.group]}
                    </Type>
                  )}
                  <Row gap={2} align="center" wrap>
                    {entry.sizes.map((size) => {
                      const isSelected = selectedSize?.normalized === size.normalized
                      return (
                        <button
                          key={size.normalized}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          aria-label={size.label}
                          aria-pressed={isSelected}
                          className={cn(
                            'ease h-10 min-w-[3rem] rounded-full border px-4 text-sm transition-colors duration-fast',
                            isSelected
                              ? 'border-ink bg-ink text-background'
                              : 'border-line-strong text-ink hover:bg-surface',
                          )}
                        >
                          {size.fit?.label ?? size.label}
                        </button>
                      )
                    })}
                  </Row>
                </Stack>
              ))}
            </Stack>
          </div>
        )}
      </Stack>
    </Stack>
  )
}
