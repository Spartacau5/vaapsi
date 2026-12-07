import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { MakeItYoursRequest } from '../account/make-it-yours-request'
import { PurchaseMakeItYours } from '../account/purchase-make-it-yours'
import { MakeItYoursTeaser, MakeItYoursTerms } from '../product/make-it-yours-card'
import { makeItYourOwn } from '@/content/customise'
import { useMakeItYoursStore } from '@/lib/store/make-it-yours'

expect.extend(toHaveNoViolations)

/**
 * Make it your own, after delivery (Kanu, Dec 3): a card on the product page
 * that is not part of buying, and a request that starts from a purchase.
 */

beforeEach(() => {
  act(() => useMakeItYoursStore.setState({ requests: {} }))
})

const photo = {
  id: 'img_1',
  url: '/products/easyfit-jeans/1-primary.jpg',
  alt: 'Easyfit jeans on a hanger',
  kind: 'primary' as const,
  aspectRatio: 0.75,
}

describe('MakeItYoursTeaser (product page)', () => {
  const teaser = makeItYourOwn.teaser

  it('is one link to the full story, for this piece', () => {
    render(<MakeItYoursTeaser slug="easyfit-jeans" name="Easyfit jeans" photo={photo} looks={[]} />)
    const link = screen.getByRole('link', { name: teaser.linkLabel('Easyfit jeans') })
    expect(link).toHaveAttribute('href', '/make-it-your-own?piece=easyfit-jeans')
  })

  it('says only when and what: no steps, no terms, nothing to buy', () => {
    render(<MakeItYoursTeaser slug="easyfit-jeans" name="Easyfit jeans" photo={photo} looks={[]} />)
    expect(screen.getByText(teaser.tag)).toBeInTheDocument()
    expect(screen.getByText(teaser.title)).toBeInTheDocument()
    for (const step of makeItYourOwn.page.steps) {
      expect(screen.queryByText(step.title)).toBeNull()
    }
    expect(screen.queryByText(makeItYourOwn.terms.summary)).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows this piece made over when the pictures exist', () => {
    render(
      <MakeItYoursTeaser
        slug="easyfit-jeans"
        name="Easyfit jeans"
        photo={photo}
        looks={[
          { idea: 'embroidery', label: 'Hand embroidery', url: '/x/styled-embroidery.webp' },
          { idea: 'patch', label: 'Patch', url: '/x/styled-patch.webp' },
        ]}
      />,
    )
    expect(screen.getByText('Hand embroidery')).toBeInTheDocument()
    expect(screen.getByText('Patch')).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <MakeItYoursTeaser slug="easyfit-jeans" name="Easyfit jeans" photo={photo} looks={[]} />
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('MakeItYoursTerms', () => {
  it('folds the terms away until asked', async () => {
    render(<MakeItYoursTerms />)
    const first = screen.getByText(makeItYourOwn.terms.items[0])
    expect(first).not.toBeVisible()
    await userEvent.click(screen.getByText(makeItYourOwn.terms.summary))
    expect(first).toBeVisible()
  })
})

describe('MakeItYoursRequest', () => {
  const copy = makeItYourOwn.request

  it('asks for an idea first, then the terms, before sending', async () => {
    const user = userEvent.setup()
    render(<MakeItYoursRequest lineId="line_1" />)

    await user.click(screen.getByRole('button', { name: copy.submit }))
    expect(screen.getByRole('alert')).toHaveTextContent(copy.missingIdea)

    await user.click(screen.getByRole('radio', { name: /Hand embroidery/ }))
    await user.click(screen.getByRole('button', { name: copy.submit }))
    expect(screen.getByRole('alert')).toHaveTextContent(copy.missingAgree)
    expect(useMakeItYoursStore.getState().requests).toEqual({})
  })

  it('sends the request and says what happens next', async () => {
    const user = userEvent.setup()
    render(<MakeItYoursRequest lineId="line_1" />)

    await user.click(screen.getByRole('radio', { name: /Your initials/ }))
    await user.type(screen.getByLabelText(copy.detailLabel), 'AK inside the cuff')
    await user.click(screen.getByRole('radio', { name: /By post/ }))
    await user.click(screen.getByRole('checkbox', { name: copy.agree }))
    await user.click(screen.getByRole('button', { name: copy.submit }))

    expect(useMakeItYoursStore.getState().requests.line_1).toEqual(
      expect.objectContaining({
        idea: 'initials',
        detail: 'AK inside the cuff',
        mode: 'post',
        photoName: null,
      }),
    )
    expect(screen.getByRole('status')).toHaveTextContent(copy.doneTitle)
  })
})

describe('PurchaseMakeItYours (Your purchases)', () => {
  it('links into the request for that purchase', () => {
    render(<PurchaseMakeItYours lineId="line_9" />)
    expect(screen.getByRole('link', { name: /Make it your own/ })).toHaveAttribute(
      'href',
      '/account/customise/line_9',
    )
  })

  it('shows the request in progress once sent, never a second link', () => {
    act(() =>
      useMakeItYoursStore.setState({
        requests: {
          line_9: { idea: 'patch', detail: '', mode: 'local', photoName: null, at: '2026-12-06' },
        },
      }),
    )
    render(<PurchaseMakeItYours lineId="line_9" />)
    expect(screen.getByText(makeItYourOwn.purchases.requested)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Make it your own/ })).toBeNull()
  })
})
