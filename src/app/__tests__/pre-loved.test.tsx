import { axe, toHaveNoViolations } from 'jest-axe'
import { render, screen, within } from '@testing-library/react'
import PreLovedPage from '../pre-loved/page'
import { preLoved } from '@/content/pre-loved'
import { navGroups } from '@/content/navigation'
import { conditionCopy } from '@/content/product'

expect.extend(toHaveNoViolations)

/**
 * The listing is an async server component with its own tests, and React's test
 * renderer cannot render one synchronously — it takes the worker down rather
 * than failing. Stubbed so these tests stay about the page's own argument: the
 * pitch, the four steps, the intake rules and the honest CTA.
 */
jest.mock('@/components/patterns/shop/shop-view', () => ({
  ShopView: ({ title }: { title: string }) => <h2>{title}</h2>,
}))

/**
 * The seller entry point.
 *
 * The assertions worth having here are not "the copy is on the page" — they are
 * the two things that would quietly go wrong. First, that the page keeps saying
 * seller accounts do not exist yet, because the failure mode is someone
 * replacing the honest note with a disabled form and shipping a page that looks
 * finished. Second, that the nav item and the route stay pointed at each other.
 */

describe('PreLovedPage', () => {
  /**
   * An async server component, so it is awaited and the resulting element is
   * rendered. `renderPage` exists so the await is in one place — six tests each
   * doing it by hand is six chances to forget.
   */
  async function renderPage() {
    // The page is synchronous now; the listing inside it is a separate async
    // component that these tests do not render. What is asserted here is the
    // page's own argument — the pitch, the steps, the honest CTA.
    return render(PreLovedPage({ searchParams: {} }))
  }

  it('is reachable from the header nav, under Shop', () => {
    // Under Shop since Dec 9 (user): a child in the Shop dropdown.
    const shop = navGroups.find((group) => group.href === '/shop')
    const item = shop?.items.find((i) => i.href === '/pre-loved')
    expect(item?.label).toBe(preLoved.eyebrow)
  })

  it('leads with what the page is for, as the h1', async () => {
    await renderPage()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(preLoved.title)
  })

  it('never fakes a sign-in', async () => {
    await renderPage()
    // No credential fields anywhere. The grid below has bag buttons, so this
    // checks for the shape of a sign-in form rather than for buttons in general.
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByLabelText(/email|password|phone/i)).toBeNull()
    expect(document.querySelector('form')).toBeNull()
  })

  it('buys on this page and sells from the pieces you can sell', async () => {
    await renderPage()
    // Buy scrolls to the stock below (green scrolls); Sell opens a page.
    expect(screen.getByRole('link', { name: preLoved.cta.buy })).toHaveAttribute('href', '#buy')
    expect(document.getElementById('buy')).not.toBeNull()
    // Sell lists only delivered pieces (Kanu, Dec 3), not every purchase.
    expect(screen.getByRole('link', { name: preLoved.cta.sell })).toHaveAttribute('href', '/sell')
  })

  it('numbers the selling steps in order, as an ordered list', async () => {
    await renderPage()
    // An <ol>, because the order carries meaning — this is a sequence.
    const ordered = document.querySelector('ol')
    expect(ordered).not.toBeNull()
    expect(within(ordered as HTMLElement).getAllByRole('listitem')).toHaveLength(
      preLoved.how.steps.length,
    )
    for (const step of preLoved.how.steps) {
      expect(screen.getByRole('heading', { name: step.verb })).toBeInTheDocument()
    }
  })

  it('gives a reason beside everything it declines', async () => {
    await renderPage()
    for (const clause of preLoved.accepts.no) {
      expect(screen.getByText(clause)).toBeInTheDocument()
    }
  })

  it('gives the pre-loved listing a heading of its own', async () => {
    await renderPage()
    // Which garments appear, and that condition filters live here rather than
    // on the New listing, are `ShopView`'s and the adapter's tests.
    expect(screen.getByRole('heading', { name: preLoved.grid.title })).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<main>{PreLovedPage({ searchParams: {} })}</main>)
    expect(await axe(container)).toHaveNoViolations()
  })
})
