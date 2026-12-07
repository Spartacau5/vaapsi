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
 * - **Donate** points, in blocks of 50, to the education fund: fees, books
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
  menuLabel: 'Vaapsi Points',
  menuNote: (points: number) => `${points} in your circle`,

  page: {
    eyebrow: 'Your account',
    title: 'Vaapsi Points',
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
    items: [
      { label: 'Show us a repair', points: '100', href: '/refurbish/upload' },
      { label: 'Make it your own', points: 'Up to 100', href: '/make-it-your-own' },
      { label: 'Recycle a bag of clothes', points: 'Up to 30', href: '/recycle/request' },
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
    lede: 'Every point you give goes to the Vaapsi education fund: school fees, books and devices for meritorious students and students from economically weaker sections. We report how it is spent on Our story.',
    amountLabel: 'Points to give',
    action: (points: number) => `Give ${points} points`,
    done: (points: number) => `Thank you. ${points} points are on their way to the fund.`,
    notEnough: 'Your circle needs at least 50 points to give.',
    reportLink: 'See what the fund has done',
  },

  history: {
    heading: 'History',
    empty: 'Nothing yet. Points you earn, spend and give show up here.',
    reasons: {
      refurbish: 'Showed us a repair',
      recycle: 'Recycling pickup',
      customise: 'Made it your own',
      redeem: 'Spent at checkout',
      donate: 'Given to the education fund',
    },
    pending: 'pending',
    fromCircle: (points: number) => `incl. ${points} from your circle`,
  },

  /** Checkout. */
  checkout: {
    heading: 'Vaapsi Points',
    available: (points: number) => `${points} points in your circle`,
    none: 'Earn points by repairing, recycling or making a piece your own.',
    tooFew: (step: number) => `Points are used in blocks of ${step}.`,
    fewer: 'Use 50 fewer points',
    more: 'Use 50 more points',
    using: (points: number) => `Using ${points}`,
    summaryLabel: (points: number) => `Vaapsi Points (${points})`,
  },
} as const

/**
 * The education fund, as reported on Our story (/story#fund).
 *
 * ⚠️ ILLUSTRATIVE. Made-up figures for the demo, shown as such on the page,
 * until the fund exists and its real numbers are reported.
 */
export const FUND = {
  pointsDonated: 128_450,
  studentsSupported: 64,
  donors: 2_310,
  allocations: [
    { label: 'School and college fees', share: 52 },
    { label: 'Books and uniforms', share: 23 },
    { label: 'Laptops and internet', share: 17 },
    { label: 'Exam and application fees', share: 8 },
  ],
  updates: [
    { when: 'Nov 2026', what: 'Term fees for 18 students in Classes 9–12' },
    { when: 'Sep 2026', what: '24 laptops for first-year college students' },
    { when: 'Jul 2026', what: 'Books and uniforms for 40 students' },
  ],
} as const

export const fundCopy = {
  eyebrow: 'Sensibility in action',
  title: 'The education fund',
  lede: 'Points that Vaapsi customers give go to the education of meritorious students and students from economically weaker sections. Here is where they have gone.',
  donated: 'Points given',
  students: 'Students supported',
  donors: 'People who gave',
  allocationsHeading: 'Where it goes',
  updatesHeading: 'Lately',
  yours: (points: number) => `Including ${points} from you. Thank you.`,
  give: 'Give your points',
  illustrative:
    'Illustrative figures for the demo. Real numbers will be reported here once the fund is running.',
} as const
