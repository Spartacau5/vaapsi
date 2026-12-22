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
 * The site's structure (Kanu and the branding team, Dec 9; user, Dec 10): five places, the
 * same in the header, the phone menu and the footer.
 *
 * - **Shop**: new stock by who it is for, and Pre-loved (its own shop and flow,
 *   still never mixed into /shop's grid).
 * - **The Vaapsi way**: the ways, each on its own page, plus Loyalty. Not Make
 *   it your own: it and Refurbish are either/or, so the menu shows Refurbish
 *   and Make it your own is offered on each product page (Kanu, Dec 16).
 * - **Sensibility**: its own place, because it is the word Vaapsi uses instead
 *   of "sustainability" and should stand out. With responsible sourcing and the
 *   education fund.
 * - **Our story**: the story and working with us.
 * - **Help & contact**: a plain link.
 *
 * The header shows the five words, each opening its children on hover or
 * focus; the phone menu lists the children under each.
 */
export type NavGroup = NavItem & { items: readonly NavItem[] }

export const navGroups: readonly NavGroup[] = [
  {
    label: 'Shop',
    href: '/shop',
    items: [
      { label: 'New', href: '/shop?sort=newest' },
      { label: 'Women', href: '/shop/women' },
      { label: 'Men', href: '/shop/men' },
      { label: 'Accessories', href: '/shop/accessories' },
      { label: 'Pre-loved', href: '/pre-loved' },
    ],
  },
  {
    label: 'The Vaapsi way',
    href: '/the-vaapsi-way',
    items: [
      { label: 'Read the label', href: '/read-the-label' },
      { label: 'Think first, buy later', href: '/think-first' },
      { label: 'Refurbish', href: '/refurbish' },
      { label: 'Recycle', href: '/recycle' },
      { label: 'Loyalty', href: '/account/points' },
    ],
  },
  {
    label: 'Sensibility',
    href: '/sensibility',
    items: [
      { label: 'Sensibility in action', href: '/sensibility' },
      { label: 'Product', href: '/sensibility#product' },
      { label: 'People', href: '/sensibility#people' },
      { label: 'Planet', href: '/sensibility#planet' },
      { label: 'Education fund', href: '/sensibility#fund' },
    ],
  },
  {
    label: 'Our story',
    href: '/story',
    items: [
      { label: 'The Vaapsi story', href: '/story' },
      { label: 'Work with us', href: '/story#work-with-us' },
    ],
  },
  { label: 'Help & contact', href: '/help', items: [] },
]

/** The header's top-level links. Their children open as dropdowns. */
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
 * Four groups and the legal row (which the footer renders on its own, in the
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
      { label: 'Sensibility', href: '/sensibility' },
      { label: 'Loyalty', href: '/account/points' },
      { label: 'Our story', href: '/story' },
    ],
  },
  {
    heading: 'Help',
    items: [
      { label: 'Contact us', href: '/help' },
      { label: 'Size guide', href: '/size-guide' },
      { label: 'Track an order', href: '/orders' },
    ],
  },
  {
    heading: 'Policies',
    items: [
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Delivery & returns', href: '/delivery-returns' },
    ],
  },
  {
    heading: 'Legal',
    items: [
      { label: 'Terms', href: '/terms' },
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
  gstNote:
    'New pieces include GST; pre-loved pieces have GST added at checkout. Tax invoice issued with every order.',
  gstNoteIsPlaceholder: true,
  paymentMarks: ['UPI', 'Razorpay', 'PayU', 'Net banking', 'Cards'],
  copyright: (year: number) => `© ${year} Vaapsi`,
  site: { label: 'www.vaapsi.com', href: 'https://www.vaapsi.com' },
} as const
