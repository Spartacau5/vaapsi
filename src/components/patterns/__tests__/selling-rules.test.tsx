import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { PriceStep, SellingRules } from '../account/sell-flow'
import { BuyerProtection } from '../pre-loved/buyer-protection'
import {
  accountCopy,
  RESALE_COMMISSION_PERCENT,
  RESALE_SHIPPING_INR,
  resalePayout,
} from '@/content/account'
import { preLoved } from '@/content/pre-loved'
import { assessResale, listResaleShots } from '@/lib/data'
import { formatInr } from '@/lib/format/currency'
import type { ResaleAssessment } from '@/lib/types'

expect.extend(toHaveNoViolations)

/**
 * Pre-loved selling rules (Kanu, Dec 3; 15% fee and 50/50 shipping, Dec 6):
 * the fee and shipping in the payout, bank or points, three confirmations
 * before listing, and buyer protection on the product page.
 */

const copy = accountCopy.sell.price

let assessment: ResaleAssessment
beforeAll(async () => {
  const shots = await listResaleShots()
  assessment = await assessResale({
    orderLineId: 'orl_1',
    shotIds: shots.map((s) => s.id),
  })
})

function renderPrice(overrides: Partial<React.ComponentProps<typeof PriceStep>> = {}) {
  const props: React.ComponentProps<typeof PriceStep> = {
    assessment,
    asking: 200_000,
    onAsking: jest.fn(),
    payoutMethod: 'bank',
    onPayoutMethod: jest.fn(),
    busy: false,
    onBack: jest.fn(),
    onSubmit: jest.fn(),
    ...overrides,
  }
  render(<PriceStep {...props} />)
  return props
}

describe('resalePayout', () => {
  it('takes the 15% fee and the seller’s half of shipping', () => {
    expect(RESALE_COMMISSION_PERCENT).toBe(15)
    // ₹2,000: fee ₹300, half of ₹120 shipping ₹60, so ₹1,640.
    expect(resalePayout(200_000)).toEqual({
      feeInr: 30_000,
      shippingInr: RESALE_SHIPPING_INR / 2,
      payoutInr: 164_000,
    })
  })

  it('never pays out less than nothing', () => {
    expect(resalePayout(1_000).payoutInr).toBe(0)
  })
})

describe('PriceStep', () => {
  it('breaks the payout down: price, fee, half of shipping, what you receive', () => {
    renderPrice()
    expect(screen.getByText(copy.breakdown.fee(15))).toBeInTheDocument()
    expect(screen.getByText(copy.breakdown.shipping)).toBeInTheDocument()
    expect(screen.getByText(formatInr(164_000))).toBeInTheDocument()
  })

  it('keeps List off until all three confirmations are ticked', async () => {
    const user = userEvent.setup()
    const props = renderPrice()
    const list = screen.getByRole('button', { name: copy.submit })
    expect(list).toBeDisabled()
    expect(screen.getByText(copy.checksMissing)).toBeInTheDocument()

    for (const check of copy.checks) {
      await user.click(screen.getByRole('checkbox', { name: check.label }))
    }
    expect(list).toBeEnabled()
    await user.click(list)
    expect(props.onSubmit).toHaveBeenCalled()
  })

  it('offers payment to the bank or as Vaapsi Points', async () => {
    const user = userEvent.setup()
    const props = renderPrice()
    await user.click(screen.getByRole('radio', { name: /As Vaapsi Points/ }))
    expect(props.onPayoutMethod).toHaveBeenCalledWith('points')
  })
})

describe('SellingRules', () => {
  it('states the fee, shipping split and payout before anything else', () => {
    render(<SellingRules />)
    for (const item of accountCopy.sell.rules.items(15, 7)) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
  })
})

describe('BuyerProtection', () => {
  it('tells the buyer what the seller confirmed, the shipping share and GST', async () => {
    const { container } = render(
      <main>
        <BuyerProtection />
      </main>,
    )
    expect(screen.getByText(preLoved.protection.heading)).toBeInTheDocument()
    expect(
      screen.getByText(preLoved.protection.shipping(formatInr(RESALE_SHIPPING_INR / 2))),
    ).toBeInTheDocument()
    expect(screen.getByText(preLoved.protection.gst)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
