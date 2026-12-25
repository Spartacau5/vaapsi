/**
 * ============================================================================
 * ACCOUNT, PURCHASES AND RESALE — COPY
 * ============================================================================
 *
 * The through-line: **you can only sell back something you bought here.** Every
 * string in this file either states that, follows from it, or gets out of its
 * way.
 *
 * That rule is why the resale flow has no sign-up and no listing form. The
 * seller photographs the garment, and the photographs do two jobs at once —
 * they prove it is ours, and they are what the condition and the price are read
 * from. So the copy never asks anyone to "create a listing"; it asks them to
 * show us the thing.
 *
 * ⚠️ **The assessment is a demonstration, not a valuation.** There is no model
 * behind it (see `lib/data/resale`). The copy says so where a seller could
 * otherwise reasonably believe a number is a promise, and it never says
 * "AI-powered" as though that were a disclosure.
 */

export const accountCopy = {
  menu: {
    trigger: 'Your account',
    demoNote: 'Demo account — no sign-in yet',
    /**
     * Typed as one shape rather than left to inference, so `note` exists on
     * every member and a consumer can read it without narrowing five variants.
     */
    items: [
      {
        label: 'Your account',
        href: '/account',
        // One page for everything that describes you: the three used to be
        // separate pages of two or three lines each.
        note: 'Details, addresses and payment',
      },
      {
        label: 'Your purchases',
        href: '/account/purchases',
        // Says the connection out loud rather than leaving a "Sell something"
        // action orphaned elsewhere with no route into it.
        note: 'Track an order, or sell a piece',
      },
      {
        label: 'Loyalty',
        href: '/account/points',
        note: 'Spend, share with your circle, or give',
      },
      { label: 'Favourites', href: '/favourites', note: undefined },
    ] as ReadonlyArray<{ label: string; href: string; note: string | undefined }>,
  },

  hub: {
    eyebrow: 'Your account',
    title: 'Your account',
    /** Jump links at the top of the page, one per section below. */
    sectionsLabel: 'On this page',
    /** The other two places an account holds, linked from the foot. */
    elsewhere: 'Also in your account',
    demoTitle: 'This is a demo account',
    demoBody:
      'Sign-in is not built yet, so everything here belongs to one fixture shopper. The purchases below are real fixture orders, and the resale flow they lead into works end to end.',
  },

  purchases: {
    eyebrow: 'Your account',
    title: 'Your purchases',
    lede: 'Everything you have bought from us. Once a piece is delivered, you can sell it on Pre-loved.',
    /** Two views of the same cards: everything, or only what can be sold. */
    filtersLabel: 'Show',
    filterAll: 'All purchases',
    filterReady: 'Ready to sell',
    howLink: 'How selling works',
    /**
     * Ready to sell: where every Sell link lands (/sell redirects here). Only
     * delivered pieces not already being sold (Kanu, Dec 3).
     */
    ready: {
      lede: 'Only pieces that have been delivered to you can be sold. Pick one to start.',
      empty: 'Nothing to sell yet. Pieces appear here once they have been delivered to you.',
      emptyAction: 'Browse pre-loved',
    },
    empty: 'You have not bought anything yet.',
    emptyAction: 'Have a look at what is new',

    orderRef: (reference: string) => `Order ${reference}`,
    placedOn: (date: string) => `Placed ${date}`,
    deliveredTo: (where: string) => `Delivered to ${where}`,
    paid: 'Paid',
    /** The action on each line. The whole point of this page. */
    /**
     * Just "Sell" (Kanu, Dec 3): "Sell this back" read as selling it back to
     * Vaapsi, when it goes on Pre-loved to another person. Sits under the price.
     */
    sellAction: 'Sell',
    sellActionLabel: (name: string) => `Sell your ${name.toLowerCase()} on Pre-loved`,
    /** Not delivered yet: no Sell, just this. */
    arriving: 'Arriving soon',
    arrivingNote: 'You can sell it once it has been delivered.',
    cancelled: 'Cancelled',
    cancelledNote: 'This order was cancelled.',
    /** When it has already been sent back. */
    resaleInProgress: 'Being sold',
    resaleInProgressNote:
      'Live on Pre-loved. Keep it at home; we will email a prepaid label when it sells.',
    /** A listing made in this browser (see lib/store/listings). */
    listedTitle: (price: string) => `Live on Pre-loved for ${price}`,
    listedNote: 'Keep it at home until it sells. We will email a prepaid label.',
    listedView: 'See listing',
    listedWithdraw: 'Take it down',
    statuses: {
      placed: 'Placed',
      dispatched: 'On its way',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
  },

  /**
   * ============================================================================
   * THE RESALE FLOW
   * ============================================================================
   *
   * Five steps, and the order matters. Photographs come *first*, because they
   * are the authorisation — everything after them is conditional on the garment
   * being ours. Asking for a price before we know what the thing is would be
   * asking a stranger to name a number for an unidentified object.
   */
  sell: {
    eyebrow: 'Sell it back',
    title: (name: string) => `Sell your ${name}`,
    /** States the provenance rule in the first line a seller reads. */
    lede: 'You bought this from us, so we already know what it is, what you paid and when. Show us its condition and we will tell you what it is worth.',

    /** The honest framing of what the read actually is. */
    disclosure:
      'The read below is a demonstration built on your order — its age, its fabric and what you tell us. There is no valuation model behind it yet, and nothing is final until someone buys the piece.',

    steps: {
      photos: 'Show us the piece',
      declare: 'Anything we should know',
      why: 'Why you are selling',
      quote: 'What it is worth',
      price: 'Your price',
    },

    photos: {
      heading: 'Show us the piece',
      lede: 'Five frames. The first two are what let us list it without an account — the label proves it is ours, the flat shot proves it is this one.',
      required: 'Needed',
      optional: 'Optional',
      add: 'Add photo',
      added: 'Added',
      remove: 'Remove',
      upload: 'Upload',
      replace: 'Replace',
      /** The demo shortcut. Named as one. */
      simulate: 'Use a sample photo',
      simulateNote:
        'Photos stay on this device in the demo; nothing is uploaded to a server yet. No camera handy? "Use a sample photo" stands in for one.',
    },

    declare: {
      heading: 'Anything we should know',
      lede: 'Marks, repairs, a hem taken up. Telling us costs you nothing extra — a flaw you declare is priced exactly the same as one we find, and declaring it is what makes the listing believable to a buyer.',
      placeholder: 'A small ink mark on the back pocket',
      add: 'Add',
      none: 'Nothing to declare',
      customisationsLabel: 'I had something added to it',
      customisationsNote:
        'Embroidery, patches, a charm. Additions raise the price here rather than lowering it — a piece nobody else has is worth more, not less.',
      additions: {
        pick: 'What was added? Tick all that apply.',
        kinds: {
          embroidery: { label: 'Embroidery', placeholder: 'Floral motif on the back yoke' },
          patches: { label: 'Patches', placeholder: 'Two woven patches on the knees' },
          charms: { label: 'Charms', placeholder: 'Brass charm on the belt loop' },
          fabric: { label: 'Added fabric', placeholder: 'Block-print panel on the pocket' },
          other: { label: 'Something else', placeholder: 'Hand-painted cuffs' },
        },
        noteLabel: 'What is it, and where?',
        photo: 'Add a photo',
        photoReplace: 'Change photo',
        photoRemove: 'Remove photo',
        photoHelp:
          'A clear close-up lets us price it in full. Without one it counts at half until we can see it.',
        /** The backend note, kept honest about what happens today. */
        reviewNote:
          'In the demo, photos stay on this device. Later, an automated check will read them to judge the work and inform the price.',
      },
    },

    quote: {
      heading: 'What it is worth',
      verified: 'Confirmed as yours',
      uncertain: 'We need a closer look',
      noMatch: 'We could not confirm this',
      conditionLabel: 'Our read of the condition',
      flawsLabel: 'What we found',
      flawsNote: 'Each one is priced separately, so you can see exactly what it costs.',
      declaredByYou: 'You told us',
      foundByUs: 'We spotted this',
      additionsLabel: 'What you added',
      factorsLabel: 'How we got there',
      rangeLabel: 'Pieces like this sell for',
      /** Emphasises that the range is the market, not our offer. */
      rangeNote:
        'That is what comparable pieces have gone for, not an offer from us. You set the price.',
    },

    price: {
      heading: 'Your price',
      label: 'Ask for',
      useSuggested: 'Use the middle of the range',
      /** The out-of-bounds flag. A warning, never a block. */
      flagTitle: 'Worth a second look',
      payoutLabel: 'You would receive',
      payoutNote: (percent: number) => `After our ${percent}% share of the sale.`,
      /** The breakdown under the price (Kanu, Dec 3). */
      breakdown: {
        price: 'Your price',
        fee: (percent: number) => `Vaapsi facilitation fee (${percent}%)`,
        shipping: 'Your half of shipping',
        shippingNote: (total: string) => `Shipping is ${total}, split equally with the buyer.`,
        receive: 'You receive',
      },
      payoutHeading: 'How would you like to be paid?',
      payoutOptions: [
        {
          id: 'bank',
          label: 'To my bank account',
          note: (days: number) =>
            `About ${days} days after the buyer receives it, to the account on file.`,
        },
        {
          id: 'points',
          label: 'As Vaapsi Points',
          note: () =>
            'One point for every rupee, in your circle once the buyer receives it. Spend them on Vaapsi pieces.',
        },
        {
          id: 'split',
          label: 'Half and half',
          note: () => 'Half to your bank account, half as Vaapsi Points.',
        },
      ],
      checksHeading: 'Before you list it, please confirm',
      checks: [
        { id: 'undamaged', label: 'The piece is not damaged beyond what I have declared.' },
        { id: 'clean', label: 'I will send it washed and clean.' },
        {
          id: 'safe',
          label: 'Nothing harmful has been added to it: no chemicals, coatings or substances.',
        },
      ],
      checksMissing: 'Tick all three to list it.',
      submit: 'List it on Pre-loved',
      submitNote:
        'It goes live straight away and stays with you. When someone buys it, we email a prepaid label and you post it to them.',
    },

    /**
     * Shown as soon as a piece is picked (Kanu, Dec 3): the fee, shipping,
     * payout, and what the buyer is promised, before any photos.
     */
    rules: {
      heading: 'How selling works',
      items: (percent: number, days: number) => [
        `Vaapsi keeps a ${percent}% facilitation fee when it sells.`,
        'Shipping is split 50/50 with the buyer. We email you a prepaid label.',
        `You are paid about ${days} days after the buyer receives it: to your bank, as Vaapsi Points, or half of each.`,
        'Buyers are protected: you confirm the piece is undamaged, washed and free of anything harmful.',
      ],
      /** The gate (user, Dec 10): all four ticked before photos open. */
      gateLede: 'Read and tick each one to start adding photos.',
      gateProgress: (done: number, total: number) => `${done} of ${total} ticked`,
      agreed: 'You have agreed to how selling works',
      locked: 'Tick all the points under “How selling works” to add photos.',
      termsSummary: 'Seller terms and buyer protection',
      terms: [
        'List only Vaapsi pieces you bought from us and have received.',
        'Describe the piece honestly and declare every flaw. Declared flaws never lower the price more than undeclared ones found later.',
        'Keep the piece until it sells, then post it within 3 days using the prepaid label.',
        'If the buyer reports it damaged, dirty or not as described within 48 hours, they get a full refund and the piece comes back to you; no payout is made.',
        'Pre-loved pieces earn no refurbish or Make it your own points.',
        'Draft terms, to be confirmed.',
      ],
    },

    done: {
      eyebrow: 'Listed',
      title: 'Your piece is live on Pre-loved',
      body: 'Keep it at home until it sells. When someone buys it, we email you a prepaid label; you are paid once it reaches them. If it has not sold in 30 days, we will ask whether you want to relist it, donate it or send it to recycling.',
      reference: 'Reference',
      backAction: 'Back to your purchases',
      viewAction: 'See it on Pre-loved',
    },

    blocked: {
      title: 'We need to see the label',
      body: 'Without a readable Vaapsi label we cannot confirm the piece is one of ours, and the label is what stands in for signing in. Add that frame and we will take another look.',
    },
  },

  addresses: {
    eyebrow: 'Your account',
    title: 'Addresses',
    lede: 'Where your orders go, and where a prepaid resale label is sent.',
    default: 'Default',
    addAction: 'Add an address',
  },

  payment: {
    eyebrow: 'Your account',
    title: 'Payment methods',
    lede: 'Cards we hold for checkout, and where a resale payout lands.',
    default: 'Default',
    expires: (expiry: string) => `Expires ${expiry}`,
    addAction: 'Add a card',
    /** Said plainly, because a demo holding card data would be a real problem. */
    demoNote:
      'Demo data. Only a brand and the last four digits are ever held here — never a full card number.',
  },

  details: {
    eyebrow: 'Your account',
    title: 'Your details',
    lede: 'Who your orders and resale payouts are for.',
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    demoNote: 'Read-only in the demo. Editing needs the account service.',
  },
} as const

/**
 * Our facilitation fee on a resale, as a percentage. Kanu, Dec 3: 10–15%;
 * 10 to make selling attractive (Kanu, Dec 9 call).
 */
export const RESALE_COMMISSION_PERCENT = 10

/**
 * Shipping on a pre-loved sale, in paise, split equally between buyer and
 * seller (Kanu, Dec 3; 50/50 confirmed Dec 6). ⚠️ Placeholder amount.
 */
export const RESALE_SHIPPING_INR = 12_000
export const RESALE_SHIPPING_SELLER_SHARE = 0.5

/** Days after the buyer receives it before a bank payout lands. */
export const RESALE_PAYOUT_DAYS = 7

/** Bank, points, or half of each (Kanu, Dec 9). */
export type PayoutMethod = 'bank' | 'points' | 'split'

/** What the seller receives: price, less the fee, less their half of shipping. */
export function resalePayout(askingInr: number): {
  feeInr: number
  shippingInr: number
  payoutInr: number
} {
  const feeInr = Math.round((askingInr * RESALE_COMMISSION_PERCENT) / 100)
  const shippingInr = Math.round(RESALE_SHIPPING_INR * RESALE_SHIPPING_SELLER_SHARE)
  return { feeInr, shippingInr, payoutInr: Math.max(0, askingInr - feeInr - shippingInr) }
}
