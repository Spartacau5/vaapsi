import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useCartStore } from '@/lib/store/cart'
import { useRestockStore } from '@/lib/store/restock'
import { useWishlistStore } from '@/lib/store/wishlist'
import { Price } from '../price'
import { ProductCard } from '../product-card'
import { conditionCopy } from '@/content/product'
import type { ProductImage, ProductSummary } from '@/lib/types'

const primary: ProductImage = {
  id: 'img_1',
  url: 'https://picsum.photos/seed/a/1200/1600',
  alt: 'A navy sweater, flat',
  kind: 'primary',
  aspectRatio: 0.75,
}

const detail: ProductImage = {
  id: 'img_2',
  url: 'https://picsum.photos/seed/b/1200/1600',
  alt: 'Ribbed cuff',
  kind: 'detail',
  aspectRatio: 0.75,
}

function product(overrides: Partial<ProductSummary> = {}): ProductSummary {
  return {
    id: 'prd_1',
    slug: 'a-navy-sweater',
    title: 'Merino Crewneck',
    brand: 'Uniqlo',
    category: 'knitwear',
    subcategory: 'Crewneck',
    listingType: 'pre_loved',
    gender: 'unisex',
    condition: 'very_good',
    color: { slug: 'navy', name: 'Navy', hex: '#25314f' },
    colorVariants: [],
    composition: '100% merino wool',
    size: { label: 'M', system: 'IN', normalized: 'm' },
    priceInr: 69_000,
    originalRetailInr: 299_000,
    currency: 'INR',
    availability: 'available',
    passportId: 'psp_1',
    primaryImage: primary,
    ...overrides,
  }
}

describe('ProductCard', () => {
  it('links to the product, and names it for a screen reader', () => {
    render(<ProductCard product={product()} />)
    // The card link is a stretched overlay with no visible text of its own, so
    // its accessible name has to carry the facts a shopper is choosing between.
    const link = screen.getByRole('link', {
      name: /Merino Crewneck, Crewneck, size M, Navy/,
    })
    expect(link).toHaveAttribute('href', '/product/a-navy-sweater')
  })

  it('states the facts a shopper chooses on: size and price', () => {
    render(<ProductCard product={product()} />)
    expect(screen.getByText('₹690')).toBeInTheDocument()
    expect(screen.getByText('M')).toBeInTheDocument()
  })

  it('does not name a colour, since the swatches show what is available', () => {
    render(<ProductCard product={product()} />)
    // Naming one colour described a default rather than the offer, and on a
    // catalogue of blue denim it duplicated the swatch row beside it.
    expect(screen.queryByText('Navy')).toBeNull()
  })

  it('shows a size span for stock that has several, not a default size', () => {
    const size = (label: string, normalized: string) => ({
      label,
      system: 'IN' as const,
      normalized,
    })
    render(
      <ProductCard
        product={product({
          listingType: 'new',
          condition: null,
          size: size('W30', 'w30'),
          colorVariants: [
            {
              color: { slug: 'raw', name: 'Raw indigo', hex: '#2b3a55' },
              sizes: [size('W28', 'w28'), size('W30', 'w30'), size('W32', 'w32')],
              availability: 'available',
              priceInr: null,
              images: [],
            },
          ],
        })}
      />,
    )
    expect(screen.getByText('W28–W32')).toBeInTheDocument()
    // W30 alone was whichever size happened to be the product's default.
    expect(screen.queryByText('W30', { exact: true })).toBeNull()
  })

  it('keeps the single size on a one-of-one garment', () => {
    render(<ProductCard product={product()} />)
    // Not a default — the only one there is.
    expect(screen.getByText('M')).toBeInTheDocument()
  })

  it("shows the garment's name once, and nothing that repeats it", () => {
    render(<ProductCard product={product()} />)
    // Every listing is Vaapsi, so a brand heading distinguishes nothing — and
    // "Crewneck" under "Merino Crewneck" is the name again with a word removed.
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Merino Crewneck')
    expect(screen.queryByText('Uniqlo')).toBeNull()
    expect(screen.queryByText('Crewneck', { exact: true })).toBeNull()
  })

  it('leaves the composition to the product page', () => {
    render(<ProductCard product={product()} />)
    // Every piece carries the same blend, so on a card it said nothing that
    // set one apart (Kanu, Dec 3).
    expect(screen.queryByText('100% merino wool')).toBeNull()
  })

  it('leaves the grade off a pre-loved garment for now, unless asked for it', () => {
    // See SHOW_CONDITION_IN_LISTINGS (user, Dec 22).
    const { unmount } = render(<ProductCard product={product()} />)
    expect(screen.queryByText(conditionCopy.very_good.label)).toBeNull()
    unmount()
    render(<ProductCard product={product()} showCondition />)
    expect(screen.getByText(conditionCopy.very_good.label)).toBeInTheDocument()
  })

  it('shows no grade on new stock, which has no wear to grade', () => {
    render(<ProductCard product={product({ listingType: 'new', condition: null })} />)
    for (const grade of Object.values(conditionCopy)) {
      expect(screen.queryByText(grade.label)).toBeNull()
    }
  })

  it('shows the price with original retail struck through', () => {
    const { container } = render(<ProductCard product={product()} />)
    expect(screen.getByText('₹690')).toBeInTheDocument()
    const struck = container.querySelector('s')
    expect(struck).toHaveTextContent('₹2,990')
  })

  it('shows no strike-through when original retail is unknown', () => {
    const { container } = render(<ProductCard product={product({ originalRetailInr: null })} />)
    expect(container.querySelector('s')).toBeNull()
  })

  it('keeps a sold garment visible, desaturated, with Sold in place of the price', () => {
    const { container } = render(<ProductCard product={product({ availability: 'sold' })} />)
    // Still a link — a sold garment still has a passport worth reading.
    expect(screen.getByRole('link')).toBeInTheDocument()
    expect(screen.getByText('Sold')).toBeInTheDocument()
    expect(screen.queryByText('₹690')).toBeNull()
    expect(container.querySelector('img')?.className).toContain('saturate-0')
  })

  it('does not mark a reserved garment on the card', () => {
    render(<ProductCard product={product({ availability: 'reserved' })} />)
    // Still purchasable if the other shopper abandons. Flagging it here would be
    // wrong within the minute, or read as a scarcity trick.
    expect(screen.queryByText(/reserved/i)).toBeNull()
    expect(screen.getByText('₹690')).toBeInTheDocument()
  })

  it('renders a second image for the hover cross-fade only when given one', () => {
    const { container: without } = render(<ProductCard product={product()} />)
    expect(without.querySelectorAll('img')).toHaveLength(1)

    const { container: withDetail } = render(
      <ProductCard product={product()} detailImage={detail} />,
    )
    expect(withDetail.querySelectorAll('img')).toHaveLength(2)
    // The hover image is decorative — the primary already describes the garment.
    expect(withDetail.querySelectorAll('img')[1]).toHaveAttribute('alt', '')
  })

  it('never adds a shadow or a lift on hover', () => {
    const { container } = render(<ProductCard product={product()} detailImage={detail} />)
    const html = container.innerHTML
    expect(html).not.toMatch(/hover:shadow/)
    expect(html).not.toMatch(/hover:-translate-y/)
    expect(html).not.toMatch(/hover:scale/)
  })
})

const MID = { slug: 'mid-indigo', name: 'Mid indigo', hex: '#4a6a99' }
const RAW = { slug: 'raw-indigo', name: 'Raw indigo', hex: '#2b3a55' }
const sizes = (labels: string[]) =>
  labels.map((label) => ({ label, system: 'IN' as const, normalized: label.toLowerCase() }))

function newStock(overrides: Partial<ProductSummary> = {}): ProductSummary {
  return product({
    id: 'prd_new',
    title: 'Easyfit jeans',
    listingType: 'new',
    condition: null,
    colorVariants: [
      {
        color: MID,
        sizes: sizes(['W28', 'W30']),
        availability: 'available',
        priceInr: null,
        images: [],
      },
      {
        color: RAW,
        sizes: sizes(['W28', 'W30']),
        availability: 'available',
        priceInr: null,
        images: [],
      },
    ],
    ...overrides,
  })
}

describe('ProductCard: favourites, colours and adding (Kanu, Dec 3)', () => {
  beforeEach(() => {
    act(() => {
      useWishlistStore.setState({ items: [] })
      useCartStore.setState({ items: [] })
      useRestockStore.setState({ requests: {} })
    })
  })

  it('saves to the wishlist from a heart on the photograph, not to the cart', async () => {
    render(<ProductCard product={newStock()} />)
    const heart = screen.getByRole('button', { name: 'Add Easyfit jeans to favourites' })
    await userEvent.click(heart)
    expect(useWishlistStore.getState().items).toEqual(['prd_new'])
    expect(useCartStore.getState().items).toHaveLength(0)
    expect(heart).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows every colourway as a dot to choose from', () => {
    render(<ProductCard product={newStock()} />)
    expect(screen.getByRole('button', { name: 'Mid indigo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Raw indigo' })).toBeInTheDocument()
  })

  it('always reads Add to cart, and asks for a size when one is missing', async () => {
    render(<ProductCard product={newStock()} />)
    expect(screen.queryByText('Pick a colour')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    // Nothing added yet: the first colour is chosen and the sizes open.
    expect(useCartStore.getState().items).toHaveLength(0)
    expect(screen.getByRole('status')).toHaveTextContent('Pick a size')
    await userEvent.click(screen.getByRole('button', { name: 'W30' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    expect(useCartStore.getState().items).toEqual([
      expect.objectContaining({
        productId: 'prd_new',
        colorSlug: 'mid-indigo',
        sizeNormalized: 'w30',
      }),
    ])
  })

  it('adds straight away when there is only one size to have', async () => {
    render(
      <ProductCard
        product={newStock({
          colorVariants: [
            {
              color: MID,
              sizes: sizes(['One size']),
              availability: 'available',
              priceInr: null,
              images: [],
            },
          ],
        })}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    expect(useCartStore.getState().items).toHaveLength(1)
  })

  it('greys out sold-out new stock with an Out of stock plate and keeps the price', () => {
    const { container } = render(<ProductCard product={newStock({ availability: 'sold' })} />)
    expect(screen.getByText('Out of stock')).toBeInTheDocument()
    expect(screen.queryByText('Sold')).toBeNull()
    expect(screen.getByText('₹690')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add to cart' })).toBeNull()
    expect(container.querySelector('img')?.className).toContain('saturate-0')
  })

  it('takes an email from the bell for a back-in-stock note', async () => {
    render(<ProductCard product={newStock({ availability: 'sold' })} />)
    const bell = screen.getByRole('button', {
      name: 'Email me when Easyfit jeans is back in stock',
    })
    expect(screen.getByLabelText('Your email')).not.toBeVisible()
    await userEvent.click(bell)
    expect(bell).toHaveAttribute('aria-expanded', 'true')

    const field = screen.getByLabelText('Your email')
    await userEvent.type(field, 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Notify me' }))
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()

    await userEvent.clear(field)
    await userEvent.type(field, 'kanu@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Notify me' }))
    expect(useRestockStore.getState().requests).toEqual({ prd_new: 'kanu@example.com' })
    expect(screen.getByRole('status')).toHaveTextContent("We'll email you when it's back.")
  })

  it('gives a sold one-of-one no bell: it will not come back', () => {
    render(<ProductCard product={product({ availability: 'sold' })} />)
    expect(screen.getByText('Sold')).toBeInTheDocument()
    expect(screen.queryByText('Out of stock')).toBeNull()
    expect(screen.queryByRole('button', { name: /back in stock/ })).toBeNull()
  })
})

describe('Price', () => {
  it('floors the saving and only shows it when asked', () => {
    render(
      <Price priceInr={6_700} originalRetailInr={10_000} availability="available" showSaving />,
    )
    expect(screen.getByText('33% less')).toBeInTheDocument()
  })

  it('never invents a saving without an original price', () => {
    render(<Price priceInr={6_700} originalRetailInr={null} availability="available" showSaving />)
    expect(screen.queryByText(/less/)).toBeNull()
  })

  it('replaces the whole price with Sold, not a struck-through price', () => {
    const { container } = render(
      <Price priceInr={6_700} originalRetailInr={10_000} availability="sold" />,
    )
    expect(screen.getByText('Sold')).toBeInTheDocument()
    expect(container.querySelector('s')).toBeNull()
  })
})
