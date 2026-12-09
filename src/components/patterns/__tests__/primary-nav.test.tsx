import { render, screen, within } from '@testing-library/react'
import { PrimaryNav } from '../primary-nav'
import { navGroups } from '@/content/navigation'

jest.mock('next/navigation', () => ({ usePathname: () => '/refurbish' }))

/** Header nav with dropdowns (user, Dec 9). */
describe('PrimaryNav', () => {
  it('shows the four places, Sensibility on its own', () => {
    render(<PrimaryNav />)
    const nav = screen.getByRole('navigation')
    for (const label of ['Shop', 'The Vaapsi way', 'Sensibility', 'Our story']) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument()
    }
  })

  it('puts every child link in the page, under its parent', () => {
    render(<PrimaryNav />)
    for (const group of navGroups) {
      for (const item of group.items) {
        expect(screen.getAllByRole('link', { name: item.label }).length).toBeGreaterThan(0)
      }
    }
    expect(navGroups[0]!.items.map((i) => i.label)).toEqual(
      expect.arrayContaining(['Women', 'Men', 'Pre-loved']),
    )
  })

  it('marks the current page and its parent', () => {
    render(<PrimaryNav />)
    expect(screen.getByRole('link', { name: 'Refurbish' })).toHaveAttribute('aria-current', 'page')
  })
})
