import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { FilterSheet } from '../shop/filter-sheet'
import { getProductFacets } from '@/lib/data'

// One object, as the real hook returns: a new one each render loops forever.
const mockParams = new URLSearchParams('size=m')

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => '/pre-loved',
  useSearchParams: () => mockParams,
}))

/** The button said "Show 17 pieces" over a grid of 8: it counted new stock too. */
it('counts only the half of the catalogue the page shows', async () => {
  const fetchMock = jest.fn(async (_url: string) => ({
    ok: true,
    json: async () => ({ total: 8 }),
  }))
  global.fetch = fetchMock as unknown as typeof fetch
  const facets = await getProductFacets('pre_loved')

  render(
    <QueryClientProvider client={new QueryClient()}>
      <FilterSheet facets={facets} listingType="pre_loved" />
    </QueryClientProvider>,
  )
  await userEvent.click(screen.getByRole('button', { name: /filter/i }))

  expect(await screen.findByRole('button', { name: 'Show 8 pieces' })).toBeInTheDocument()
  const asked = new URL(String(fetchMock.mock.calls[0]?.[0]), 'http://localhost')
  expect(asked.searchParams.get('listing')).toBe('pre_loved')
  expect(asked.searchParams.get('size')).toBe('m')
})
