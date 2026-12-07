/**
 * ============================================================================
 * MAKE IT YOUR OWN
 * ============================================================================
 *
 * Changing a Vaapsi piece once it is yours: a patch, your initials, hand
 * embroidery, a repair that shows.
 *
 * ## The model (Kanu, Dec 3 2026)
 *
 * **It happens after delivery, never at checkout.** We do not customise a
 * piece before it ships. Once it has been delivered, the owner tells us the
 * look they want and we connect them with a maker in our network who works in
 * that style. Done through us, it earns up to 100 Vaapsi Points (₹100). It is
 * open for as long as they own the piece: next week or in five years.
 *
 * That replaces the earlier configurator, which priced additions into the
 * order and pushed the delivery date back.
 *
 * ## Where it shows
 *
 * - The product page: a small teaser at the foot of the buy column. A
 *   picture of *this* piece made over, "After delivery · Make it your own",
 *   one link. No steps, no terms: the shopper is buying (user, Dec 6).
 * - /make-it-your-own: the whole story. How it works, the techniques, the
 *   points, the terms. Opened from the teaser with ?piece=slug, it leads with
 *   that piece made over three ways.
 * - Your purchases: "Make it your own" on each delivered Vaapsi piece, which
 *   opens the request (`/account/customise/[lineId]`).
 *
 * Not on pre-loved pieces: no points are given for work on those (Kanu, Dec 3).
 *
 * ## Why it matters to a brand that takes pieces back
 *
 * The biggest reason a garment leaves circulation is that its owner stopped
 * feeling attached to it. A piece someone has made their own is a piece they
 * keep, and the work goes on its passport as a `customised` event, so the next
 * owner reads it as history rather than damage.
 *
 * ⚠️ **NEEDS SIGN-OFF.** The terms, the response time and the maker network
 * are placeholders until operations and Kanu confirm them.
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

/**
 * The techniques shown as made-over pictures of a piece, in order. Each is a
 * file per product: `public/products/<slug>/styled-<id>.(webp|jpg|png)`.
 * Pictures that exist are found at build time (`lib/data/styled-looks`), so
 * adding one needs no code. See docs/make-it-your-own-images.md.
 */
export const LOOK_IDEAS = ['embroidery', 'patch', 'sashiko'] as const satisfies readonly IdeaId[]

/** The most points a piece earns for work done through us. */
export const MAKE_IT_YOURS_POINTS = 100

export const makeItYourOwn = {
  /**
   * The product-page teaser. Deliberately small: the shopper is buying, and
   * this happens later. A picture of this piece made over, a tag, a title and
   * one way in. Everything else is on /make-it-your-own.
   */
  teaser: {
    tag: 'After delivery',
    title: 'Make it your own',
    line: 'Embroidery, a patch, sashiko. See what yours could become.',
    cta: 'See how it works',
    /** Spoken name of the whole card, which is one link. */
    linkLabel: (name: string) =>
      `Make it your own: see what your ${name.toLowerCase()} could become`,
    /** Over each picture: which technique it shows. */
    styleLabel: (idea: string) => idea,
  },

  /** The page, /make-it-your-own. */
  page: {
    eyebrow: 'After delivery',
    title: 'Make it your own',
    standfirst:
      'Once your Vaapsi piece is home, make it yours. Tell us the look you want and we connect you with a maker who works in exactly that style. Have it done through us and we put up to 100 points towards it.',
    stepsHeading: 'How it works',
    steps: [
      {
        title: 'It arrives',
        body: 'Wear it first. Make it your own opens on your purchase once it is delivered, and stays open for as long as you own it: next week or in five years.',
      },
      {
        title: 'Tell us the look',
        body: 'Pick a technique, add a note or a reference picture, and say whether you would rather meet a maker near you or send it by post.',
      },
      {
        title: 'We find your maker',
        body: 'Within 2 working days we introduce you to a maker from our network who works in that style. You agree the work and the price with them.',
      },
      {
        title: 'Earn up to 100 points',
        body: 'Once the maker confirms the work is done, we credit up to 100 Vaapsi Points (₹100) to your account.',
      },
    ],
    stylesHeading: 'What you can do',
    pointsTitle: 'Up to 100 points, on us',
    pointsBody:
      'Every month a piece stays loved is a month nobody had to make a new one. So when you make yours your own through us, we put up to 100 Vaapsi Points (worth ₹100) towards it.',
    startTitle: 'Ready when your piece is',
    startBody:
      'Make it your own lives on each delivered piece in Your purchases. Nothing to do until then.',
    startAction: 'Go to your purchases',
    shopAction: 'Find a piece to make yours',
    termsHeading: 'The terms',
  },

  terms: {
    summary: 'Terms apply',
    items: [
      'For Vaapsi pieces bought new from us, once they have been delivered to you. Not for pre-loved pieces.',
      'Up to 100 Vaapsi Points (worth ₹100) per piece, credited once the maker confirms the work is done.',
      'The maker quotes for the work and you agree it with them before they start. We introduce you and check the result.',
      'Once a piece has been customised it can no longer be returned. It can still be sold on Pre-loved, and the work is recorded on its passport.',
      'Draft terms, to be confirmed.',
    ],
  },

  /** Your purchases. */
  purchases: {
    action: 'Make it your own',
    actionNote: 'Up to 100 points',
    requested: 'Finding your maker',
    requestedNote: (idea: string) =>
      `${idea}. We will be in touch within 2 working days with a maker who works in that style.`,
  },

  /** The request, /account/customise/[lineId]. */
  request: {
    eyebrow: 'Make it your own',
    title: (name: string) => `Make your ${name.toLowerCase()} your own`,
    lede: 'Tell us the look you have in mind. We match you with a maker who works in that style and put up to 100 points towards it once it is done.',
    back: 'Your purchases',

    ideaHeading: '1. What would you like?',
    detailHeading: '2. Tell us more',
    detailLabel: 'Where on the piece, colours, a style you like',
    detailPlaceholder: 'A small daisy on the back pocket, in yellow thread…',
    photoLabel: 'Add a reference picture (optional)',
    photoHelp: 'Anything that shows the look: a sketch, a photo, a screenshot.',
    photoRemove: 'Remove picture',
    modeHeading: '3. How would you like to work?',
    modes: [
      {
        id: 'local',
        label: 'With a maker near me',
        note: 'We introduce you; you take it to them.',
      },
      {
        id: 'post',
        label: 'By post',
        note: 'We collect it, the maker works on it, we send it back.',
      },
    ],
    agree: 'I have read the terms',
    submit: 'Send request',
    missingIdea: 'Pick what you would like first.',
    missingAgree: 'Please confirm you have read the terms.',

    doneTitle: 'Request sent',
    doneBody:
      'We will be in touch within 2 working days with a maker who works in that style. Up to 100 points go towards it once the work is done.',
    doneBack: 'Back to your purchases',
  },
} as const

export type MakerMode = (typeof makeItYourOwn.request.modes)[number]['id']
