/**
 * Header and footer structure. Routes live beside their labels so a nav item
 * cannot drift out of sync with where it points.
 */

export type NavItem = {
  label: string
  href: string
  /** Match the pathname exactly rather than by prefix. For "/" only. */
  exact?: boolean
}

/**
 * The site's structure (nav consolidation, Dec 2026): four places, the same in
 * the header, the phone menu and the footer.
 *
 * - **Shop**: new stock, by who it is for.
 * - **Pre-loved**: its own shop and flow (buy, sell), never mixed into /shop.
 * - **The Vaapsi way**: the ways on one page (/the-vaapsi-way#…), plus Make
 *   it your own.
 * - **Our story**: the story, Sensibility in action, the education fund.
 *
 * The header is these four words; the phone menu adds their children.
 */
export type NavGroup = NavItem & { items: readonly NavItem[] }

export const navGroups: readonly NavGroup[] = [
  {
    label: 'Shop',
    href: '/shop',
    items: [
      { label: 'New arrivals', href: '/shop?sort=newest' },
      { label: 'Women', href: '/shop/women' },
      { label: 'Men', href: '/shop/men' },
      { label: 'Accessories', href: '/shop/accessories' },
    ],
  },
  {
    label: 'Pre-loved',
    href: '/pre-loved',
    items: [
      { label: 'Buy pre-loved', href: '/pre-loved#buy' },
      { label: 'Sell a piece', href: '/sell' },
    ],
  },
  {
    label: 'The Vaapsi way',
    href: '/the-vaapsi-way',
    items: [
      { label: 'Read the label', href: '/the-vaapsi-way#read-the-label' },
      { label: 'Think first, buy later', href: '/the-vaapsi-way#think-first' },
      { label: 'Refurbish', href: '/the-vaapsi-way#refurbish' },
      { label: 'Recycle', href: '/the-vaapsi-way#recycle' },
      { label: 'Make it your own', href: '/make-it-your-own' },
    ],
  },
  {
    label: 'Our story',
    href: '/story',
    items: [
      { label: 'Sensibility in action', href: '/story#sensibility' },
      { label: 'The education fund', href: '/story#fund' },
    ],
  },
]

/** The header's links: the four groups, one or two words each, no menus. */
export const primaryNav: readonly NavItem[] = navGroups.map(({ label, href }) => ({
  label,
  href,
}))

export const navLabels = {
  skipToContent: 'Skip to content',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  search: 'Search',
  searchPlaceholder: 'Brand, garment, size',
  wishlist: 'Favourites',
  cart: 'Bag',
  /** Screen-reader text for the cart count. */
  cartCount: (count: number) => `${count} ${count === 1 ? 'item' : 'items'} in your bag`,
  cartEmpty: 'Your bag is empty',
  home: 'Vaapsi home',
  mainNav: 'Main',
  footerNav: 'Footer',
} as const

/**
 * Three groups and the legal row (which the footer renders on its own, in the
 * bottom bar). Was five groups and 23 links.
 */
export const footerNav: readonly { heading: string; items: readonly NavItem[] }[] = [
  {
    heading: 'Shop',
    items: [
      { label: 'New', href: '/shop?sort=newest' },
      { label: 'Women', href: '/shop/women' },
      { label: 'Men', href: '/shop/men' },
      { label: 'Pre-loved', href: '/pre-loved' },
    ],
  },
  {
    heading: 'Vaapsi',
    items: [
      { label: 'The Vaapsi way', href: '/the-vaapsi-way' },
      { label: 'Make it your own', href: '/make-it-your-own' },
      { label: 'Vaapsi Points', href: '/account/points' },
      { label: 'Our story', href: '/story' },
    ],
  },
  {
    heading: 'Help',
    items: [
      { label: 'Help & contact', href: '/help' },
      { label: 'Delivery & returns', href: '/delivery-returns' },
      { label: 'Size guide', href: '/size-guide' },
      { label: 'Track an order', href: '/orders' },
    ],
  },
  {
    heading: 'Legal',
    items: [
      { label: 'Terms', href: '/terms' },
      { label: 'Privacy & cookies', href: '/privacy' },
      { label: 'Grievance officer', href: '/help#grievance' },
    ],
  },
]

/**
 * India-specific footer marks.
 *
 * The GST line is a placeholder: who invoices, and therefore what the price
 * includes, depends on the merchant-of-record model (PRD open question #6). It
 * is stated here so the space exists and the omission is visible, rather than
 * being discovered at checkout.
 */
export const footerMeta = {
  country: 'India',
  currency: 'INR ₹',
  currencyNote: 'All prices in Indian rupees',
  gstNote: 'Prices include GST where applicable. Tax invoice issued with every order.',
  gstNoteIsPlaceholder: true,
  paymentMarks: ['UPI', 'Razorpay', 'PayU', 'Net banking', 'Cards'],
  copyright: (year: number) => `© ${year} Vaapsi. A BTR Global brand.`,
} as const
