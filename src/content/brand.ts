/**
 * The brand layer: the five pillars, the home page's campaign sections and the
 * pillar pages.
 *
 * Sources, so the brand team can trace every line:
 * - Headlines and section body: the brand team's Canva draft ("with Abhishake,
 *   23 Nov").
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
  /** Shown under the headline while she points at this pillar. */
  teaser: string
  /** The campaign section on the home page. `id` is its anchor. */
  section: {
    /** Lines; "|" is an extra break on phones (see BannerHeading). */
    heading: readonly string[]
    /** Its size on phones, in vw, where the photo has room for more than the usual. */
    headingSize?: number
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
    teaser: 'Every garment carries a passport. Scan it and know your denim well.',
    section: {
      heading: ['Know|your', 'denim|well.'],
      headingSize: 9.8,
      body: [
        'Each Vaapsi garment is made using 100% cotton with at least 20% recycled material, and comes with its unique Digital Product Passport.',
        'Scan it to know everything about it, from origin of material to composition, product upcycling possibilities to care instructions, and handling at end of life.',
        'All to make your wardrobe more sensible. One garment at a time.',
      ],
      image: '/brand/sections/read-the-label.jpg',
      wide: '/brand/sections/wide/read-the-label.jpg',
      focus: '100%',
      imageAlt:
        'A model in a denim jacket and jeans stands beside a hanging tag printed with a QR code and the words Scan me',
      actions: [
        { label: 'Read the label', href: '/read-the-label' },
        { label: 'Shop', href: '/shop' },
      ],
    },
    page: {
      href: '/read-the-label',
      navLabel: 'Read the label',
      title: 'Know your denim well.',
      kicker: 'Read the label',
      lede: 'Cotton is a natural material. Every main material in a Vaapsi garment is 100% cotton, and at least 20% of it is recycled.',
      body: [
        'If your wardrobe today holds a hundred garments made only from virgin materials, we want your next purchase to carry some of that burden for you: recycled cotton, so a little less is taken from the ground.',
        'Every Vaapsi piece has a Digital Product Passport, reached by the QR code on its label. It records where the materials came from, how the garment was made, how to care for it, what it could become next, and how to hand it back when it is done.',
      ],
      steps: [
        {
          title: 'Find the label',
          body: 'Every Vaapsi garment carries a QR code sewn into its care label.',
        },
        {
          title: 'Scan it',
          body: 'Your phone opens the garment’s passport. No app, no account.',
        },
        {
          title: 'Know it well',
          body: 'Origin, composition, care, repair ideas and end of life, for that exact piece.',
        },
      ],
      actions: [
        { label: 'See a passport', href: '/passport/psp_bhaane_trucker_indigo' },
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
    teaser: 'Browse all you want. Wait a month for delivery and take 10% off.',
    section: {
      heading: ['Good|fashion is', 'never|in a hurry.'],
      body: [
        'We urge you to browse all you want, but buy only what you really really like. It’s the least you can do to reduce fashion’s burden on our planet.',
        'Hey, you even get rewarded for delaying your purchase. Need we say more?',
      ],
      image: '/brand/sections/think-first.jpg',
      wide: '/brand/sections/wide/think-first.jpg',
      focus: '100%',
      imageAlt: 'A man in denim leans back against a wicker basket, one hand behind his head',
      // One way in (branding team, Dec 9): accessories and home will join
      // Men and Women, and a button each would crowd the section.
      actions: [{ label: 'Go to the shop', href: '/shop' }],
    },
    page: {
      href: '/think-first',
      navLabel: 'Think first, buy later',
      title: 'Good fashion is never in a hurry.',
      kicker: 'Think now, shop later',
      lede: 'We are not a fast fashion brand. We would rather you paused and asked whether you really need it.',
      body: [
        'So we reward the pause. Choose a delivery date a month after you order and we take 10% off the garment.',
        'And if you change your mind, you have 24 hours to cancel, free of charge. Overall, we want to make responsible buying the easy choice, not the virtuous one.',
      ],
      steps: [
        {
          title: 'Browse freely',
          body: 'Save what you like. Come back to it. Nothing here runs out on a timer.',
        },
        {
          title: 'Choose to wait',
          body: 'At checkout, pick delivery in about 30 days and save 10%.',
        },
        {
          title: 'Change your mind',
          body: 'Cancel within 24 hours of ordering at no cost.',
        },
      ],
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
    teaser: 'Repair it, rework it, make it yours. Show us and earn Vaapsi Points.',
    section: {
      heading: ['A little|creativity', 'goes a|long way.'],
      body: [
        'Extend the life of your Vaapsi garment to avoid purchasing new. Refurbish or repair with the help of your friendly neighbourhood tailor, or on your own.',
        'Share pics of your refurbished garment to earn Vaapsi Points.',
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
      lede: 'Clothes get damaged, and people want to make them their own. Both are reasons to keep a garment, not to replace it.',
      body: [
        'Take your Vaapsi piece to a tailor you trust in your neighbourhood, or do it yourself: a repair, a patch, a paint job, a new life.',
        'Then show us. We pay for some or all of the work in Vaapsi Points, because every month a garment stays in use is a month nobody had to make a new one.',
      ],
      steps: [
        {
          title: 'Repair or rework it',
          body: 'Anywhere you like, with anyone you like. Your tailor, your sewing kit, your paint.',
        },
        {
          title: 'Pick it from your purchases',
          body: 'Choose the Vaapsi garment you worked on from your order history.',
        },
        {
          title: 'Upload 3–4 photos',
          body: 'Show the finished piece and the repaired part. 100 Vaapsi Points land in your wallet.',
        },
      ],
      actions: [{ label: 'Upload your piece', href: '/refurbish/upload' }],
      placeholder: true,
    },
  },

  'pre-loved': {
    id: 'pre-loved',
    ring: ['Love Vaapsi', 'pre-loved'],
    icon: 'heart',
    pose: '/brand/hero/cut-pre-loved.webp',
    station: { x: 21.7, y: 73.9 },
    teaser: 'Buy something that was once someone’s favourite. Sell yours on.',
    section: {
      heading: ['Buy and|sell', 'among|peeps.'],
      body: [
        'It’s difficult to part with a Vaapsi garment before it reaches end-of-life. But in case you wish to, put it on sale here, while it’s still in good condition. Or buy something that was once someone’s favourite.',
        'Share the good feeling, here and now.',
      ],
      image: '/brand/sections/pre-loved.jpg',
      wide: '/brand/sections/wide/pre-loved.jpg',
      focus: '20%',
      imageAlt: 'Two friends sitting on the floor, one handing a pair of jeans to the other',
      actions: [
        // One button (branding team, Dec 9); buying and selling are on the
        // pre-loved page itself.
        { label: 'Pre-loved Store', href: '/pre-loved' },
      ],
    },
    page: {
      href: '/pre-loved',
      navLabel: 'Pre-loved',
      title: 'Buy and sell among peeps.',
      kicker: 'Love Vaapsi pre-loved',
      lede: 'Vaapsi pieces are made to last. When you are ready to move one on, someone else is ready to love it.',
      body: [],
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
    teaser: 'Worn out is not the end. Send it back and it becomes something new.',
    section: {
      heading: ['Gift your|clothes', 'a life|after life.'],
      headingSize: 8.4,
      body: [
        'Not all good things come to an end. Some continue spreading joy forever. Just return end-of-life clothes to us for recycling. Save it from going into the landfill.',
        'Earn Vaapsi points every time you do so.',
      ],
      image: '/brand/sections/recycle.jpg',
      wide: '/brand/sections/wide/recycle.jpg',
      focus: '30%',
      imageAlt: 'A smiling man carries a basket piled with folded old clothes',
      actions: [{ label: 'Recycle', href: '/recycle/request' }],
    },
    page: {
      href: '/recycle',
      navLabel: 'Recycle',
      title: 'Gift your clothes a life after life.',
      kicker: 'Return to recycle',
      lede: 'All good things come to an end, and so do clothes. When a garment can no longer do its job, send it back to us.',
      body: [
        'Because our main materials are 100% cotton, they are easier to recycle into new material, and into new categories of product as we grow. Whatever you return is recycled with a purpose instead of going to landfill.',
        'Clothes of any brand are welcome. Each pickup earns Vaapsi Points by the type and number of pieces, and Vaapsi garments earn extra when you remove the zips and buttons first.',
      ],
      steps: [
        {
          title: 'Gather what is worn out',
          body: 'Any brand. Shirts, trousers, skirts, jackets, knits.',
        },
        {
          title: 'Tell us what is in the bag',
          body: 'Pick the type and number of each. You see your points as you go: up to 30 a pickup, and you can book as many pickups as you like.',
        },
        {
          title: 'We collect it',
          body: 'A courier picks it up from your door. Points are credited once it reaches us.',
        },
      ],
      actions: [{ label: 'Recycle', href: '/recycle/request' }],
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
 * The two story bands. Full-bleed like the pillar sections: Sensibility on the
 * guide's green hopscotch frame, the story on its cream denim "aa". They open pages (Kanu's notes: "mostly
 * a copywriting thing"), so their button is an arrow, not the Canva "+", which
 * reads as "expand here".
 */
export const storyBands = {
  sensibility: {
    id: 'sensibility',
    heading: ['Sensibility', 'in action'],
    headingSize: 10.2,
    sub: 'Every step towards a brighter tomorrow.',
    image: '/brand/sections/wide/sensibility.jpg',
    imageAlt: 'Frayed denim offcuts piled on a warm beige ground',
    focus: '75%',
    tone: 'natural',
    href: '/sensibility',
    cta: 'What we mean by sensibility',
  },
  story: {
    id: 'story',
    heading: ['The|Vaapsi', 'story'],
    sub: 'A return to what makes sense.',
    image: '/brand/sections/wide/story.jpg',
    imageAlt: 'The Vaapsi infinity mark, sculpted from stitched denim',
    focus: '60%',
    tone: 'natural',
    href: '/story',
    cta: 'Read our story',
  },
} as const

export const hero = {
  headline: ['Turn to style', 'that thinks', 'like you.'],
  tagline: 'Sense in style',
  shop: { label: 'Shop', href: '/shop' },
  /** For screen readers: what the ring is. */
  ringLabel: 'The five Vaapsi ways',
  /** Seconds she holds each pose when nobody is interacting. */
  cycleSeconds: 4,
  imageAlt:
    'A model in a denim jacket and jeans, pointing to one of the five Vaapsi ways around her',
} as const

export const homeRails = {
  new: { id: 'new', heading: 'New', seeAll: { label: 'Browse all', href: '/shop?sort=newest' } },
  women: { id: 'women', heading: 'Women', seeAll: { label: 'Browse all', href: '/shop/women' } },
  men: { id: 'men', heading: 'Men', seeAll: { label: 'Browse all', href: '/shop/men' } },
} as const

export const newsletter = {
  heading: 'Stay in touch',
  body: 'New pieces, repair stories and the odd reason to wait. No more than twice a month.',
  label: 'Email address',
  placeholder: 'you@example.com',
  submit: 'Sign up',
  done: 'Thank you. You are on the list.',
  invalid: 'That email address does not look right.',
} as const

/** Read the label's passport block (branding team, Dec 9). */
export const readTheLabelPage = {
  heading: 'See a passport',
  body: 'This is what the QR code on a Vaapsi label opens: the life of one garment, from cotton to care to what it can become next.',
  scan: 'Scan the code in the picture above with your phone camera.',
  sample: 'On your phone? Open a sample passport',
  sampleNote: 'The same page the label opens, for one of our pieces.',
  sampleHref: '/passport/psp_bhaane_trucker_indigo',
} as const

/** The two copy-led pages with no brief yet. */
export const infoPages = {
  sensibility: {
    title: 'Sensibility in action.',
    banner: ['Sensibility', 'in action.'],
    kicker: 'Sensibility',
    lede: 'Every step towards a brighter tomorrow.',
    body: [
      'Sensibility is the whole idea in one word: rethink how we buy, how we wear, how we care for and how we let go of our clothes.',
      'Each of the five Vaapsi ways is one of those steps. Read the label before you buy. Take your time. Repair rather than replace. Pass it on when you are done with it. And when it is truly worn out, send it back to become something new.',
      'None of it asks you to give anything up. It asks you to choose a little more on purpose.',
    ],
    placeholder: true,
    /**
     * Responsible sourcing (user, Dec 10): where the cotton comes from. Only
     * claims already made elsewhere on the site; suppliers and certificates
     * are for Kanu to supply.
     */
    sourcing: {
      heading: 'Responsible sourcing',
      lede: 'What a piece is made of is the first choice we make about it.',
      points: [
        {
          title: '100% cotton',
          body: 'Every main material in a Vaapsi garment is cotton, which makes it easier to recycle when its life is over.',
        },
        {
          title: 'At least 20% recycled',
          body: 'Recycled cotton goes into every garment, so a little less is taken from the ground.',
        },
        {
          title: 'On the record',
          body: 'Each piece’s passport says where its materials came from. Scan the label to read it.',
        },
      ],
      link: { label: 'See how to read the label', href: '/read-the-label' },
    },
    /**
     * The balance (Kanu, Dec 9): sustainability is an equal balance of people,
     * planet and a business that pays its way. Kamal designs the final visual;
     * this is the placeholder diagram and its words.
     */
    balance: {
      heading: 'A balance of three',
      lede: 'Sensible means all three at once. Lose one and it stops making sense.',
      parts: [
        {
          id: 'social',
          label: 'People',
          body: 'Fair work for the people who make our clothes, and education for students through our partner NGOs.',
        },
        {
          id: 'environmental',
          label: 'Planet',
          body: 'Recycled cotton, garments kept in use for longer, and nothing sent to landfill that could come back.',
        },
        {
          id: 'economic',
          label: 'Business',
          body: 'A brand that pays its way, so the good it does can keep going.',
        },
      ],
      centre: 'Sensibility',
    },
  },
  story: {
    title: 'A return to what makes sense.',
    /** The title as banner lines (see BannerHeading). */
    banner: ['A return|to what', 'makes|sense.'],
    kicker: 'The Vaapsi story',
    lede: 'Vaapsi is more than a fashion brand. It is a movement towards a more conscious relationship with clothing.',
    body: [
      'The idea is simple: rethink how we buy, how we wear, how we care for and how we dispose of our clothes. Vaapsi champions circular fashion by encouraging responsible choices, longer lives for garments, pre-loved fashion and a second chance for textiles.',
      'We believe fashion should not be disposable. Every garment has a story, a purpose and the potential for another life. Through mindful shopping, repair, refurbishment, resale and recycling, Vaapsi turns everyday fashion habits into meaningful actions.',
      '“Vaapsi” means return. It is what we hope for every garment, and every customer.',
    ],
    placeholder: true,
  },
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

/**
 * /story, "Our story": the story and Work with us. /careers and /press
 * redirect to sections here.
 */
export const storyPage = {
  navLabel: 'Our story',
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
