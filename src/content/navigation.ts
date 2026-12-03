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
 * The header's three groups (Dec 2026, agreed with the client): Shop, The
 * Vaapsi way, Story.
 *
 * Every entry opens a page. The header behaves the same from every page, so it
 * never scrolls: on the home page the ring and the section tiles do the
 * scrolling. Pre-loved sits under Shop but is its own page and flow, never
 * mixed into the /shop listing.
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
    label: 'The Vaapsi way',
    href: '/sensibility',
    items: [
      { label: 'Read the label', href: '/read-the-label' },
      { label: 'Think first, buy later', href: '/think-first' },
      { label: 'Refurbish', href: '/refurbish' },
      // Pre-loved is its own flow, not a shop filter (product call, Dec 2026).
      { label: 'Pre-loved', href: '/pre-loved' },
      { label: 'Recycle', href: '/recycle' },
      { label: 'Sensibility in action', href: '/sensibility' },
    ],
  },
  { label: 'Story', href: '/story', items: [] },
]

/**
 * The header's links: flat, one word each, no menus (design, Dec 2026). The
 * groups above still organise the mobile menu.
 */
export const primaryNav: readonly NavItem[] = [
  { label: 'Read', href: '/read-the-label' },
  { label: 'Shop', href: '/shop' },
  { label: 'Refurbish', href: '/refurbish' },
  { label: 'Pre-loved', href: '/pre-loved' },
  { label: 'Recycle', href: '/recycle' },
  { label: 'Sensibility', href: '/sensibility' },
  { label: 'Story', href: '/story' },
]

export const navLabels = {
  skipToContent: 'Skip to content',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  search: 'Search',
  searchPlaceholder: 'Brand, garment, size',
  wishlist: 'Wishlist',
  cart: 'Bag',
  /** Screen-reader text for the cart count. */
  cartCount: (count: number) => `${count} ${count === 1 ? 'item' : 'items'} in your bag`,
  cartEmpty: 'Your bag is empty',
  home: 'Vaapsi home',
  mainNav: 'Main',
  footerNav: 'Footer',
} as const

export const footerNav: readonly { heading: string; items: readonly NavItem[] }[] = [
  {
    heading: 'Shop',
    items: [
      { label: 'New', href: '/shop?sort=newest' },
      { label: 'Women', href: '/shop/women' },
      { label: 'Men', href: '/shop/men' },
      { label: 'Everything', href: '/shop' },
    ],
  },
  {
    heading: 'The Vaapsi way',
    items: [
      { label: 'Read the label', href: '/read-the-label' },
      { label: 'Think first, buy later', href: '/think-first' },
      { label: 'Refurbish', href: '/refurbish' },
      { label: 'Pre-loved', href: '/pre-loved' },
      { label: 'Recycle', href: '/recycle' },
    ],
  },
  {
    heading: 'About',
    items: [
      { label: 'The Vaapsi story', href: '/story' },
      { label: 'Sensibility in action', href: '/sensibility' },
      { label: 'How we authenticate', href: '/authentication' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
    ],
  },
  {
    heading: 'Support',
    items: [
      { label: 'Contact us', href: '/support' },
      { label: 'Shipping', href: '/shipping' },
      { label: 'Returns', href: '/returns' },
      { label: 'Size guide', href: '/size-guide' },
      { label: 'Track an order', href: '/orders' },
    ],
  },
  {
    heading: 'Legal',
    items: [
      { label: 'Terms', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Cookies', href: '/cookies' },
      { label: 'Grievance officer', href: '/grievance' },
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
