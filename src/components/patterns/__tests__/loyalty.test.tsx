import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { PointsHub } from '../account/points-hub'
import { EducationFund } from '../brand/education-fund'
import { PointsRedeem } from '../checkout/points-redeem'
import { FUND, loyalty, MY_VAAPSI_ID, STARTING_CIRCLE } from '@/content/loyalty'
import { poolFrom, spendable, useCircleStore, usePool } from '@/lib/store/circle'
import { usePointsStore } from '@/lib/store/points'

expect.extend(toHaveNoViolations)

/**
 * Vaapsi Points (Kanu, Dec 3; user, Dec 6): a shared pool with your circle,
 * spent in blocks of 50 at checkout (own points first), given to the education
 * fund, and reported on the Sensibility page.
 */

function resetStores() {
  act(() => {
    usePointsStore.setState({ entries: [] })
    useCircleStore.setState({
      members: STARTING_CIRCLE.approved.map((id) => ({ id, status: 'approved' as const })),
      incoming: [...STARTING_CIRCLE.incoming],
      drawn: {},
    })
  })
}

const earn = (points: number) =>
  act(() =>
    usePointsStore
      .getState()
      .add({ reason: 'refurbish', points, status: 'credited', note: 'Denim shirt' }),
  )

beforeEach(resetStores)

describe('the shared pool', () => {
  it('adds approved members’ points to yours, and leaves pending ones out', () => {
    earn(100)
    const { members, drawn } = useCircleStore.getState()
    const pool = poolFrom(usePointsStore.getState().entries, members, drawn)
    expect(pool).toMatchObject({ own: 100, circle: 140, total: 240 })

    act(() => {
      useCircleStore.getState().request('VP-RIA-7733')
    })
    const after = useCircleStore.getState()
    expect(poolFrom(usePointsStore.getState().entries, after.members, after.drawn).total).toBe(240)
  })

  it('spends your own points first, then the circle’s', () => {
    earn(100)
    const { result } = renderHook(() => usePool())
    act(() => result.current.spend(150, 'redeem', 'Order VP-DEMO-1'))

    expect(usePointsStore.getState().entries[0]).toMatchObject({
      reason: 'redeem',
      points: -100,
      fromCircle: 50,
    })
    expect(useCircleStore.getState().drawn['VP-ARJUN-2210']).toBe(50)
    expect(result.current.total).toBe(90)
  })

  it('only ever spends whole blocks of 50, within the order', () => {
    expect(spendable(240, 1000, 50)).toBe(200)
    expect(spendable(240, 120, 50)).toBe(100)
    expect(spendable(40, 1000, 50)).toBe(0)
  })
})

describe('PointsHub', () => {
  it('shows your Vaapsi ID and the circle’s total', () => {
    render(<PointsHub />)
    expect(screen.getByText(MY_VAAPSI_ID)).toBeInTheDocument()
    expect(screen.getAllByText('140').length).toBeGreaterThan(0)
  })

  it('adds someone by ID as pending, and refuses unknown or own IDs', async () => {
    const user = userEvent.setup()
    render(<PointsHub />)
    const field = screen.getByLabelText(loyalty.circle.addLabel)
    const send = screen.getByRole('button', { name: loyalty.circle.addAction })

    await user.type(field, 'VP-NOBODY-0000')
    await user.click(send)
    expect(screen.getByRole('alert')).toHaveTextContent(loyalty.circle.errors.unknown)

    await user.clear(field)
    await user.type(field, MY_VAAPSI_ID)
    await user.click(send)
    expect(screen.getByRole('alert')).toHaveTextContent(loyalty.circle.errors.self)

    await user.clear(field)
    await user.type(field, 'vp-ria-7733')
    await user.click(send)
    expect(screen.getByText(loyalty.circle.added('Ria Sethi'))).toBeInTheDocument()
    expect(screen.getByText(loyalty.circle.pending)).toBeInTheDocument()
  })

  it('approves someone who asked to join, and their points join the pool', async () => {
    const user = userEvent.setup()
    render(<PointsHub />)
    await user.click(screen.getByRole('button', { name: loyalty.circle.accept }))
    // Arjun 140 + Kabir 60.
    expect(screen.getAllByText('200').length).toBeGreaterThan(0)
  })

  it('gives points to the Education Project in blocks of 50', async () => {
    const user = userEvent.setup()
    render(<PointsHub />)
    await user.click(screen.getByRole('button', { name: loyalty.donate.action(50) }))
    expect(screen.getByText(loyalty.donate.done(50))).toBeInTheDocument()
    expect(usePointsStore.getState().entries[0]).toMatchObject({
      reason: 'donate',
      fromCircle: 50,
    })
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <PointsHub />
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('PointsRedeem (checkout)', () => {
  it('steps in blocks of 50 and stops at the most the order allows', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const { rerender } = render(
      <PointsRedeem available={240} max={100} value={0} onChange={onChange} />,
    )
    await user.click(screen.getByRole('button', { name: loyalty.checkout.more }))
    expect(onChange).toHaveBeenLastCalledWith(50)

    rerender(<PointsRedeem available={240} max={100} value={100} onChange={onChange} />)
    expect(screen.getByRole('button', { name: loyalty.checkout.more })).toBeDisabled()
    expect(screen.getByText(loyalty.checkout.using(100))).toBeInTheDocument()
  })

  it('explains, rather than offering a stepper, when there is too little', () => {
    render(<PointsRedeem available={30} max={0} value={0} onChange={jest.fn()} />)
    expect(screen.getByText(loyalty.checkout.tooFew(50), { exact: false })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: loyalty.checkout.more })).toBeNull()
  })
})

describe('EducationFund (Sensibility)', () => {
  it('reports the fund, and adds what you gave', () => {
    act(() =>
      usePointsStore
        .getState()
        .add({ reason: 'donate', points: 0, fromCircle: 100, status: 'credited', note: '' }),
    )
    render(<EducationFund />)
    expect(screen.getByText((FUND.pointsDonated + 100).toLocaleString('en-IN'))).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('100 from you')
  })
})
