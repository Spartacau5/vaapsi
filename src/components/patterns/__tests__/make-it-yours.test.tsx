import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { MakeItYoursRequest } from '../account/make-it-yours-request'
import { PurchaseMakeItYours } from '../account/purchase-make-it-yours'
import { MakeItYoursTeaser } from '../product/make-it-yours-card'
import { makeItYourOwn, MAKE_IT_YOURS_POINTS } from '@/content/customise'
import { useMakeItYoursStore } from '@/lib/store/make-it-yours'
import { usePieceClaimsStore } from '@/lib/store/piece-claims'
import { usePointsStore } from '@/lib/store/points'

expect.extend(toHaveNoViolations)

/**
 * Make it your own (Kanu, Dec 9): do it yourself, show us a photo and the
 * receipt, get 100 points at once. One claim per piece, shared with refurbish.
 */

beforeAll(() => {
  // jsdom has no object URLs.
  URL.createObjectURL = jest.fn(() => 'blob:preview')
  URL.revokeObjectURL = jest.fn()
})

beforeEach(() => {
  act(() => {
    useMakeItYoursStore.setState({ submissions: {} })
    usePieceClaimsStore.setState({ claims: {} })
    usePointsStore.setState({ entries: [] })
  })
})

const photo = {
  id: 'img_1',
  url: '/products/easyfit-jeans/1-primary.jpg',
  alt: 'Easyfit jeans on a hanger',
  kind: 'primary' as const,
  aspectRatio: 0.75,
}

const file = (name: string) => new File(['x'], name, { type: 'image/jpeg' })

describe('MakeItYoursTeaser (product page)', () => {
  const teaser = makeItYourOwn.teaser

  it('is one link to the full story, for this piece', () => {
    render(<MakeItYoursTeaser slug="easyfit-jeans" name="Easyfit jeans" photo={photo} />)
    const link = screen.getByRole('link', { name: teaser.linkLabel('Easyfit jeans') })
    expect(link).toHaveAttribute('href', '/make-it-your-own?piece=easyfit-jeans')
  })

  it('says only when and what: no steps, nothing to buy', () => {
    render(<MakeItYoursTeaser slug="easyfit-jeans" name="Easyfit jeans" photo={photo} />)
    expect(screen.getByText(teaser.tag)).toBeInTheDocument()
    expect(screen.getByText(teaser.title)).toBeInTheDocument()
    for (const step of makeItYourOwn.page.steps) {
      expect(screen.queryByText(step.title)).toBeNull()
    }
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <MakeItYoursTeaser slug="easyfit-jeans" name="Easyfit jeans" photo={photo} />
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('MakeItYoursRequest', () => {
  const copy = makeItYourOwn.request

  it('asks for what was done, a photo and the receipt, in that order', async () => {
    const user = userEvent.setup()
    render(<MakeItYoursRequest lineId="line_1" pieceName="Easyfit jeans" />)

    await user.click(screen.getByRole('button', { name: copy.submit }))
    expect(screen.getByRole('alert')).toHaveTextContent(copy.missingIdea)

    await user.click(screen.getByRole('radio', { name: /Hand embroidery/ }))
    await user.click(screen.getByRole('button', { name: copy.submit }))
    expect(screen.getByRole('alert')).toHaveTextContent(copy.missingPhoto)

    await user.upload(screen.getByLabelText(new RegExp(copy.photoLabel)), file('piece.jpg'))
    await user.click(screen.getByRole('button', { name: copy.submit }))
    expect(screen.getByRole('alert')).toHaveTextContent(copy.missingReceipt)

    expect(useMakeItYoursStore.getState().submissions).toEqual({})
    expect(usePointsStore.getState().entries).toEqual([])
  })

  it('credits 100 points at once and claims the piece', async () => {
    const user = userEvent.setup()
    render(<MakeItYoursRequest lineId="line_1" pieceName="Easyfit jeans" />)

    await user.click(screen.getByRole('radio', { name: /Patch/ }))
    await user.upload(screen.getByLabelText(new RegExp(copy.photoLabel)), file('piece.jpg'))
    await user.upload(screen.getByLabelText(new RegExp(copy.receiptLabel)), file('bill.jpg'))
    await user.click(screen.getByRole('button', { name: copy.submit }))

    expect(useMakeItYoursStore.getState().submissions.line_1).toEqual(
      expect.objectContaining({ idea: 'patch', photoName: 'piece.jpg', receiptName: 'bill.jpg' }),
    )
    expect(usePointsStore.getState().entries[0]).toEqual(
      expect.objectContaining({
        reason: 'customise',
        points: MAKE_IT_YOURS_POINTS,
        status: 'credited',
      }),
    )
    expect(usePieceClaimsStore.getState().claims.line_1?.kind).toBe('customise')
    expect(screen.getByRole('status')).toHaveTextContent(copy.doneTitle)
  })

  it('will not take a piece that already earned points for a repair', () => {
    act(() => usePieceClaimsStore.getState().claim('line_1', 'refurbish', 100))
    render(<MakeItYoursRequest lineId="line_1" pieceName="Easyfit jeans" />)
    expect(screen.getByRole('status')).toHaveTextContent(copy.claimedTitle)
    expect(screen.queryByRole('button', { name: copy.submit })).toBeNull()
  })
})

describe('PurchaseMakeItYours (Your purchases)', () => {
  it('links into the submission for that purchase', () => {
    render(<PurchaseMakeItYours lineId="line_9" />)
    expect(screen.getByRole('link', { name: /Make it your own/ })).toHaveAttribute(
      'href',
      '/account/customise/line_9',
    )
  })

  it('says the points are earned once claimed, never a second link', () => {
    act(() => usePieceClaimsStore.getState().claim('line_9', 'customise', 100))
    render(<PurchaseMakeItYours lineId="line_9" />)
    expect(screen.getByText(makeItYourOwn.purchases.earned)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Make it your own/ })).toBeNull()
  })

  it('says so when a repair already earned the points', () => {
    act(() => usePieceClaimsStore.getState().claim('line_9', 'refurbish', 100))
    render(<PurchaseMakeItYours lineId="line_9" />)
    expect(screen.getByText(makeItYourOwn.purchases.claimedByRepair)).toBeInTheDocument()
  })
})
