import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { PriceStep, SellFlow, SellingRules } from '../account/sell-flow'
import { BuyerProtection } from '../pre-loved/buyer-protection'
import {
  accountCopy,
  RESALE_COMMISSION_PERCENT,
  RESALE_SHIPPING_INR,
  resalePayout,
} from '@/content/account'
import { preLoved } from '@/content/pre-loved'
import { assessResale, getOrderLine, listResaleShots } from '@/lib/data'
import { formatInr } from '@/lib/format/currency'
import type { ResaleAssessment } from '@/lib/types'

expect.extend(toHaveNoViolations)

/**
 * Pre-loved selling rules (Kanu, Dec 3; 10% fee from Dec 9, 50/50 shipping):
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
  it('takes the 10% fee and the seller’s half of shipping', () => {
    expect(RESALE_COMMISSION_PERCENT).toBe(10)
    // ₹2,000: fee ₹200, half of ₹120 shipping ₹60, so ₹1,740.
    expect(resalePayout(200_000)).toEqual({
      feeInr: 20_000,
      shippingInr: RESALE_SHIPPING_INR / 2,
      payoutInr: 174_000,
    })
  })

  it('never pays out less than nothing', () => {
    expect(resalePayout(1_000).payoutInr).toBe(0)
  })
})

describe('PriceStep', () => {
  it('breaks the payout down: price, fee, half of shipping, what you receive', () => {
    renderPrice()
    expect(screen.getByText(copy.breakdown.fee(10))).toBeInTheDocument()
    expect(screen.getByText(copy.breakdown.shipping)).toBeInTheDocument()
    expect(screen.getByText(formatInr(174_000))).toBeInTheDocument()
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

  it('offers payment to the bank, as Vaapsi Points, or half of each', async () => {
    const user = userEvent.setup()
    const props = renderPrice()
    await user.click(screen.getByRole('radio', { name: /As Vaapsi Points/ }))
    expect(props.onPayoutMethod).toHaveBeenCalledWith('points')
    await user.click(screen.getByRole('radio', { name: /Half and half/ }))
    expect(props.onPayoutMethod).toHaveBeenCalledWith('split')
  })
})

describe('SellingRules', () => {
  const items = accountCopy.sell.rules.items(10, 7)

  it('agrees only once all four rules are ticked, then folds', async () => {
    const user = userEvent.setup()
    const onAgreedChange = jest.fn()
    render(<SellingRules onAgreedChange={onAgreedChange} />)
    expect(screen.getAllByRole('checkbox')).toHaveLength(4)

    for (const item of items.slice(0, 3)) {
      await user.click(screen.getByRole('checkbox', { name: item }))
    }
    expect(onAgreedChange).not.toHaveBeenCalled()

    await user.click(screen.getByRole('checkbox', { name: items[3] }))
    expect(onAgreedChange).toHaveBeenLastCalledWith(true)
    expect(screen.getByText(items[0]!)).not.toBeVisible()
  })

  it('locks again when a rule is unticked', async () => {
    const user = userEvent.setup()
    const onAgreedChange = jest.fn()
    render(<SellingRules onAgreedChange={onAgreedChange} />)
    for (const item of items) await user.click(screen.getByRole('checkbox', { name: item }))
    await user.click(
      screen.getByRole('button', { name: new RegExp(accountCopy.sell.rules.agreed) }),
    )
    await user.click(screen.getByRole('checkbox', { name: items[0] }))
    expect(onAgreedChange).toHaveBeenLastCalledWith(false)
  })
})

describe('SellFlow', () => {
  it('keeps photo uploads off until the rules are agreed', async () => {
    const shots = await listResaleShots()
    const found = await getOrderLine('orl_1')
    const props = { line: found!.line, shots, onAssess: jest.fn(), onSubmit: jest.fn() }
    const { container, rerender } = render(<SellFlow {...props} locked />)
    const uploads = () => [...container.querySelectorAll<HTMLInputElement>('input[type=file]')]
    expect(uploads().every((input) => input.disabled)).toBe(true)
    expect(screen.getByText(accountCopy.sell.rules.locked)).toBeInTheDocument()

    rerender(<SellFlow {...props} locked={false} />)
    expect(uploads().some((input) => input.disabled)).toBe(false)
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
