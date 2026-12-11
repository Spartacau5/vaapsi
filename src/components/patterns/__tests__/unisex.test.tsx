import { axe, toHaveNoViolations } from 'jest-axe'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProductCard } from '../product-card'
import { AddToBag } from '../product/add-to-bag'
import { ColorPicker } from '../product/color-picker'
import { SizeGuide } from '../product/size-guide'
import { productCard, productPage } from '@/content/product'
import { chartsFor } from '@/content/size-guide'
import { delivery } from '@/content/delivery'
import { getProduct, getProductFacets, listProducts, resolveCart } from '@/lib/data'
import type { Product } from '@/lib/types'
import { useCartStore } from '@/lib/store/cart'

expect.extend(toHaveNoViolations)

/** A unisex piece: listed under both, labelled, and sold in both ladders. */

let overshirt: Product

beforeAll(async () => {
  overshirt = (await getProduct('denim-overshirt'))!
})
beforeEach(() => useCartStore.setState({ items: [] }))

const page = () =>
  render(
    <>
      <ColorPicker
        productId={overshirt.id}
        variants={overshirt.colorVariants}
        priceInr={overshirt.priceInr}
      />
      <AddToBag productId={overshirt.id} availability="available" oneOfOne={false} hasChoice />
    </>,
  )

it('is listed under both women and men', async () => {
  for (const gender of ['women', 'men'] as const) {
    const { items } = await listProducts({ filters: { genders: [gender] }, limit: 100 })
    expect(items.map((item) => item.slug)).toContain('denim-overshirt')
  }
})

it('says "Unisex" on the photograph, and only on unisex clothing', async () => {
  const { items } = await listProducts({ limit: 100 })
  const card = (slug: string) => items.find((item) => item.slug === slug)!
  const { unmount } = render(<ProductCard product={card('denim-overshirt')} />)
  expect(screen.getByText(productCard.unisex)).toBeInTheDocument()
  unmount()
  render(<ProductCard product={card('denim-jacket')} />)
  expect(screen.queryByText(productCard.unisex)).not.toBeInTheDocument()
})

it("offers women's and men's sizes, and bags the one picked", async () => {
  const user = userEvent.setup()
  const { container } = page()
  const { women, men } = productPage.colorPicker.fit
  expect(screen.getByText(women)).toBeInTheDocument()
  expect(screen.getByText(men)).toBeInTheDocument()
  const sizes = screen.getByRole('group', { name: productPage.colorPicker.sizeLabel })
  expect(within(sizes).getAllByRole('button')).toHaveLength(10)
  expect(await axe(container)).toHaveNoViolations()

  // No size yet: it asks, rather than bagging something unspecified.
  await user.click(screen.getByRole('button', { name: delivery.bag.add }))
  expect(screen.getByRole('status')).toHaveTextContent(productPage.colorPicker.pickSize)
  expect(useCartStore.getState().items).toHaveLength(0)

  await user.click(screen.getByRole('button', { name: "Men's M" }))
  expect(screen.getByRole('button', { name: "Women's M" })).toHaveAttribute('aria-pressed', 'false')
  await user.click(screen.getByRole('button', { name: delivery.bag.add }))

  const cart = await resolveCart(useCartStore.getState().items)
  expect(cart.lines[0]!.selection?.sizeLabel).toBe("Men's M")
})

it('shows both charts in the size guide', async () => {
  const user = userEvent.setup()
  render(<SizeGuide chartIds={chartsFor(overshirt)} />)
  await user.click(screen.getByRole('button', { name: 'Size guide' }))
  expect(screen.getByRole('heading', { name: 'Womenswear' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Menswear' })).toBeInTheDocument()
})

it('does not add its ladders to the size filter twice', async () => {
  const { sizes } = await getProductFacets('new')
  expect(sizes.map((size) => size.label).filter((label) => label === 'M')).toHaveLength(1)
  expect(sizes.some((size) => size.value.startsWith('women_'))).toBe(false)
})
