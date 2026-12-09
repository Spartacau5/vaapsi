import { PASSPORT_NAME } from './passport'

/**
 * Copy for the /pre-loved route — the seller-side entry point.
 *
 * Two audiences read this page and they want opposite things. Someone with a
 * wardrobe to clear wants to know what they get and how much work it is.
 * Someone who followed the nav item out of curiosity wants to know why a resale
 * page exists on a brand's own site. The order below answers the first, because
 * the second is answered by the whole rest of the site.
 *
 * On the claims: nothing here quantifies the environmental case. "Keeps clothes
 * out of landfill for longer" is defensible; a percentage or a litres-of-water
 * figure is not, without a methodology behind it, and this is the kind of number
 * a regulator asks about. See PRD open questions — no LCA data exists yet.
 */
export const preLoved = {
  eyebrow: 'Pre-loved',
  title: 'Buy and sell among peeps.',
  standfirst:
    'Buy something that was once someone’s favourite, or put up a Vaapsi piece you have stopped reaching for. It keeps its passport, and someone else wears it instead of it sitting in a wardrobe.',

  /**
   * Why the brand runs resale itself rather than leaving it to a third-party
   * platform. Stated plainly, because a shopper's first assumption is that this
   * is a discount channel.
   */
  why: {
    eyebrow: 'Why we do this',
    title: 'A garment should outlast one owner',
    body: [
      'Clothes are made to last far longer than the time any one person wears them. Most of that life gets spent in a wardrobe, unworn, and then in a bin.',
      'Selling a piece back through us puts it in front of people who already want it, at a price that reflects its condition rather than its age. The garment stays in use, and the next owner pays less than they would new.',
    ],
  },

  /**
   * The seller sequence. Deliberately the same shape and vocabulary as the
   * buyer-facing passport steps on the home page — declared, inspected,
   * verified, relisted — because it is the same process seen from the other end.
   * A seller who reads this and later opens their garment's record sees their own
   * words in the first step.
   */
  how: {
    eyebrow: 'How selling works',
    title: 'Four steps, and it stays with you until it sells',
    steps: [
      {
        verb: 'Show us',
        body: `Pick the piece from your purchases and photograph its label and the piece itself. The label confirms it is ours, and your note on its condition becomes the next entry in its ${PASSPORT_NAME.singular}.`,
      },
      {
        verb: 'Set your price',
        body: 'We suggest a range from its age and condition. You choose the price; we only flag one that looks like a typo.',
      },
      {
        verb: 'It goes live',
        body: 'Listed on Pre-loved straight away, with your photos and its history. You keep it at home.',
      },
      {
        verb: 'Post it, get paid',
        body: 'When someone buys it, we email a prepaid label. You are paid once it reaches them. Not sold in 30 days? You choose: relist, donate or recycle.',
      },
    ],
  },

  /** What we take and what we do not. The question every seller asks second. */
  accepts: {
    eyebrow: 'What we take',
    title: 'Vaapsi pieces, in wearable condition',
    yes: [
      'Anything originally bought from Vaapsi, at any age.',
      'Worn, washed and visibly used — condition is graded, not a barrier.',
      'Repaired pieces. A repair is part of the record, not a mark against it.',
    ],
    no: [
      'Other brands. Not yet — authentication is per-brand work and we would rather do it properly than broadly.',
      'Pieces beyond wearing or repair. We will tell you how to recycle them instead.',
    ],
  },

  /**
   * The grid of what is actually here.
   *
   * The page argued for resale for three sections; this is the part that lets
   * someone act on it. It sits above the "what we take" section because a
   * shopper who is browsing rather than selling should not have to read the
   * intake rules to reach the stock.
   *
   * **This is where condition grades live.** They are off the general shop grid
   * now — new stock has no grade to show — so the pre-loved grid is the surface
   * that states them.
   */
  grid: {
    eyebrow: 'Available now',
    title: 'Pre-loved, in stock',
    lede: 'Every piece here is one of one, graded by hand, and sold with its record attached.',
    cta: 'See everything pre-loved',
    ctaHref: '/shop',
    /** When the adapter returns nothing. Honest, not a dead grid. */
    empty: 'Nothing pre-loved is in stock right now.',
  },

  /**
   * The CTA.
   *
   * **Not a fake sign-in form.** Auth does not exist in this codebase (see
   * docs/integration.md) and seller accounts are a later batch. A stubbed login
   * that goes nowhere reads as broken; worse, it makes everyone believe the
   * seller flow is finished and the phase that builds it stops being taken
   * seriously. So the button says what it is and the page says when it opens.
   */
  cta: {
    buy: 'Buy pre-loved',
    /** On this page: green scrolls. */
    buyHref: '#buy',
    sell: 'Sell your Vaapsi',
    /** Selling starts from a delivered purchase: that proves the piece is ours. */
    sellHref: '/sell',
    sellNote: 'Only pieces delivered to you can be sold.',
  },

  /**
   * How we grade (#condition) and how we check (#authentication): sections of
   * this page now. They were the /condition and /authentication pages.
   */
  grading: {
    title: 'How we grade condition',
    lede: 'Every pre-loved piece carries one of five grades. They describe wear plainly, and the photographs back them up.',
  },
  authentication: {
    title: 'How we check every piece',
    lede: 'Every piece that comes back through Vaapsi is checked by hand before it is listed again.',
    sections: [
      {
        title: 'Provenance first',
        body: 'A Vaapsi piece carries a passport: where it was made, what it is made of, who has owned it. We match the garment to its record before anything else.',
      },
      {
        title: 'Then the garment',
        body: 'Seams, fabric, trims and label are checked against the original specification. Wear is graded and photographed.',
      },
    ],
  },

  /**
   * On a pre-loved product page (Kanu, Dec 3): what the seller has confirmed,
   * shipping shared 50/50, and price plus GST.
   */
  protection: {
    heading: 'Buyer protection',
    items: [
      'The seller has confirmed it is undamaged beyond what is listed, will arrive washed and clean, and has nothing harmful added.',
      'Not as described, or damaged in delivery? Tell us within 48 hours for a full refund.',
    ],
    shipping: (half: string) => `Shipping ${half}: your half. The seller pays the other half.`,
    gst: 'You pay the price plus GST: 5% up to ₹2,500, 18% above.',
  },

  /**
   * /sell: what you can sell, and nothing else (Kanu, Dec 3).
   *
   * Only delivered pieces that are not already on Pre-loved. No order
   * statuses, no badges: pieces on their way or already listed are simply not
   * here, and one line says why.
   */
  sellPicker: {
    eyebrow: 'Pre-loved',
    title: 'Sell a piece',
    rule: 'Only pieces that have been delivered to you can be sold. Pick one to start.',
    action: 'Sell',
    actionLabel: (name: string) => `Sell your ${name.toLowerCase()}`,
    empty: 'Nothing to sell yet. Pieces appear here once they have been delivered to you.',
    emptyAction: 'Browse pre-loved',
    howLink: 'How selling works',
  },
} as const
