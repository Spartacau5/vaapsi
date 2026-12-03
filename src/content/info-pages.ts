/**
 * The quiet pages: help, company and legal.
 *
 * Every link in the footer resolves to one of these, so nothing on the site is
 * a dead end. They render through `src/app/[slug]/page.tsx`.
 *
 * ⚠️ PLACEHOLDER COPY. Everything here is a starting draft for the brand and
 * legal teams. The legal pages in particular (terms, privacy, cookies,
 * grievance) must be replaced with reviewed text before launch, and anything
 * in [square brackets] is a value nobody has confirmed yet.
 */

export type InfoSection = { title: string; body: readonly string[] }

export type InfoPage = {
  /** Small label above the title. Also groups the pages in the side list. */
  kicker: 'Help' | 'Company' | 'Legal'
  title: string
  lede: string
  sections: readonly InfoSection[]
  actions?: readonly { label: string; href: string }[]
  /** A rendered extra under the copy: the condition grades, the size charts. */
  extra?: 'conditions' | 'size-charts'
}

export const infoPages = {
  support: {
    kicker: 'Help',
    title: 'Contact us',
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
          'Most questions about delivery, returns and sizing are answered on those pages. Selling something back? Start from your purchases.',
        ],
      },
    ],
    actions: [
      { label: 'Your purchases', href: '/account/purchases' },
      { label: 'Returns', href: '/returns' },
    ],
  },
  shipping: {
    kicker: 'Help',
    title: 'Shipping',
    lede: 'We ship across India. Every parcel is plastic-free and goes out in the box it will come back in.',
    sections: [
      {
        title: 'How long it takes',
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
          'Recycled card and paper tape. Keep the box: it is the one you use to send a piece back for refurbishing or recycling.',
        ],
      },
    ],
  },
  returns: {
    kicker: 'Help',
    title: 'Returns',
    lede: 'Changed your mind? Send it back within [14] days of delivery, unworn, with its tag.',
    sections: [
      {
        title: 'New pieces',
        body: [
          'Start a return from your purchases. We collect from your door and refund to your original payment method once the piece is checked.',
        ],
      },
      {
        title: 'Pre-loved pieces',
        body: [
          'Pre-loved pieces are sold as described and photographed. If what arrives is not what the listing said, tell us within [48] hours and we will make it right.',
        ],
      },
      {
        title: 'Customised pieces',
        body: ['Pieces made to your choices cannot be returned unless they arrive faulty.'],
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
  condition: {
    kicker: 'Help',
    title: 'How we grade condition',
    lede: 'Every pre-loved piece carries one of five grades. They describe wear plainly, and the photographs back them up.',
    sections: [],
    extra: 'conditions',
    actions: [{ label: 'Shop pre-loved', href: '/pre-loved' }],
  },
  authentication: {
    kicker: 'Company',
    title: 'How we authenticate',
    lede: 'Every piece that comes back through Vaapsi is checked by hand before it is listed again.',
    sections: [
      {
        title: 'Provenance first',
        body: [
          'A Vaapsi piece carries a passport: where it was made, what it is made of, who has owned it. We match the garment to its record before anything else.',
        ],
      },
      {
        title: 'Then the garment',
        body: [
          'Seams, fabric, trims and label are checked against the original specification. Wear is graded and photographed.',
        ],
      },
      {
        title: 'Other brands',
        body: ['[Process for third-party pre-loved pieces to be confirmed by operations.]'],
      },
    ],
  },
  careers: {
    kicker: 'Company',
    title: 'Careers',
    lede: 'We are a small team building a clothing brand that takes its pieces back. If that sounds like your kind of problem, say hello.',
    sections: [
      {
        title: 'Open roles',
        body: ['[No roles listed yet.] Send a note and your work to [careers@vaapsi.example].'],
      },
    ],
  },
  press: {
    kicker: 'Company',
    title: 'Press',
    lede: 'Writing about Vaapsi, circular fashion or Indian textiles? We are happy to help.',
    sections: [
      {
        title: 'Contact',
        body: ['[press@vaapsi.example]'],
      },
      {
        title: 'Brand assets',
        body: ['[Logo, product photography and founder images: link to be added.]'],
      },
    ],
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
    title: 'Privacy',
    lede: 'What we collect, why, and what you can ask us to do with it.',
    sections: [
      {
        title: 'Draft',
        body: [
          '[Privacy policy to be supplied by legal counsel, in line with the Digital Personal Data Protection Act, 2023. This page is a placeholder.]',
        ],
      },
    ],
  },
  cookies: {
    kicker: 'Legal',
    title: 'Cookies',
    lede: 'This site keeps your bag, saved pieces and listings on your device so they are there when you come back.',
    sections: [
      {
        title: 'Draft',
        body: ['[Cookie policy to be supplied by legal counsel. This page is a placeholder.]'],
      },
    ],
  },
  grievance: {
    kicker: 'Legal',
    title: 'Grievance officer',
    lede: 'If something has gone wrong and support has not put it right, you can escalate to our grievance officer.',
    sections: [
      {
        title: 'Contact',
        body: [
          'Name: [to be appointed]. Email: [grievance@vaapsi.example]. Address: [registered office].',
          'We acknowledge complaints within 48 hours and resolve them within one month.',
        ],
      },
    ],
  },
} as const satisfies Record<string, InfoPage>

export type InfoSlug = keyof typeof infoPages

export const INFO_SLUGS = Object.keys(infoPages) as InfoSlug[]
