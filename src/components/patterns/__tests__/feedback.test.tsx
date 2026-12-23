import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { OrderRating } from '../feedback/order-rating'
import { PurchaseRating } from '../feedback/purchase-rating'
import { SaleReasonStep } from '../feedback/sale-reason-step'
import { feedbackCopy as copy } from '@/content/feedback'
import { useFeedbackStore } from '@/lib/store/feedback'

expect.extend(toHaveNoViolations)

/** Ratings on purchases, after checkout and while selling (user, Dec 22). */

beforeEach(() => {
  act(() => useFeedbackStore.setState({ purchases: {}, orders: {}, sales: {}, dismissed: [] }))
})

const stars = (group: string, n: number) =>
  within(screen.getByRole('radiogroup', { name: group })).getByRole('radio', {
    name: copy.stars(n),
  })

describe('PurchaseRating', () => {
  const name = 'Narmada Jumpsuit'

  it('opens with the tapped star filled in, and saves the comment', async () => {
    const user = userEvent.setup()
    render(<PurchaseRating lineId="orl_7" name={name} />)
    await user.click(screen.getByRole('button', { name: copy.purchase.starLabel(name, 4) }))

    expect(screen.getByRole('dialog', { name: copy.purchase.title })).toBeInTheDocument()
    expect(stars(copy.overall, 4)).toBeChecked()
    await user.type(screen.getByLabelText(copy.purchase.commentLabel), ' Lovely denim ')
    await user.click(screen.getByRole('button', { name: copy.submit }))

    expect(useFeedbackStore.getState().purchases.orl_7).toMatchObject({
      overall: 4,
      comment: 'Lovely denim',
    })
    expect(screen.getByRole('status')).toHaveTextContent(copy.purchase.thanksTitle)
    expect(screen.getByRole('button', { name: copy.done })).toHaveFocus()
  })

  it('can be edited, starting from what was given', async () => {
    const user = userEvent.setup()
    act(() =>
      useFeedbackStore.getState().ratePurchase('orl_7', { overall: 3, comment: 'Runs small' }),
    )
    render(<PurchaseRating lineId="orl_7" name={name} />)
    await user.click(screen.getByRole('button', { name: copy.purchase.editLabel(name) }))
    expect(stars(copy.overall, 3)).toBeChecked()
    expect(screen.getByLabelText(copy.purchase.commentLabel)).toHaveValue('Runs small')
  })

  it('saves nothing when closed', async () => {
    const user = userEvent.setup()
    render(<PurchaseRating lineId="orl_7" name={name} />)
    await user.click(screen.getByRole('button', { name: copy.purchase.starLabel(name, 2) }))
    await user.click(screen.getByRole('button', { name: copy.close }))
    expect(useFeedbackStore.getState().purchases).toEqual({})
  })

  it('has no accessibility violations when open', async () => {
    const user = userEvent.setup()
    const { baseElement } = render(
      <main>
        <PurchaseRating lineId="orl_7" name={name} />
      </main>,
    )
    await user.click(screen.getByRole('button', { name: copy.purchase.starLabel(name, 4) }))
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })
})

describe('OrderRating', () => {
  const find = () => screen.findByRole('dialog', { name: copy.order.title }, { timeout: 2000 })

  it('thanks the shopper, needs stars, and saves against the order', async () => {
    const user = userEvent.setup()
    render(<OrderRating reference="VP-1" />)
    await find()
    const send = screen.getByRole('button', { name: copy.submit })
    expect(send).toBeDisabled()
    await user.click(stars(copy.overall, 5))
    await user.click(send)
    expect(useFeedbackStore.getState().orders['VP-1']).toMatchObject({ overall: 5 })
  })

  it('asks once: closing it is remembered', async () => {
    const user = userEvent.setup()
    render(<OrderRating reference="VP-1" />)
    await find()
    await user.click(screen.getByRole('button', { name: copy.order.skip }))
    expect(useFeedbackStore.getState().dismissed).toEqual(['VP-1'])
    expect(useFeedbackStore.getState().orders).toEqual({})
  })

  it('saves nothing from a preview', async () => {
    const user = userEvent.setup()
    render(<OrderRating reference="VP-1" dryRun />)
    await find()
    await user.click(stars(copy.overall, 5))
    await user.click(screen.getByRole('button', { name: copy.submit }))
    await user.click(screen.getByRole('button', { name: copy.done }))
    expect(useFeedbackStore.getState()).toMatchObject({ orders: {}, dismissed: [] })
  })
})

describe('SaleReasonStep', () => {
  function renderStep() {
    const onContinue = jest.fn()
    const view = render(
      <main>
        <SaleReasonStep lineId="orl_7" busy={false} onBack={jest.fn()} onContinue={onContinue} />
      </main>,
    )
    return { onContinue, ...view }
  }

  it('needs a rating and a reason, then saves both', async () => {
    const user = userEvent.setup()
    const { onContinue, container } = renderStep()
    const next = screen.getByRole('button', { name: copy.sale.submit })
    await user.click(stars(copy.overall, 4))
    expect(next).toBeDisabled()
    await user.click(screen.getByRole('checkbox', { name: 'It does not fit' }))
    await user.click(screen.getByRole('checkbox', { name: 'Too small' }))
    await user.click(next)

    expect(onContinue).toHaveBeenCalled()
    const state = useFeedbackStore.getState()
    expect(state.purchases.orl_7).toMatchObject({ overall: 4 })
    expect(state.sales.orl_7).toMatchObject({ reasons: ['fit'], problems: ['too_small'] })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('asks what was wrong only when something was', async () => {
    const user = userEvent.setup()
    renderStep()
    await user.click(screen.getByRole('checkbox', { name: 'Making space' }))
    await user.click(stars(copy.overall, 5))
    expect(screen.queryByText(copy.sale.problemsHeading)).toBeNull()
    await user.click(stars(copy.overall, 2))
    expect(screen.getByText(copy.sale.problemsHeading)).toBeInTheDocument()
  })
})
