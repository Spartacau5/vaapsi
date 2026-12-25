import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders as render } from '@/test-utils'
import { CheckoutView } from '../checkout/checkout-view'
import { checkout } from '@/content/checkout'
import { loyalty, PAISE_PER_POINT, POINT_STEP } from '@/content/loyalty'
import { resolveCart } from '@/lib/data'
import { products } from '@/lib/data/fixtures/products'
import { formatInr } from '@/lib/format/currency'
import { useCartStore } from '@/lib/store/cart'

/** Which delivery a bag is offered (user, Dec 22): pre-loved is Standard only. */

jest.mock('next/navigation', () => ({
  usePathname: () => '/checkout',
  useRouter: () => ({ push: jest.fn() }),
}))

const PRE_LOVED = products.find((p) => p.slug === 'tapti-straight-leg-jean')!
const NEW = products.find((p) => p.listingType === 'new')!

function seed(...ids: string[]) {
  useCartStore.setState({
    items: ids.map((productId) => ({ productId, addedAt: '2026-12-22T00:00:00.000Z' })),
    hydrated: true,
  })
}

beforeEach(() => {
  global.fetch = jest.fn(async (_url: unknown, init?: RequestInit) => {
    const { items } = JSON.parse(String(init?.body)) as {
      items: { productId: string; addedAt: string }[]
    }
    const cart = await resolveCart(items)
    return { ok: true, json: async () => cart } as Response
  }) as unknown as typeof fetch
})

const { delivery } = checkout
const tiers = () => screen.queryAllByRole('radio', { name: /^(Now|Wow)/ })

describe('Checkout delivery', () => {
  it('offers pre-loved only Standard', async () => {
    seed(PRE_LOVED.id)
    render(<CheckoutView />)
    expect(await screen.findByText(delivery.preLoved.label)).toBeInTheDocument()
    expect(tiers()).toHaveLength(0)
    expect(screen.queryByText(delivery.chooseHeading)).toBeNull()
  })

  it('offers new pieces Now and Wow, not Standard', async () => {
    seed(NEW.id)
    render(<CheckoutView />)
    expect(await screen.findByText(delivery.chooseHeading)).toBeInTheDocument()
    expect(tiers()).toHaveLength(2)
    expect(screen.queryByText(delivery.preLoved.label)).toBeNull()
  })

  it('splits a mixed bag, and saves on the new pieces only', async () => {
    const user = userEvent.setup()
    seed(NEW.id, PRE_LOVED.id)
    render(<CheckoutView />)
    const fresh = within(await screen.findByRole('region', { name: checkout.split.newPieces }))
    const used = within(screen.getByRole('region', { name: checkout.split.preLovedPieces }))

    // Each piece, and each piece's options, in its own card only.
    expect(fresh.getByText(NEW.title)).toBeInTheDocument()
    expect(fresh.queryByText(PRE_LOVED.title)).toBeNull()
    expect(fresh.getAllByRole('radio')).toHaveLength(2)
    expect(fresh.getByText(loyalty.checkout.short)).toBeInTheDocument()
    expect(used.getByText(PRE_LOVED.title)).toBeInTheDocument()
    expect(used.getByText(delivery.preLoved.label)).toBeInTheDocument()
    expect(used.queryByRole('radio')).toBeNull()
    // Its only button is the preview of the piece.
    expect(used.getAllByRole('button')).toHaveLength(1)

    await user.click(screen.getByRole('radio', { name: /^Wow/ }))
    const saving = formatInr(Math.floor(NEW.priceInr / 10))
    expect(screen.getByText(delivery.saves(saving))).toBeInTheDocument()
    expect(fresh.getByText(`− ${saving}`)).toBeInTheDocument()
    expect(used.queryByText(/−/)).toBeNull()
  })
})

/** A piece can be looked at again without leaving checkout (user, Dec 24). */
describe('Checkout preview', () => {
  it('shows the details of a pre-loved piece, with nothing to buy', async () => {
    const resolve = global.fetch
    global.fetch = jest.fn(async (url: unknown, init?: RequestInit) =>
      String(url) === `/api/products/${PRE_LOVED.slug}`
        ? ({ ok: true, json: async () => PRE_LOVED } as Response)
        : resolve(url as string, init),
    ) as unknown as typeof fetch
    const user = userEvent.setup()
    seed(NEW.id, PRE_LOVED.id)
    render(<CheckoutView />)
    const trigger = await screen.findByRole('button', {
      name: new RegExp(`^Preview ${PRE_LOVED.title}`),
    })
    await user.click(trigger)

    const dialog = within(
      screen.getByRole('dialog', { name: checkout.preview.label(PRE_LOVED.title) }),
    )
    expect(await dialog.findByText('Measurements')).toBeInTheDocument()
    expect(dialog.getAllByRole('img')).toHaveLength(PRE_LOVED.images.length)
    expect(dialog.queryByRole('button', { name: /add|bag|cart/i })).toBeNull()

    await user.click(dialog.getByRole('button', { name: checkout.preview.close }))
    expect(trigger).toHaveFocus()
  })
})

/** Points pay for new pieces only (user, Dec 22). */
describe('Checkout points', () => {
  it('are not offered on a pre-loved bag', async () => {
    seed(PRE_LOVED.id)
    render(<CheckoutView />)
    expect(await screen.findByText(delivery.preLoved.label)).toBeInTheDocument()
    expect(screen.queryByText(loyalty.checkout.heading)).toBeNull()
  })

  it('are capped at the price of the new pieces in a mixed bag', async () => {
    const cheap = { ...NEW, priceInr: POINT_STEP * PAISE_PER_POINT }
    global.fetch = jest.fn(async (_url: unknown, init?: RequestInit) => {
      const { items } = JSON.parse(String(init?.body)) as {
        items: { productId: string; addedAt: string }[]
      }
      const cart = await resolveCart(items)
      const lines = cart.lines.map((line) =>
        line.product.listingType === 'new' ? { ...line, priceAtAddInr: cheap.priceInr } : line,
      )
      return { ok: true, json: async () => ({ ...cart, lines }) } as Response
    }) as unknown as typeof fetch
    const user = userEvent.setup()
    seed(NEW.id, PRE_LOVED.id)
    render(<CheckoutView />)
    expect(await screen.findByText(loyalty.checkout.short)).toBeInTheDocument()
    const add = screen.getByRole('button', { name: loyalty.checkout.more })
    await user.click(add)
    // One block covers the new piece; none may spill onto the pre-loved one.
    expect(add).toBeDisabled()
  })
})
