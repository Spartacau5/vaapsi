/**
 * The brand layer: the five pillars, the home page's campaign sections and the
 * pillar pages.
 *
 * Sources, so the brand team can trace every line:
 * - Hero subheads, section and pillar-page copy, newsletter and footer intro:
 *   Abhishek's "Vaapsi website copy" (17 Dec), final.
 * - Earlier headlines: the brand team's Canva draft ("with Abhishake, 23 Nov").
 * - Pillar-page body: Kanu's "Value Proposition and Customer Product
 *   Experience" sheet, lightly edited for the web.
 * Anything marked `placeholder: true` has no brief yet and is ours to be
 * replaced. Nothing here is final copy.
 *
 * ## The navigation rule
 *
 * Green (story) scrolls; natural (doing something) opens a page.
 * - The ring and the in-section tiles move you down the home page.
 * - Every action button (Shop, Upload, Sell, Recycle) opens a page.
 * - The header nav always opens a page, so it behaves the same from anywhere.
 * See docs/brand-redesign.md.
 */

export const PILLAR_IDS = [
  'read-the-label',
  'think-first',
  'refurbish',
  'pre-loved',
  'recycle',
] as const

export type PillarId = (typeof PILLAR_IDS)[number]

export type BrandAction = {
  label: string
  href: string
}

export type Pillar = {
  id: PillarId
  /** The two-line label beside the ring icon. */
  ring: readonly [string, string]
  /** Ring icon. Rendered by `PillarIcon`. */
  icon: 'qr' | 'bag' | 'needle' | 'heart' | 'recycle'
  /**
   * The hero pose: which way she points for this pillar. Files are in
   * public/brand/hero, cut out and aligned on her legs.
   */
  pose: string
  /** Where the icon sits on the hero frame, as % of the 1670 × 941 art. */
  station: { x: number; y: number }
  /**
   * The hero's subhead while she points at this pillar, one line each
   * (Abhishek's copy, Dec 17).
   */
  teaser: readonly string[]
  /** The campaign section on the home page. `id` is its anchor. */
  section: {
    /** Lines; "|" is an extra break on phones (see BannerHeading). */
    heading: readonly string[]
    /** Its size on phones, in vw, where the photo has room for more than the usual. */
    headingSize?: number
    /** On phones, on home and on its own page: its distance from the photo's top, in vw. */
    headingTop?: number
    body: readonly string[]
    image: string
    imageAlt: string
    /**
     * The home section's full-bleed frame: the photograph set right of centre
     * on a 2400 × 1100 canvas, its own wall carried left under the copy. Built
     * from `image` (or the brand guide) by `scripts/compose-sections.py`.
     */
    wide: string
    /** Horizontal focus (CSS object-position x) for narrow screens. */
    focus: string
    actions: readonly BrandAction[]
  }
  /** The pillar's own page. */
  page: {
    href: string
    navLabel: string
    title: string
    kicker: string
    lede: string
    body: readonly string[]
    steps: readonly { title: string; body: string }[]
    actions: readonly BrandAction[]
    placeholder: boolean
  }
}

export const pillars: Record<PillarId, Pillar> = {
  'read-the-label': {
    id: 'read-the-label',
    ring: ['Read', 'the label'],
    icon: 'qr',
    pose: '/brand/hero/cut-read-the-label.webp',
    // Directly above her fingertip, on the ring.
    station: { x: 50.4, y: 5.6 },
    teaser: ['Scan Vaapsi Digital Product Passport.', 'Make an informed choice.'],
    section: {
      heading: ['Know better,', 'buy better.'],
      headingSize: 6.8,
      headingTop: 19,
      body: [
        'Each Vaapsi creation comes with its Digital Product Passport.',
        'Making shopping conscientiously simpler than it sounds.',
      ],
      image: '/brand/sections/read-the-label.jpg',
      wide: '/brand/sections/wide/read-the-label.jpg',
      focus: '80%',
      imageAlt:
        'A model in a denim jacket and jeans stands beside a hanging tag printed with a QR code and the words Scan me',
      actions: [
        { label: 'Know how', href: '/read-the-label' },
        { label: 'Shop', href: '/shop' },
      ],
    },
    page: {
      href: '/read-the-label',
      navLabel: 'Read the label',
      title: 'Know better, buy better.',
      kicker: 'Read the label',
      lede: 'Each Vaapsi creation comes with its Digital Product Passport. Scan it to know everything from origin of material to composition, product up-cycling possibilities to care instructions, and handling at end-of-life.',
      body: [
        'Always made using 20% recycled material and 100% cotton. Making wardrobes more sensible. One mindful purchase at a time.',
      ],
      // The technical detail lives in the sample passport itself (Abhishek, Dec 21).
      steps: [],
      actions: [
        { label: 'See sample passport', href: '/passport/psp_bhaane_trucker_indigo' },
        { label: 'Shop', href: '/shop' },
      ],
      placeholder: true,
    },
  },

  'think-first': {
    id: 'think-first',
    ring: ['Think now', 'shop later'],
    icon: 'bag',
    pose: '/brand/hero/cut-think-first.webp',
    station: { x: 71.6, y: 39.5 },
    teaser: ['Let intention take over impulse.', 'Take time to make it yours.'],
    section: {
      heading: ['Good|fashion is', 'never|in a hurry.'],
      body: [
        'Welcome to possibly the world’s only fashion store without any BUY NOW sign.',
        'In fact, delaying your delivery gets you even more.',
      ],
      image: '/brand/sections/think-first.jpg',
      wide: '/brand/sections/wide/think-first.jpg',
      focus: '100%',
      imageAlt: 'A man in denim leans back against a wicker basket, one hand behind his head',
      // One way in (branding team, Dec 9): accessories and home will join
      // Men and Women, and a button each would crowd the section.
      actions: [{ label: 'Shop', href: '/shop' }],
    },
    page: {
      href: '/think-first',
      navLabel: 'Think first, buy later',
      title: 'Good fashion is never in a hurry.',
      kicker: 'Think now, shop later',
      lede: 'Tell impulse to take a backseat, let intention drive your instincts. It’s the least you can do to choose only what truly belongs to you. The least we can do is reward you every time you delay your delivery. All to slow the speed of fashion on the planet. Need we say more?',
      body: [],
      steps: [],
      actions: [{ label: 'Shop', href: '/shop' }],
      placeholder: true,
    },
  },

  refurbish: {
    id: 'refurbish',
    ring: ['Refurbish', 'to refresh'],
    icon: 'needle',
    pose: '/brand/hero/cut-refurbish.webp',
    station: { x: 66.2, y: 74.9 },
    teaser: ['Wear and tear is no reason to cry.', 'Use the excuse, go creative.'],
    section: {
      heading: ['A little|creativity', 'goes a|long way.'],
      body: [
        'No use & throw, let’s own & cherish.',
        'Share pics of your refurbished garments, earn Vaapsi Points.',
      ],
      image: '/brand/sections/refurbish.jpg',
      wide: '/brand/sections/wide/refurbish.jpg',
      focus: '100%',
      imageAlt: 'Hands stitching a denim patch over a worn knee, in green thread',
      actions: [{ label: 'Upload', href: '/refurbish/upload' }],
    },
    page: {
      href: '/refurbish',
      navLabel: 'Refurbish',
      title: 'A little creativity goes a long way.',
      kicker: 'Refurbish to refresh',
      lede: 'What’s worn out needn’t be thrown out. Why damn it, just darn it. A patch here, a stitch there, and it’s even better than new. If it was worth buying, it must be worth keeping, right?',
      body: [
        'Refurbish or repair with the help of your friendly neighbourhood tailor, or on your own. Share pics, and earn Vaapsi Points.',
      ],
      steps: [],
      actions: [{ label: 'Upload your creation', href: '/refurbish/upload' }],
      placeholder: true,
    },
  },

  'pre-loved': {
    id: 'pre-loved',
    ring: ['Love Vaapsi', 'pre-loved'],
    icon: 'heart',
    pose: '/brand/hero/cut-pre-loved.webp',
    station: { x: 21.7, y: 73.9 },
    teaser: ['Share the feeling, here and how.'],
    section: {
      heading: ['Buy and sell', 'among peeps.'],
      headingSize: 6.3,
      headingTop: 13,
      body: [
        'Buy what was once someone’s favourite.',
        'Sell what you feel is worth passing it on.',
      ],
      image: '/brand/sections/pre-loved.jpg',
      wide: '/brand/sections/wide/pre-loved.jpg',
      focus: '20%',
      imageAlt: 'Two friends sitting on the floor, one handing a pair of jeans to the other',
      actions: [
        // One button (branding team, Dec 9); buying and selling are on the
        // pre-loved page itself.
        { label: 'Pre-loved store', href: '/pre-loved' },
      ],
    },
    page: {
      href: '/pre-loved',
      navLabel: 'Pre-loved',
      title: 'Buy and sell among peeps.',
      kicker: 'Love Vaapsi pre-loved',
      lede: 'Let’s keep good fashion in circulation. For longer. For better.',
      body: [
        'It’s hard to part with a Vaapsi product before it reaches its end. But in case you wish to, put it on sale here, while it’s still good. Or buy something that was once someone’s favourite. All within the community.',
      ],
      steps: [],
      actions: [],
      placeholder: true,
    },
  },

  recycle: {
    id: 'recycle',
    ring: ['Return to', 'recycle'],
    icon: 'recycle',
    pose: '/brand/hero/cut-recycle.webp',
    station: { x: 21.7, y: 23.6 },
    teaser: [
      'Rescue clothes from going into the landfill.',
      'Book a pickup and leave the rest to us.',
    ],
    section: {
      heading: ['Let the end', 'make way|for new.'],
      headingSize: 7,
      headingTop: 21,
      body: ['Send end-of-life clothes for recycling.', 'Earn Vaapsi points every time you do so.'],
      image: '/brand/sections/recycle.jpg',
      wide: '/brand/sections/wide/recycle.jpg',
      focus: '30%',
      imageAlt: 'A smiling man carries a basket piled with folded old clothes',
      actions: [{ label: 'Recycle please', href: '/recycle/request' }],
    },
    page: {
      href: '/recycle',
      navLabel: 'Recycle',
      title: 'Let the end make way for new.',
      kicker: 'Return to recycle',
      lede: 'We accept old clothes of any brand, in any condition, and save them from going into the landfill. Just book a pickup and leave the rest to us. We collect, sort, and recycle to give old clothes a new purpose in life. All while you enjoy Vaapsi Points in return.',
      body: [],
      steps: [],
      actions: [{ label: 'Book a pickup', href: '/recycle/request' }],
      placeholder: true,
    },
  },
}

/** Ring order, clockwise from the top, matching her poses. */
export const RING_ORDER: readonly PillarId[] = [
  'read-the-label',
  'think-first',
  'refurbish',
  'pre-loved',
  'recycle',
]

/**
 * The two story bands on home (mobile layouts, Dec 21): a photograph and a
 * Natural panel with the heading, a rule, the line in terracotta and a round
 * "+" to the page. Sensibility leads with its photograph, the story with its
 * words.
 */
export const storyBands = {
  sensibility: {
    id: 'sensibility',
    eyebrow: undefined,
    heading: 'Sensibility in action',
    sub: 'A fine balance',
    image: '/brand/sensibility/balance.webp',
    imageAlt:
      'A woman in a denim jacket looks up at three bubbles in the air: people, planet and product',
    imageFirst: true,
    href: '/sensibility',
    cta: 'This is how it works.',
  },
  story: {
    id: 'story',
    eyebrow: 'The Vaapsi story',
    heading: 'A return to what makes sense',
    sub: undefined,
    image: '/brand/story/mark-tall.webp',
    wideImage: { src: '/brand/story/mark.webp', width: 1077, height: 924 },
    imageAlt: 'The Vaapsi infinity mark, sculpted from stitched denim',
    imageFirst: false,
    href: '/story',
    cta: 'About us, and you.',
  },
} as const

export const hero = {
  headline: ['Turn to style', 'that thinks like you'],
  tagline: 'Sense in style',
  shop: { label: 'Shop', href: '/shop' },
  /** For screen readers: what the ring is. */
  ringLabel: 'The five Vaapsi ways',
  /** Seconds she holds each pose when nobody is interacting. */
  cycleSeconds: 4,
  imageAlt:
    'A model in a denim jacket and jeans, pointing to one of the five Vaapsi ways around her',
} as const

/** The footer's one-line introduction (Abhishek's copy, Dec 17). */
export const footerIntro =
  'Vaapsi is a circular fashion ecosystem creating sensibly stylish offerings for the stylishly sensible.'

export const homeRails = {
  new: { id: 'new', heading: 'New', seeAll: { label: 'Browse all', href: '/shop?sort=newest' } },
  women: { id: 'women', heading: 'Women', seeAll: { label: 'Browse all', href: '/shop/women' } },
  men: { id: 'men', heading: 'Men', seeAll: { label: 'Browse all', href: '/shop/men' } },
} as const

export const newsletter = {
  heading: 'Stay in the good loop',
  body: 'For new designs, exclusive deals and rewards, community updates, and more.',
  label: 'Email address',
  placeholder: 'you@example.com',
  submit: 'Sign up',
  done: 'Thank you. You are on the list.',
  invalid: 'That email address does not look right.',
} as const

/**
 * Points rules. Kanu confirms the numbers; nothing in a component hard-codes
 * them. See docs/brand-redesign.md, "Points".
 */
export const POINTS = {
  refurbishUpload: 100,
  recycleMaxPerPickup: 30,
  /** What one courier takes from one door (Kanu, Dec 9): the same load, in kilos. */
  recycleMaxKg: 3,
  /** Points are spent in blocks of this size. */
  redeemStep: 50,
  /** Per item, by type. Vaapsi pieces with zips and buttons removed get the bonus. */
  recycleItems: [
    { id: 'tshirt', label: 'T-shirt or top', points: 2 },
    { id: 'shirt', label: 'Shirt', points: 3 },
    { id: 'trousers', label: 'Trousers or jeans', points: 4 },
    { id: 'skirt', label: 'Skirt or shorts', points: 3 },
    { id: 'dress', label: 'Dress', points: 4 },
    { id: 'jacket', label: 'Jacket or coat', points: 5 },
    { id: 'knit', label: 'Sweater or knit', points: 4 },
  ],
  vaapsiDisruptorBonus: 2,
} as const

/**
 * Refurbish → upload (/refurbish/upload): show us a piece you repaired or
 * reworked yourself, or with your own tailor, and earn points.
 *
 * The title went from "Show us your piece" to a short question and answer
 * (Kanu, Dec 3: it should cover repairs too; user, Dec 6: keep it short).
 * "Fixed" covers mending and reworking alike. The points are a badge beside
 * it, not buried in a sentence.
 *
 * Kept apart from Make it your own (content/customise.ts) for now: this is
 * work you did, that is work we arrange.
 */
export const refurbishUploadCopy = {
  kicker: 'Refurbish to refresh',
  title: 'Fixed it? Show us.',
  standfirst: (points: number) =>
    `Repaired, patched or reworked your Vaapsi piece? Share a few photos and we'll add ${points} points to your account.`,
  metaTitle: 'Fixed it? Show us',
  pieceHeading: '1. Which piece did you work on?',
  photosHeading: (min: number, max: number) => `2. Add ${min}–${max} photos`,
  photosHelp: 'The whole piece, and close-ups of what you repaired or changed.',
  noteHeading: '3. What did you do?',
  notePlaceholder: 'Patched the elbows with an old kurta, took in the waist…',
  submit: (points: number) => `Submit and earn ${points} points`,
  /** On a piece that has already earned its points, here or for Make it your own. */
  alreadyEarned: 'Points already earned for this piece',
} as const

/**
 * Recycle → Book a pickup (/recycle/request), and the nudge after checkout.
 *
 * Kanu, Dec 3: points in their own column, read at a glance; say when the
 * pickup happens (within 15–30 days, or with the next Vaapsi order), both on
 * the page and after paying; and offer it right after checkout.
 */
export const recycleRequestCopy = {
  kicker: 'Return to recycle',
  title: 'Book a pickup',
  standfirst:
    'Old clothes of any brand, worn out or past repair. We collect them, recycle them with purpose, and you earn points.',
  timing: 'We pick up within 15–30 days, or when your next Vaapsi order is delivered.',
  metaTitle: 'Book a recycling pickup',

  itemsHeading: '1. What is in the bag?',
  itemsHelp: 'Clothes of any brand, worn out or past repair.',
  columns: { item: 'Item', points: 'Points each', count: 'How many' },
  pointsEach: (points: number) => `${points} pts`,

  preparedHeading: '2. Any Vaapsi pieces, ready to recycle?',
  preparedHelp: (bonus: number) =>
    `Vaapsi garments with the zips and buttons already removed earn ${bonus} extra points each.`,
  preparedLabel: 'Vaapsi pieces, zips and buttons removed',

  whenHeading: '3. When should we come?',
  when: [
    { id: 'window', label: 'Any time in the next 15–30 days', note: 'We will text you a day.' },
    {
      id: 'next-order',
      label: 'When my next Vaapsi order is delivered',
      note: 'The courier who brings it takes the bag.',
    },
  ],
  /** Shown when the visit came from checkout. */
  fromCheckout: 'You just placed an order, so we can collect the bag when it arrives.',

  addressHeading: '4. Where should we pick it up?',

  pointsHeading: 'Your points',
  pointsNote: (max: number) =>
    `Up to ${max} points a pickup, and every new pickup earns again. Credited when the bag reaches us.`,
  pointsCapped: (max: number) =>
    `That is a full pickup (${max} points), as much as one courier can carry. Book another pickup for the rest.`,
  pointsLive: (points: number) => `${points} points so far`,
  submit: 'Book pickup',

  doneTitle: 'Pickup booked',
  doneBody: (pieces: number, points: number, when: string) =>
    `${pieces} ${pieces === 1 ? 'piece' : 'pieces'}, collected ${when}. ${points} Vaapsi Points will be credited once the bag reaches us.`,
  doneWhen: { window: 'within 15–30 days', 'next-order': 'with your next Vaapsi delivery' },
  doneBack: 'Back to Vaapsi',

  /** On the order confirmation: hand the bag to the courier who brings the order. */
  withOrder: {
    title: 'Send your old clothes back with us',
    body: (arrival: string, kg: number) =>
      `The courier bringing this order (${arrival}) can take a bag of old clothes away, any brand, up to ${kg} kg.`,
    bodyPreLoved:
      'Your pre-loved piece comes straight from its seller, so we will collect old clothes separately, within 15–30 days.',
    start: 'Add old clothes',
    itemsHeading: 'What is in the bag?',
    weight: (kg: number, max: number) => `About ${kg.toFixed(1)} of ${max} kg`,
    weightNote: 'An estimate from the pieces you add. No need to weigh anything.',
    full: (kg: number) => `That is the full ${kg} kg one courier can carry.`,
    submit: 'Add to my delivery',
    doneTitle: 'Bag added to your delivery',
    doneBody: (pieces: number, points: number) =>
      `Have ${pieces === 1 ? 'the piece' : `the ${pieces} pieces`} ready in a bag when your order arrives. ${points} Vaapsi Points are credited once it reaches us.`,
  },

  /** On the checkout thank-you screen. */
  nudge: {
    title: 'Got anything to recycle?',
    body: 'Old clothes of any brand. Book a pickup now and we collect the bag when this order arrives, or any time in the next 15–30 days.',
    action: 'Book a pickup',
  },
} as const

export type PickupWhen = (typeof recycleRequestCopy.when)[number]['id']

/**
 * /the-vaapsi-way: the five ways on one page (nav consolidation, Dec 2026).
 * Read the label, Think first, Refurbish and Recycle used to be four pages of
 * the same short template; they are sections here now, each with its own
 * anchor (`#<pillar id>`), and the old addresses redirect to them.
 */
export const vaapsiWayPage = {
  kicker: 'The Vaapsi way',
  title: 'Five ways to wear it better.',
  lede: 'Read the label. Think first. Repair rather than replace. Pass it on. And when it is truly worn out, send it back. Each one is a small choice; together they keep clothes in use.',
  jump: 'On this page',
  more: (name: string) => `More on ${name.toLowerCase()}`,
  preLovedActions: [
    { label: 'Buy pre-loved', href: '/pre-loved#buy' },
    { label: 'Sell a piece', href: '/sell' },
  ],
  makeItYours: {
    title: 'Made it your own?',
    body: 'Had your piece embroidered, patched or stitched? Show us and get 100 points.',
    action: 'Make it your own',
  },
} as const

/** /sensibility (Abhishek's copy, Dec 17; the mobile layouts, Dec 21). */
export const sensibilityPage = {
  kicker: 'Sensibility in action',
  title: 'A fine balance',
  hero: {
    image: '/brand/sensibility/balance.webp',
    imageAlt:
      'A woman in a denim jacket looks up at three bubbles in the air: people, planet and product',
  },
  statement: {
    light: 'We don’t have to go out of our way to do good.',
    bold: 'The way we run the business makes sure we do.',
  },
  intro:
    'From sourcing to manufacturing, selling an item to prolonging its life, recycling it to save it from going into the landfill, to generating awareness about responsible consumption among children, we do everything that comes naturally to us to be a responsible brand.',
  /** The figures are placeholders until Kanu sends the real ones. */
  parts: [
    {
      id: 'product',
      title: 'Product',
      image: '/brand/sensibility/product.webp',
      imageAlt: 'Cones of natural cotton yarn on a spinning frame, raw cotton in front',
      stat: 'XXX Kg',
      statLine: 'Fabric sourced responsibly, and material recycled back in use.',
      body: [
        'We use 100% natural cotton with 20% recycled material in our manufacturing process, working with only certified partners and vendors. Reducing fashion’s environmental impact, as much as we can, right from where it starts.',
      ],
    },
    {
      id: 'people',
      title: 'People',
      image: '/brand/sensibility/people.webp',
      imageAlt: 'Two school children in uniform working together in a notebook',
      stat: 'XXXX+',
      statLine: '1000 circularity-aware school children and 2589 stylishly responsible patrons.',
      body: [
        'Our programmes with school children generate awareness about circularity in fashion, the need for it, and ways to practice it in one’s life. Till now, we have reached more than 20 schools in Delhi, igniting over a thousand young minds.',
        'The way it’s designed, Vaapsi not only makes it simple, but also rewarding for someone to make a choice that’s good. That’s why each Vaapsi product made, sold, resold, refurbished, and returned to be recycled is a win for the world. And of course, each one of our dear patrons.',
      ],
    },
    {
      id: 'planet',
      title: 'Planet',
      image: '/brand/sensibility/planet.webp',
      imageAlt: 'A heap of old clothes: denim, knits and a red floral print',
      stat: 'XXX Kg',
      statLine: 'Old clothes rescued from going into the landfill',
      body: [
        'We rescue clothes of any brand, in any condition, to save them from going into the landfill. While we are in the process of expanding our network, this service is available only in select parts of the country.',
      ],
    },
  ],
  shop: { label: 'Shop', href: '/shop' },
} as const

/** /story (Abhishek's copy, Dec 17; the mobile layouts, Dec 21). */
export const storyPage = {
  navLabel: 'Our story',
  kicker: 'The Vaapsi story',
  title: 'A return to what makes sense',
  hero: {
    image: '/brand/story/mark.webp',
    imageAlt: 'The Vaapsi infinity mark, sculpted from stitched denim',
  },
  statement: {
    bold: 'Who on earth needs yet another fashion label?',
    light: 'Definitely not you.',
  },
  intro:
    'Living in a world already burdened by vanity, we understand that it’s easy to add, but difficult to reduce. So before we started thinking about how to create what, we asked why. And we found that the world doesn’t need a new fashion brand, as much as it needs a new fashion ecosystem. Created for, and with, likeminded individuals like you.',
  label: {
    image: '/brand/story/label.webp',
    imageAlt: 'The back of a pair of Vaapsi jeans, its green leather label',
  },
  vision: { title: 'Vision', body: 'A World Refreshed by a Fashionably Responsible Lifestyle.' },
  mission: {
    title: 'Mission',
    body: 'Building a Circular Fashion Ecosystem that Creates Sensibly Stylish Offerings for the Stylishly Sensible.',
  },
  way: {
    title: 'The Vaapsi way',
    image: '/brand/story/way.webp',
    imageAlt: 'Two friends in denim playing hopscotch on a green floor',
    body: 'We designed everything keeping your sustainable sensibilities in mind. Right from the way our products are made, to how they are sold, bought, used, and discarded. You will find it simply rewarding to not just own, but also cherish our stylish offerings, throughout their life and beyond!',
    stagesLead: 'Mindful interventions at each stage:',
    stagesLine: 'Rethinking style. Refashioning lives.',
    stages: [
      {
        title: 'Production',
        body: 'Only responsibly sourced 100% natural cotton with minimum 20% recycled material.',
      },
      { title: 'Shopping', body: 'Nudging mindful shopping and rewarding delayed delivery.' },
      { title: 'Usage', body: 'Encouraging extended usage through refurbishing and repair.' },
      { title: 'Sharing', body: 'Buy and sell the brand’s pre-loved creations.' },
      { title: 'Discard', body: 'Rewarded to return for recycling after complete use.' },
    ],
  },
  shop: { label: 'Shop', href: '/shop' },
  workWithUs: {
    title: 'Work with us',
    lede: 'A small team building a clothing brand that takes its pieces back.',
    items: [
      {
        title: 'Careers',
        body: '[No roles listed yet.] Send a note and your work to [careers@vaapsi.example].',
      },
      {
        title: 'Press',
        body: 'Writing about Vaapsi, circular fashion or Indian textiles? [press@vaapsi.example]. Logo and photography: [link to be added].',
      },
    ],
  },
} as const
