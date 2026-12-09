import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { PurchaseReturn } from '../account/purchase-return'
import { ReturnRequest } from '../account/return-request'
import { returnsCopy as copy } from '@/content/returns'
import { returnWindow, timeLeft } from '@/lib/returns'
import { usePieceClaimsStore } from '@/lib/store/piece-claims'
import { useReturnsStore } from '@/lib/store/returns'

expect.extend(toHaveNoViolations)

/** Returns (Kanu, Dec 9): 14 days new, 48 hours pre-loved; defects only. */

beforeAll(() => {
  URL.createObjectURL = jest.fn(() => `blob:${Math.random()}`)
  URL.revokeObjectURL = jest.fn()
})

beforeEach(() => {
  act(() => {
    useReturnsStore.setState({ requests: {} })
    usePieceClaimsStore.setState({ claims: {} })
  })
})

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

describe('returnWindow', () => {
  const now = new Date('2026-12-09T12:00:00Z')
  it('gives new pieces 14 days and pre-loved 48 hours', () => {
    expect(returnWindow('new', '2026-11-26T13:00:00Z', now).open).toBe(true)
    expect(returnWindow('new', '2026-11-25T11:00:00Z', now).open).toBe(false)
    expect(returnWindow('pre_loved', '2026-12-07T13:00:00Z', now).open).toBe(true)
    expect(returnWindow('pre_loved', '2026-12-07T11:00:00Z', now).open).toBe(false)
  })
  it('is closed when there is no delivery date', () => {
    expect(returnWindow('new', undefined, now).open).toBe(false)
  })
  it('says the time left in days, or hours near the end', () => {
    expect(timeLeft(24 * 11 + 3)).toBe('11 days left')
    expect(timeLeft(30)).toBe('30 hours left')
  })
})

describe('PurchaseReturn', () => {
  it('offers "Report a problem" with the time left while the window is open', () => {
    render(<PurchaseReturn lineId="orl_7" listingType="new" deliveredAt={hoursAgo(72)} />)
    const link = screen.getByRole('link', { name: new RegExp(copy.action) })
    expect(link).toHaveAttribute('href', '/account/returns/orl_7')
    expect(link).toHaveTextContent('11 days left')
  })

  it('is gone once the window closes', () => {
    render(<PurchaseReturn lineId="orl_8" listingType="pre_loved" deliveredAt={hoursAgo(50)} />)
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('is gone once the piece has been made your own', () => {
    act(() => usePieceClaimsStore.getState().claim('orl_7', 'customise', 100))
    render(<PurchaseReturn lineId="orl_7" listingType="new" deliveredAt={hoursAgo(72)} />)
    expect(screen.queryByRole('link')).toBeNull()
  })
})

describe('ReturnRequest', () => {
  it('offers only the reasons we accept: no fit option', () => {
    render(<ReturnRequest lineId="orl_7" kind="new" />)
    expect(screen.getByRole('radio', { name: /Manufacturing defect/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Damaged in delivery/ })).toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: /fit|size/i })).toBeNull()
    expect(screen.getByText(copy.notCovered)).toBeInTheDocument()
  })

  it('asks for a reason, a description and photos, then sends for review', async () => {
    const user = userEvent.setup()
    const { container } = render(<ReturnRequest lineId="orl_8" kind="pre_loved" />)
    const submit = screen.getByRole('button', { name: copy.submit })

    await user.click(submit)
    expect(screen.getByRole('alert')).toHaveTextContent(copy.missingReason)
    await user.click(screen.getByRole('radio', { name: /Not as described/ }))
    await user.click(submit)
    expect(screen.getByRole('alert')).toHaveTextContent(copy.missingDetail)
    await user.type(screen.getByLabelText(copy.detailLabel), 'A hole the listing did not show')
    await user.click(submit)
    expect(screen.getByRole('alert')).toHaveTextContent(copy.missingPhotos(2))

    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!
    await user.upload(input, [
      new File(['a'], 'a.jpg', { type: 'image/jpeg' }),
      new File(['b'], 'b.jpg', { type: 'image/jpeg' }),
    ])
    await user.click(submit)

    expect(useReturnsStore.getState().requests.orl_8).toEqual(
      expect.objectContaining({ reason: 'not_as_described', photos: 2 }),
    )
    expect(screen.getByRole('status')).toHaveTextContent(copy.doneTitle)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <ReturnRequest lineId="orl_7" kind="new" />
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
