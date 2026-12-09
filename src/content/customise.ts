/**
 * ============================================================================
 * MAKE IT YOUR OWN
 * ============================================================================
 *
 * Changing a Vaapsi piece once it is yours: a patch, your initials, hand
 * embroidery, a repair that shows.
 *
 * ## The model (Kanu, Dec 9 2026 call)
 *
 * **Do it yourself, show us, get 100 points.** We do not match owners with
 * makers yet (that network does not exist; a "find a tailor near you" link
 * comes later). The owner finds someone, has the work done, then uploads a
 * photo of the piece and a photo of the receipt against that purchase. The
 * moment they submit, 100 Vaapsi Points (₹100) land. No verification for now.
 *
 * **Once per piece.** A piece earns points once, for this or for a refurbish,
 * whichever comes first (lib/store/piece-claims). After that it is no longer
 * offered for either.
 *
 * **No terms, just the rule.** Kanu: only information here ("100 points, once
 * per piece"); terms and conditions belong to buying and selling.
 *
 * **Real examples, not AI.** Instead of AI made-over pictures, the page shows
 * what other owners made ("See what others made"), fed from submissions once
 * there is a backend. Until then it says so.
 *
 * ## Where it shows
 *
 * - The product page: a small teaser at the foot of the buy column.
 * - /make-it-your-own: how it works, the techniques, the gallery.
 * - Your purchases: "Make it your own" on each delivered Vaapsi piece, which
 *   opens the submission (`/account/customise/[lineId]`).
 *
 * Not on pre-loved pieces: no points are given for work on those (Kanu, Dec 3).
 */

export type IdeaId = 'embroidery' | 'patch' | 'initials' | 'sashiko' | 'repair' | 'other'

export type Idea = {
  id: IdeaId
  label: string
  /** One line: what it is. */
  note: string
  /** A square visual. Missing = an icon tile stands in. */
  image?: string
}

export const ideas: readonly Idea[] = [
  {
    id: 'embroidery',
    label: 'Hand embroidery',
    note: 'A motif worked by hand in thread.',
    image: '/customise/trinket-embroidery.jpg',
  },
  {
    id: 'patch',
    label: 'Patch',
    note: 'Denim offcuts or a patch of your own.',
    image: '/customise/trinket-patch.jpg',
  },
  {
    id: 'sashiko',
    label: 'Sashiko stitching',
    note: 'Running stitch, by hand, as decoration.',
    image: '/customise/trinket-stitch.jpg',
  },
  { id: 'initials', label: 'Your initials', note: 'Chain-stitched, small or not.' },
  { id: 'repair', label: 'A visible repair', note: 'Mend it so the mend is the point.' },
  { id: 'other', label: 'Something else', note: 'Paint, dye, a new cut. Tell us.' },
]

/** Points for a piece made your own: fixed, once per piece. */
export const MAKE_IT_YOURS_POINTS = 100

/** The techniques shown as round swatches on the product-page teaser. */
export const SWATCH_IDEAS = ['embroidery', 'patch', 'sashiko'] as const satisfies readonly IdeaId[]

export const makeItYourOwn = {
  /** The one rule, said wherever points are mentioned. */
  rule: '100 points, once per piece. Not for pre-loved pieces.',

  /**
   * The product-page teaser. Deliberately small: the shopper is buying, and
   * this happens later.
   */
  teaser: {
    tag: 'After delivery',
    title: 'Make it your own',
    line: 'Embroider it, patch it, stitch it. Show us and get 100 points.',
    cta: 'See how it works',
    /** Spoken name of the whole card, which is one link. */
    linkLabel: (name: string) => `Make it your own: how to make your ${name.toLowerCase()} yours`,
  },

  /** The page, /make-it-your-own. */
  page: {
    eyebrow: 'After delivery',
    title: 'Make it your own',
    standfirst:
      'Once your Vaapsi piece is home, make it yours. Have it embroidered, patched or stitched by anyone you like, show us the result and we give you 100 Vaapsi Points.',
    stepsHeading: 'How it works',
    steps: [
      {
        title: 'Find a maker',
        body: 'A tailor nearby, a friend who embroiders, or you. Anyone you like.',
      },
      {
        title: 'Get it done',
        body: 'Agree the work and the price with them. It is your piece and your call.',
      },
      {
        title: 'Show us',
        body: 'In Your purchases, pick the piece and add a photo of it and a photo of the receipt.',
      },
      {
        title: 'Get 100 points',
        body: 'They land the moment you send. Once per piece.',
      },
    ],
    stylesHeading: 'Ideas',
    galleryHeading: 'See what others made',
    galleryLede:
      'Pieces our customers made their own. Send yours and it could be the next one here.',
    galleryEmpty: 'Coming soon',
    galleryEmptyNote: 'The first makeovers appear here once customers start sending them in.',
    pointsTitle: '100 points, on us',
    pointsBody:
      'Every month a piece stays loved is a month nobody had to make a new one. So when you make yours your own, we put 100 Vaapsi Points (worth ₹100) towards it.',
    startTitle: 'Ready when your piece is',
    startBody: 'Make it your own lives on each delivered piece in Your purchases.',
    startAction: 'Go to your purchases',
    shopAction: 'Find a piece to make yours',
  },

  /** Your purchases. */
  purchases: {
    action: 'Make it your own',
    actionNote: '100 points',
    earned: '100 points earned',
    earnedNote: (idea: string) => `${idea}. Thank you for keeping it in use.`,
    claimedByRepair: 'Points already earned for a repair on this piece.',
  },

  /** The submission, /account/customise/[lineId]. */
  request: {
    eyebrow: 'Make it your own',
    title: (name: string) => `Make your ${name.toLowerCase()} your own`,
    lede: 'Had it embroidered, patched or stitched? Show us and get 100 points.',
    back: 'Your purchases',

    ideaHeading: '1. What did you have done?',
    photosHeading: '2. Show us',
    photoLabel: 'Photo of your piece',
    photoHelp: 'The finished work, in good light.',
    receiptLabel: 'Photo of the receipt',
    receiptHelp: 'From the tailor or maker. A handwritten one is fine.',
    remove: (what: string) => `Remove ${what.toLowerCase()}`,
    noteLabel: 'Anything to add? (optional)',
    notePlaceholder: 'Who made it, what inspired it…',
    submit: 'Send and get 100 points',
    missingIdea: 'Pick what you had done first.',
    missingPhoto: 'Add a photo of your piece.',
    missingReceipt: 'Add a photo of the receipt.',

    doneTitle: '100 points added',
    doneBody: 'Thank you for keeping your piece in use. Your points are in your account now.',
    donePoints: 'See your points',
    doneBack: 'Back to your purchases',

    claimedTitle: 'Points already earned',
    claimedBody:
      'This piece has already earned its points for a repair. Each piece earns points once.',
  },
} as const
