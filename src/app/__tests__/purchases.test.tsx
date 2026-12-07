import { act, render, screen, within } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'
import PurchasesPage from '../account/purchases/page'
import { accountCopy } from '@/content/account'
import { listOrders } from '@/lib/data'
import { useListingsStore } from '@/lib/store/listings'

expect.extend(toHaveNoViolations)

/**
 * Your purchases, as a place to sell from (Kanu, Dec 3): no status or
 * "Pre-loved" badges, "Sell" rather than "Sell this back", and Sell right under
 * the price.
 */

const copy = accountCopy.purchases

/** A delivered piece that is not already being sold. */
async function firstSellableLine() {
  const orders = await listOrders()
  return orders
    .filter((o) => o.status === 'delivered')
    .flatMap((o) => o.lines)
    .find((l) => l.resaleRequestId === null)!
}

async function renderPage() {
  render(await PurchasesPage())
}

beforeEach(() => {
  act(() => useListingsStore.setState({ listings: [] }))
})

describe('PurchasesPage', () => {
  it('puts no status or Pre-loved badge on the photographs', async () => {
    await renderPage()
    for (const status of Object.values(copy.statuses)) {
      expect(screen.queryByText(status, { selector: 'span' })).toBeNull()
    }
    expect(screen.queryByText('Pre-loved', { selector: 'span' })).toBeNull()
  })

  it('says "Sell", never "Sell this back", and links into the sell flow', async () => {
    await renderPage()
    expect(screen.queryByText(/sell this back/i)).toBeNull()
    const line = await firstSellableLine()
    const sell = screen.getByRole('link', { name: copy.sellActionLabel(line.product.title) })
    expect(sell).toHaveTextContent(copy.sellAction)
    expect(sell).toHaveAttribute('href', `/account/sell/${line.id}`)
  })

  it('sits Sell beside the price, not at the foot of the card', async () => {
    await renderPage()
    const line = await firstSellableLine()
    const sell = screen.getByRole('link', { name: copy.sellActionLabel(line.product.title) })
    // Same small column as the price.
    expect(within(sell.parentElement!).getByText(/₹/)).toBeInTheDocument()
  })

  it('offers no Sell on a piece still on its way, and says when it can', async () => {
    await renderPage()
    expect(screen.getAllByText(copy.arrivingNote).length).toBeGreaterThan(0)
    const orders = await listOrders()
    const onItsWay = orders.find((o) => o.status === 'dispatched')!.lines[0]!
    expect(
      screen.queryByRole('link', { name: copy.sellActionLabel(onItsWay.product.title) }),
    ).toBeNull()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(await PurchasesPage())
    expect(await axe(container)).toHaveNoViolations()
  })
})
