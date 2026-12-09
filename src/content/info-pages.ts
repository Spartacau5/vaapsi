/**
 * The quiet pages: help and legal. Five of them since the nav consolidation
 * (Dec 2026), down from twelve:
 *
 * - help: Contact us + the grievance officer (was /support, /grievance)
 * - delivery-returns: Shipping + Returns (was /shipping, /returns)
 * - size-guide
 * - terms
 * - privacy: Privacy + Cookies (was /privacy, /cookies)
 *
 * Grading and authentication moved to the pre-loved page; careers and press to
 * Our story. The old addresses redirect (next.config.mjs). They render
 * through `src/app/[slug]/page.tsx`.
 *
 * ⚠️ PLACEHOLDER COPY. Everything here is a starting draft for the brand and
 * legal teams. The legal pages in particular (terms, privacy, cookies,
 * grievance) must be replaced with reviewed text before launch, and anything
 * in [square brackets] is a value nobody has confirmed yet.
 */

export type InfoSection = {
  title: string
  body: readonly string[]
  /** An anchor, for sections an old address redirects to. */
  id?: string
}

export type InfoPage = {
  /** Small label above the title. Also groups the pages in the side list. */
  kicker: 'Help' | 'Legal'
  title: string
  lede: string
  sections: readonly InfoSection[]
  actions?: readonly { label: string; href: string }[]
  /** A rendered extra under the copy: the size charts. */
  extra?: 'size-charts'
}

export const infoPages = {
  help: {
    kicker: 'Help',
    title: 'Help & contact',
    lede: 'Real people, in India, during working hours. Tell us your order reference and we will pick it up from there.',
    sections: [
      {
        title: 'Write to us',
        body: [
          'Email [support@vaapsi.example] with your order reference. We reply within one working day.',
        ],
      },
      {
        title: 'Call or WhatsApp',
        body: ['[+91 00000 00000], Monday to Saturday, 10am to 7pm IST.'],
      },
      {
        title: 'Before you write',
        body: [
          'Most questions about delivery, returns and sizing are answered on those pages. Selling something? Start from your purchases.',
        ],
      },
      {
        id: 'grievance',
        title: 'Grievance officer',
        body: [
          'If something has gone wrong and support has not put it right, you can escalate to our grievance officer.',
          'Name: [to be appointed]. Email: [grievance@vaapsi.example]. Address: [registered office].',
          'We acknowledge complaints within 48 hours and resolve them within one month.',
        ],
      },
    ],
    actions: [
      { label: 'Your purchases', href: '/account/purchases' },
      { label: 'Delivery & returns', href: '/delivery-returns' },
    ],
  },
  'delivery-returns': {
    kicker: 'Help',
    title: 'Delivery & returns',
    lede: 'We ship across India in plastic-free packaging. Changed your mind? Send it back within [14] days of delivery, unworn, with its tag.',
    sections: [
      {
        id: 'delivery',
        title: 'How long delivery takes',
        body: [
          'Metro cities: [2 to 4] working days. Everywhere else: [4 to 7] working days. Check your pincode on any product page for a date.',
        ],
      },
      {
        title: 'What it costs',
        body: ['[Delivery charges to be confirmed by operations.]'],
      },
      {
        title: 'Packaging',
        body: [
          'Recycled card and paper tape. Keep the box: it is the one you use to send a piece back for recycling.',
        ],
      },
      {
        id: 'returns',
        title: 'Returning a new piece',
        body: [
          'Within 14 days of delivery, if it has a manufacturing defect or was damaged in delivery. We cannot take returns for fit or a change of mind, so please check the size guide before you buy.',
          'Go to Your purchases and choose "Report a problem" on the piece. Tell us what is wrong and add photos. We reply within 2 working days; if we can take it back, we collect from your door and refund your original payment method once it reaches us.',
        ],
      },
      {
        title: 'Returning a pre-loved piece',
        body: [
          'Pre-loved pieces are sold as described and photographed, and covered by buyer protection. If what arrives is not what the listing said, or it was damaged in delivery, report it from Your purchases within 48 hours for a full refund.',
        ],
      },
      {
        title: 'Pieces you have made your own',
        body: ['Once a piece has earned Make it your own points, it can no longer be returned.'],
      },
    ],
    actions: [{ label: 'Your purchases', href: '/account/purchases' }],
  },
  'size-guide': {
    kicker: 'Help',
    title: 'Size guide',
    lede: 'Body measurements in centimetres. Measure yourself rather than going by the size you usually take.',
    sections: [],
    extra: 'size-charts',
  },
  terms: {
    kicker: 'Legal',
    title: 'Terms of use',
    lede: 'The rules for using this site and buying from it.',
    sections: [
      {
        title: 'Draft',
        body: [
          '[Terms of use to be supplied by legal counsel. This page is a placeholder and is not a binding agreement.]',
        ],
      },
    ],
  },
  privacy: {
    kicker: 'Legal',
    title: 'Privacy & cookies',
    lede: 'What we collect, why, and what you can ask us to do with it.',
    sections: [
      {
        title: 'Draft',
        body: [
          '[Privacy policy to be supplied by legal counsel, in line with the Digital Personal Data Protection Act, 2023. This page is a placeholder.]',
        ],
      },
      {
        id: 'cookies',
        title: 'Cookies and your device',
        body: [
          'This site keeps your bag, favourites, points and listings on your device so they are there when you come back.',
          '[Cookie policy to be supplied by legal counsel.]',
        ],
      },
    ],
  },
} as const satisfies Record<string, InfoPage>

export type InfoSlug = keyof typeof infoPages

export const INFO_SLUGS = Object.keys(infoPages) as InfoSlug[]
