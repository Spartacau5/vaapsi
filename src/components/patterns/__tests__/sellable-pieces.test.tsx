import { act, render, screen } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'
import { SellablePieces } from '../pre-loved/sellable-pieces'
import { preLoved } from '@/content/pre-loved'
import { pillars } from '@/content/brand'
import { useListingsStore } from '@/lib/store/listings'

expect.extend(toHaveNoViolations)

/**
 * Sell (Kanu, Dec 3): only what can be sold, one way in, no second "buy or
 * sell?" question.
 */

const pieces = [
  {
    lineId: 'orl_1',
    title: 'Denim shirt',
    detail: 'Mid indigo · M',
    image: '/a.jpg',
    imageAlt: 'Denim shirt',
  },
  {
    lineId: 'orl_2',
    title: 'Easyfit jeans',
    detail: 'Mid indigo · W30',
    image: '/b.jpg',
    imageAlt: 'Easyfit jeans',
  },
]

beforeEach(() => {
  act(() => useListingsStore.setState({ listings: [] }))
})

describe('SellablePieces', () => {
  it('offers Sell on each piece, straight into the sell flow', () => {
    render(<SellablePieces pieces={pieces} />)
    expect(
      screen.getByRole('link', { name: preLoved.sellPicker.actionLabel('Denim shirt') }),
    ).toHaveAttribute('href', '/account/sell/orl_1')
    expect(
      screen.getByRole('link', { name: preLoved.sellPicker.actionLabel('Easyfit jeans') }),
    ).toHaveAttribute('href', '/account/sell/orl_2')
  })

  it('shows no order statuses or badges', () => {
    render(<SellablePieces pieces={pieces} />)
    for (const word of ['Delivered', 'On its way', 'Pre-loved', 'Being sold']) {
      expect(screen.queryByText(word)).toBeNull()
    }
  })

  it('leaves out a piece already listed from this device', () => {
    act(() =>
      useListingsStore.setState({
        listings: [
          {
            id: 'lst_1',
            orderLineId: 'orl_1',
            status: 'live',
          } as never,
        ],
      }),
    )
    render(<SellablePieces pieces={pieces} />)
    expect(screen.queryByText('Denim shirt')).toBeNull()
    expect(screen.getByText('Easyfit jeans')).toBeInTheDocument()
  })

  it('says so plainly when there is nothing to sell', () => {
    render(<SellablePieces pieces={[]} />)
    expect(screen.getByText(preLoved.sellPicker.empty)).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <SellablePieces pieces={pieces} />
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Pre-loved on the home page', () => {
  it('has one button, to the pre-loved store', () => {
    // One button to the store since Dec 9 (branding team); Buy and Sell are there.
    expect(pillars['pre-loved'].section.actions).toEqual([
      { label: 'Go to the pre-loved store', href: '/pre-loved' },
    ])
  })
})
