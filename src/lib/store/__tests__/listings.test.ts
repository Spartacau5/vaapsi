import { daysLeft, liveListingFor, useListingsStore } from '../listings'

const base = {
  orderLineId: 'line_1',
  productSlug: 'denim-jacket',
  title: 'Denim jacket',
  detail: 'Mid indigo · M',
  askingInr: 150_000,
  condition: 'excellent' as const,
  photos: [],
  fallbackImage: '/products/denim-jacket/1-primary.jpg',
}

describe('listings store', () => {
  beforeEach(() => useListingsStore.setState({ listings: [] }))

  it('lists a piece live, one listing per purchase line', () => {
    const { add } = useListingsStore.getState()
    add({ ...base, id: 'a' })
    add({ ...base, id: 'b', askingInr: 120_000 })
    const { listings } = useListingsStore.getState()
    expect(listings).toHaveLength(1)
    expect(liveListingFor(listings, 'line_1')?.askingInr).toBe(120_000)
  })

  it('takes a listing down', () => {
    const { add, withdraw } = useListingsStore.getState()
    add({ ...base, id: 'a' })
    withdraw('a')
    expect(liveListingFor(useListingsStore.getState().listings, 'line_1')).toBeUndefined()
  })
})

describe('daysLeft', () => {
  it('counts down to the 30-day check-in and stops at zero', () => {
    const now = new Date('2026-12-31T00:00:00Z')
    expect(daysLeft('2026-12-21T00:00:00Z', now)).toBe(20)
    expect(daysLeft('2026-10-01T00:00:00Z', now)).toBe(0)
  })
})
