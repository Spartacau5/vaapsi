import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { RecycleRequest } from '../brand/recycle-request'
import { POINTS, recycleRequestCopy as copy } from '@/content/brand'
import { usePointsStore } from '@/lib/store/points'

expect.extend(toHaveNoViolations)

/**
 * Book a pickup (Kanu, Dec 3): points in a column of their own, when the
 * pickup happens said up front and chosen, and the total as a points stamp.
 */

beforeEach(() => {
  act(() => usePointsStore.setState({ entries: [] }))
})

describe('RecycleRequest', () => {
  it('lists the points per item in their own column', () => {
    render(<RecycleRequest />)
    const table = screen.getByRole('table')
    expect(
      within(table).getByRole('columnheader', { name: copy.columns.points }),
    ).toBeInTheDocument()
    const shirt = POINTS.recycleItems.find((i) => i.id === 'shirt')!
    const row = within(table).getByRole('row', { name: new RegExp(shirt.label) })
    expect(within(row).getByText(copy.pointsEach(shirt.points))).toBeInTheDocument()
  })

  it('says when the pickup happens, before anything is filled in', () => {
    render(<RecycleRequest />)
    expect(screen.getByText(copy.timing)).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: new RegExp(copy.when[0].label) })).toBeChecked()
  })

  it('opened from checkout, collects with the next delivery by default', () => {
    render(<RecycleRequest fromCheckout />)
    expect(screen.getByRole('radio', { name: new RegExp(copy.when[1].label) })).toBeChecked()
    expect(screen.getByText(copy.fromCheckout)).toBeInTheDocument()
  })

  it('stamps the running total as items are added', async () => {
    const user = userEvent.setup()
    render(<RecycleRequest />)
    expect(screen.getByRole('img', { name: 'Earn 0 Vaapsi Points' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'More: Jacket or coat' }))
    await user.click(screen.getByRole('button', { name: 'More: Shirt' }))
    expect(screen.getByRole('img', { name: 'Earn 8 Vaapsi Points' })).toBeInTheDocument()
  })

  it('stops adding once the pickup is worth 30 points (Kanu, Dec 9)', async () => {
    const user = userEvent.setup()
    render(<RecycleRequest />)
    const jacket = screen.getByRole('button', { name: 'More: Jacket or coat' })
    for (let i = 0; i < 6; i++) await user.click(jacket) // 6 × 5 = 30
    expect(jacket).toBeDisabled()
    expect(screen.getByRole('button', { name: 'More: T-shirt or top' })).toBeDisabled()
    // Taking one away frees the buttons again.
    await user.click(screen.getByRole('button', { name: 'Fewer: Jacket or coat' }))
    expect(jacket).toBeEnabled()
  })

  it('books the pickup with points pending, and says when', async () => {
    const user = userEvent.setup()
    render(<RecycleRequest />)
    await user.click(screen.getByRole('button', { name: 'More: Dress' }))
    await user.click(screen.getByRole('radio', { name: new RegExp(copy.when[1].label) }))
    await user.type(screen.getByLabelText(copy.addressHeading), '12 MG Road, Bengaluru 560001')
    await user.click(screen.getByRole('button', { name: copy.submit }))

    expect(usePointsStore.getState().entries).toEqual([
      expect.objectContaining({ reason: 'recycle', points: 4, status: 'pending' }),
    ])
    expect(screen.getByRole('status')).toHaveTextContent(copy.doneWhen['next-order'])
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <RecycleRequest />
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
