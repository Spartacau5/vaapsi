/**
 * ============================================================================
 * VAAPSI POINTS — the loyalty programme
 * ============================================================================
 *
 * Kanu, Dec 3 2026; the user's calls, Dec 6:
 *
 * - **Earn** by refurbishing, recycling and Make it your own (see POINTS in
 *   content/brand.ts and content/customise.ts).
 * - **Spend** against Vaapsi products, in blocks of 50, at checkout.
 *   One point is worth one rupee.
 * - **Your circle.** Every customer has a Vaapsi ID. Add family or friends by
 *   theirs; once they approve, the circle's points are one shared pool that
 *   anyone in it can spend (shared, not transferred). Your own points are used
 *   first, then the circle's.
 * - **Donate** points, in blocks of 50, to the Education Project: fees, books
 *   and devices for meritorious students and students from economically
 *   weaker sections. What the fund has done is reported on the Sensibility
 *   page.
 * - Later, maybe: claim points against a school-fee receipt.
 *
 * ⚠️ MOCK. There is no points backend: the ledger and the circle live on the
 * device (lib/store/points, lib/store/circle), the people below are fixtures,
 * and the fund's figures are illustrative. The rules need Kanu's sign-off.
 */

/** Points are spent and donated in blocks of this size. */
export const POINT_STEP = 50
/** Paise per point: one point is one rupee. */
export const PAISE_PER_POINT = 100

/** The demo shopper's own Vaapsi ID (the fixture account, Meher Kapoor). */
export const MY_VAAPSI_ID = 'VP-MEHER-4821'

export type CircleMember = {
  id: string
  name: string
  /** Their own points, available to the circle. */
  points: number
}

/**
 * People with a Vaapsi ID, for the demo: who an ID resolves to when you add
 * someone. A real lookup confirms the ID exists without exposing a balance
 * until they approve.
 */
export const DIRECTORY: readonly CircleMember[] = [
  { id: 'VP-ARJUN-2210', name: 'Arjun Kapoor', points: 140 },
  { id: 'VP-RIA-7733', name: 'Ria Sethi', points: 85 },
  { id: 'VP-KABIR-1180', name: 'Kabir Mehta', points: 60 },
  { id: 'VP-ANYA-3305', name: 'Anya Rao', points: 210 },
]

/** The circle the demo starts with: one approved member, so pooling shows. */
export const STARTING_CIRCLE = {
  approved: ['VP-ARJUN-2210'],
  /** Someone has asked to add you to theirs. */
  incoming: ['VP-KABIR-1180'],
} as const

export const loyalty = {
  menuLabel: 'Loyalty',
  menuNote: (points: number) => `${points} in your circle`,

  page: {
    eyebrow: 'Your account',
    title: 'Loyalty',
    lede: 'Points for keeping clothes in use. Spend them on Vaapsi pieces, share them with your circle, or give them to a student.',
    back: 'Your account',
  },

  balance: {
    heading: 'Your circle’s points',
    yours: 'Yours',
    circle: 'Your circle’s',
    pending: (points: number) => `${points} more on the way from a recycling pickup.`,
    spendNote: 'Spend at checkout, in blocks of 50. One point is one rupee.',
  },

  earn: {
    heading: 'Earn',
    /**
     * Pieces you already own, so repair and not Make it your own: the two are
     * either/or, and Make it your own is offered while browsing, on the
     * product page (Kanu, Dec 16).
     */
    items: [
      { label: 'Show us a repair', points: '100 points', note: null, href: '/refurbish/upload' },
      {
        label: 'Recycle a bag of clothes',
        points: 'Up to 30 points a pickup',
        // So 30 reads as one pickup's worth, not a lifetime cap (Kanu, Dec 16).
        note: 'Book a new pickup whenever you have another bag.',
        href: '/recycle/request',
      },
    ],
  },

  id: {
    heading: 'Your Vaapsi ID',
    help: 'Share it with family or friends so they can add you to their circle.',
    copy: 'Copy',
    copied: 'Copied',
  },

  circle: {
    heading: 'Your circle',
    lede: 'Add family or friends by their Vaapsi ID. Once they approve, your points and theirs are one shared pool that any of you can spend.',
    you: 'You',
    approved: 'In your circle',
    pending: 'Waiting for them to approve',
    approveDemo: 'Mark approved (demo)',
    remove: (name: string) => `Remove ${name} from your circle`,
    removeLabel: 'Remove',
    addLabel: 'Their Vaapsi ID',
    addPlaceholder: 'VP-XXXX-0000',
    addAction: 'Send request',
    added: (name: string) => `Request sent to ${name}.`,
    errors: {
      unknown: 'We could not find that Vaapsi ID. Check it and try again.',
      self: 'That is your own Vaapsi ID.',
      already: 'They are already in your circle, or have a request from you.',
    },
    incomingHeading: 'Asked to join yours',
    incomingNote: (name: string) => `${name} wants to share points with you.`,
    accept: 'Approve',
    decline: 'Decline',
    demoNote: 'Demo: people and their points are made up; approvals happen on this device.',
  },

  donate: {
    heading: 'Give points to a student',
    lede: 'Every point you give goes to the Vaapsi Education Project: school fees, books and devices for meritorious students and students from economically weaker sections. We report how it is spent on Our story.',
    amountLabel: 'Points to give',
    action: (points: number) => `Give ${points} points`,
    done: (points: number) =>
      `Thank you. ${points} points are on their way to the Education Project.`,
    notEnough: 'Your circle needs at least 50 points to give.',
    reportLink: 'See what the Education Project has done',
  },

  history: {
    heading: 'History',
    empty: 'Nothing yet. Points you earn, spend and give show up here.',
    reasons: {
      refurbish: 'Showed us a repair',
      recycle: 'Recycling pickup',
      customise: 'Made it your own',
      redeem: 'Spent at checkout',
      donate: 'Given to the Education Project',
    },
    pending: 'pending',
    fromCircle: (points: number) => `incl. ${points} from your circle`,
  },

  /** Checkout. */
  /**
   * Spending points at checkout. Said as money off the order, because that is
   * what it is (user, Dec 22): one point takes ₹1 off this order's total.
   */
  checkout: {
    heading: 'Pay with Vaapsi Points',
    /** Spoken for the sticker, which is the balance. */
    balance: (points: number) => `You have ${points} Vaapsi Points`,
    /** The one line of explanation (user, Dec 22). `max` is what this order can take. */
    explain: (step: number, max: number) =>
      `1 point = ₹1 off. Add ${step} at a time, up to ${max} on this order.`,
    none: 'Earn points by repairing, recycling or making a piece your own.',
    tooFew: (step: number) => `You need at least ${step} points to take money off an order.`,
    fewer: 'Use 50 fewer points (₹50 less off)',
    more: 'Use 50 more points (₹50 more off)',
    /** The slim row, where a bag is split into two cards. */
    short: 'Vaapsi Points',
    shortExplain: (max: number, balance: number) => `Use up to ${max} of ${balance}`,
    using: (points: number) => (points > 0 ? `₹${points} off` : 'Not used'),
    usingPoints: (points: number) => `${points} points`,
    summaryLabel: (points: number) => `Vaapsi Points (${points})`,
  },

  /**
   * Give to the Education Project at checkout (Kanu, Dec 9): any amount, in
   * steps of 10. Points only for now (user, Dec 10).
   */
  checkoutDonate: {
    heading: 'Give to the Education Project',
    lede: 'Every Vaapsi order can help a student. Our partner NGOs run education programmes in 20 schools, reaching 1,000 students.',
    learnMore: 'See where it goes',
    amountLabel: 'Points to give',
    fewer: 'Give 10 less',
    more: 'Give 10 more',
    available: (points: number) => `${points} points available`,
    noPoints: 'No points to give yet. Earn some by repairing or recycling.',
    summaryPoints: (points: number) => `Points to the Education Project (${points})`,
    thanks: (what: string) => `Thank you. ${what} goes to the Education Project.`,
  },
} as const

/** Where the fund is reported. */
export const FUND_HREF = '/sensibility#fund'
export const DONATE_STEP = 10

/**
 * The Education Project (Kanu, Dec 9 call). Vaapsi's flagship programme: points
 * customers give are paid in tranches to partner NGOs who deliver the work,
 * mostly education, plus circularity and waste. Every partner and payment is
 * listed openly. Deliberately no "laptops" or "fees" line items: Kanu felt
 * those invite "who is checking?" questions; the NGO delivers, we report.
 *
 * Real figures from Kanu: 1,000 students in 20 schools across India, 20
 * programmes with our first partner. `pointsDonated` and `donors` are still
 * illustrative until the fund is running.
 */
export const FUND = {
  pointsDonated: 128_450,
  donors: 2_310,
  students: 1_000,
  schools: 20,
  programmes: 20,
  focus: [
    { label: 'Education in schools', note: 'Programmes run in classrooms by our partners.' },
    { label: 'Material circularity', note: 'Teaching how things can be kept in use.' },
    { label: 'Waste management', note: 'Campaigns that take plastic and waste back.' },
  ],
  partners: [
    {
      name: 'SDC Foundation',
      fullName: 'Social Development for Communities',
      place: 'Dehradun, Uttarakhand',
      url: 'https://www.sdcuk.in/',
      logo: '/brand/partners/sdc-foundation.png',
      about:
        'A non-profit working on climate resilience, waste and the circular economy across Uttarakhand and the Himalaya. Its campaigns, such as Plastic Wapsi Abhiyaan, have run in government schools.',
      programmes: 20,
    },
  ],
} as const

export const fundCopy = {
  eyebrow: 'Sensibility in action',
  title: 'The Education Project',
  lede: 'Points that Vaapsi customers give fund education delivered by our NGO partners: in schools, and on circularity and waste. Every partner, and every payment we make to them, is listed here.',
  donated: 'Points given',
  students: 'Students reached',
  schools: 'Schools',
  donors: 'People who gave',
  focusHeading: 'What it funds',
  partnersHeading: 'Our partners',
  partnerProgrammes: (n: number) => `${n} programmes with Vaapsi`,
  partnerVisit: (name: string) => `Visit ${name}`,
  paymentsHeading: 'Payments to partners',
  paymentsNote:
    'Each payment from the Education Project will be listed here, with the partner and what it paid for.',
  yours: (points: number) => `Including ${points} from you. Thank you.`,
  give: 'Give your points',
  illustrative:
    'Students and schools are real figures. Points given and people who gave are illustrative until the Education Project is running.',
} as const
