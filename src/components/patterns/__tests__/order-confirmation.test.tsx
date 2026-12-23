import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { OrderConfirmation } from '../checkout/order-confirmation'
import { recycleRequestCopy } from '@/content/brand'
import { checkout } from '@/content/checkout'
import { useLastOrderStore, type PlacedOrder } from '@/lib/store/last-order'
import { usePointsStore } from '@/lib/store/points'

expect.extend(toHaveNoViolations)

/** The confirmation page and its recycling bag (user, Dec 10). */

const order: Omit<PlacedOrder, 'pickup'> = {
  reference: 'VP-DEMO-1234',
  items: [
    {
      id: 'l1',
      title: 'Denim Shirt',
      detail: 'Mid indigo · M',
      image: '/products/denim-shirt/1-primary.jpg',
      priceInr: 280_000,
      preLoved: false,
    },
  ],
  totalInr: 289_900,
  paymentLabel: 'Card',
  arrival: 'Wed 16 – Fri 18 Dec',
  donatedPoints: 0,
}
const copy = recycleRequestCopy.withOrder

beforeEach(() => {
  useLastOrderStore.setState({ order: null })
  usePointsStore.setState({ entries: [] })
})

it('shows the order just placed', async () => {
  useLastOrderStore.getState().place(order)
  const { container } = render(
    <main>
      <OrderConfirmation />
    </main>,
  )
  expect(screen.getByText('VP-DEMO-1234')).toBeInTheDocument()
  expect(screen.getByText('Denim Shirt')).toBeInTheDocument()
  expect(await axe(container)).toHaveNoViolations()
})

it('says so when there is no order', () => {
  render(<OrderConfirmation />)
  expect(screen.getByText(checkout.placed.noneTitle)).toBeInTheDocument()
})

it('adds a bag of old clothes to the delivery, up to 3 kg', async () => {
  const user = userEvent.setup()
  useLastOrderStore.getState().place(order)
  render(<OrderConfirmation />)
  await user.click(screen.getByRole('button', { name: copy.start }))
  expect(screen.getByRole('button', { name: copy.submit })).toBeDisabled()

  const more = screen.getByRole('button', { name: 'More: Jacket or coat' })
  await user.click(more)
  expect(screen.getByText(copy.weight(0.5, 3))).toBeInTheDocument()
  for (let i = 0; i < 5; i++) await user.click(more)
  expect(more).toBeDisabled()
  expect(screen.getByText(copy.full(3))).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: copy.submit }))
  expect(screen.getByText(copy.doneTitle)).toBeInTheDocument()
  expect(useLastOrderStore.getState().order?.pickup).toEqual({ pieces: 6, points: 30 })
  expect(usePointsStore.getState().entries[0]).toMatchObject({ points: 30, status: 'pending' })
})

it('saves nothing from a preview', async () => {
  const user = userEvent.setup()
  render(<OrderConfirmation preview={{ ...order, pickup: null }} />)
  await user.click(screen.getByRole('button', { name: copy.start }))
  await user.click(screen.getByRole('button', { name: 'More: Shirt' }))
  await user.click(screen.getByRole('button', { name: copy.submit }))
  expect(screen.getByText(copy.doneTitle)).toBeInTheDocument()
  expect(usePointsStore.getState().entries).toHaveLength(0)
})

it('sends a pre-loved-only order to a separate pickup', () => {
  useLastOrderStore.getState().place({ ...order, items: [{ ...order.items[0]!, preLoved: true }] })
  render(<OrderConfirmation />)
  expect(screen.getByRole('link', { name: recycleRequestCopy.nudge.action })).toHaveAttribute(
    'href',
    '/recycle/request',
  )
})

it('gives both dates when new and pre-loved arrive apart', () => {
  useLastOrderStore.getState().place({ ...order, preLovedArrival: 'Mon 28 – Wed 30 Dec' })
  render(<OrderConfirmation />)
  expect(screen.getByText('It arrives in separate parcels')).toBeInTheDocument()
  expect(screen.getByText(checkout.split.preLovedPieces)).toBeInTheDocument()
  expect(screen.getByText('Mon 28 – Wed 30 Dec')).toBeInTheDocument()
})
