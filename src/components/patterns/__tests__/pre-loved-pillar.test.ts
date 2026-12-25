import { pillars } from '@/content/brand'

describe('Pre-loved on the home page', () => {
  it('has one button, to the pre-loved store', () => {
    // One button to the store since Dec 9 (branding team); Buy and Sell are there.
    expect(pillars['pre-loved'].section.actions).toEqual([
      { label: 'Pre-loved store', href: '/pre-loved' },
    ])
  })
})
