import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { FundDonation } from '../checkout/fund-donation'
import { PromoCode } from '../checkout/promo-code'
import { EducationFund } from '../brand/education-fund'
import { checkout } from '@/content/checkout'
import { FUND, fundCopy, loyalty } from '@/content/loyalty'

expect.extend(toHaveNoViolations)

/** Checkout additions (Dec 9): a gift to the education fund, a promo code. */

describe('FundDonation', () => {
  const copy = loyalty.checkoutDonate

  it('gives points by default, in steps of 10, and links to the fund', async () => {
    const user = userEvent.setup()
    const onAmount = jest.fn()
    render(
      <FundDonation
        pointsAvailable={120}
        mode="points"
        onMode={jest.fn()}
        amount={0}
        onAmount={onAmount}
      />,
    )
    expect(screen.getByRole('radio', { name: copy.points })).toHaveAttribute('aria-checked', 'true')
    await user.click(screen.getByRole('button', { name: copy.more }))
    expect(onAmount).toHaveBeenCalledWith(10)
    expect(screen.getByRole('link', { name: new RegExp(copy.learnMore) })).toHaveAttribute(
      'href',
      '/sensibility#fund',
    )
  })

  it('offers rupees when there are no points to give', () => {
    render(
      <FundDonation
        pointsAvailable={0}
        mode="rupees"
        onMode={jest.fn()}
        amount={0}
        onAmount={jest.fn()}
      />,
    )
    expect(screen.getByRole('radio', { name: copy.points })).toBeDisabled()
    expect(screen.getByText(copy.noPoints)).toBeInTheDocument()
  })

  it('never gives more points than there are', async () => {
    const user = userEvent.setup()
    const onAmount = jest.fn()
    render(
      <FundDonation
        pointsAvailable={15}
        mode="points"
        onMode={jest.fn()}
        amount={10}
        onAmount={onAmount}
      />,
    )
    expect(screen.getByRole('button', { name: copy.more })).toBeDisabled()
    await user.clear(screen.getByLabelText(copy.amountLabel('points')))
    await user.type(screen.getByLabelText(copy.amountLabel('points')), '99')
    expect(onAmount).toHaveBeenLastCalledWith(15)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <FundDonation
          pointsAvailable={50}
          mode="points"
          onMode={jest.fn()}
          amount={0}
          onAmount={jest.fn()}
        />
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('PromoCode', () => {
  const copy = checkout.promo

  it('is folded until asked, then says when a code is not valid', async () => {
    const user = userEvent.setup()
    const onApply = jest.fn()
    render(<PromoCode applied={null} onApply={onApply} />)
    await user.click(screen.getByRole('button', { name: new RegExp(copy.toggle) }))
    await user.type(screen.getByLabelText(copy.label), 'NOPE')
    await user.click(screen.getByRole('button', { name: copy.apply }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(onApply).not.toHaveBeenCalled()
  })

  it('applies a valid code, and can remove it', async () => {
    const user = userEvent.setup()
    const onApply = jest.fn()
    const { rerender } = render(<PromoCode applied={null} onApply={onApply} />)
    await user.click(screen.getByRole('button', { name: new RegExp(copy.toggle) }))
    await user.type(screen.getByLabelText(copy.label), 'vaapsi10')
    await user.click(screen.getByRole('button', { name: copy.apply }))
    const applied = onApply.mock.calls[0][0]
    expect(applied).toEqual(expect.objectContaining({ ok: true, code: 'VAAPSI10' }))

    rerender(<PromoCode applied={applied} onApply={onApply} />)
    await user.click(screen.getByRole('button', { name: copy.remove('VAAPSI10') }))
    expect(onApply).toHaveBeenLastCalledWith(null)
  })
})

describe('EducationFund', () => {
  it('names its partner openly, with real students and schools', () => {
    render(<EducationFund />)
    expect(screen.getByText(FUND.partners[0].name)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Visit SDC Foundation/ })).toHaveAttribute(
      'href',
      'https://www.sdcuk.in/',
    )
    expect(screen.getByText('1,000')).toBeInTheDocument()
    expect(screen.getByText(fundCopy.students)).toBeInTheDocument()
    expect(screen.queryByText(/laptop/i)).toBeNull()
  })
})
