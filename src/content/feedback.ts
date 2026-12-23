/**
 * Ratings and feedback (user, Dec 22): stars and an optional comment, asked in
 * three places. Kept that short on purpose: no per-aspect ratings.
 *
 * - On a delivered purchase.
 * - After checkout: the shopping itself. The pieces have not arrived, so
 *   those are rated later, from Your purchases.
 * - While selling a piece on: the purchase again, and why it is being sold.
 */
export type SaleReasonId =
  'fit' | 'quality' | 'not_expected' | 'rarely_worn' | 'style' | 'space' | 'money' | 'other'

export type SaleProblemId = 'too_small' | 'too_big' | 'fabric' | 'making' | 'colour' | 'photos'

export const feedbackCopy = {
  /** One word per star, shown beside the overall rating. */
  words: ['Poor', 'Not great', 'Fine', 'Good', 'Love it'],
  stars: (n: number) => `${n} out of 5`,
  overall: 'Overall satisfaction',
  optional: 'Optional',
  close: 'Close',
  submit: 'Send feedback',
  needsStars: 'Pick a star rating to send.',
  done: 'Done',

  /** On the purchase card and in its pop-up. */
  purchase: {
    prompt: 'Rate this piece',
    rated: 'Your rating',
    edit: 'Edit',
    editLabel: (name: string) => `Edit your rating of ${name}`,
    starLabel: (name: string, n: number) => `Rate ${name} ${n} out of 5`,
    title: 'How was it?',
    commentLabel: 'Tell us more',
    commentPlaceholder: 'What you love about it, or what we could do better',
    thanksTitle: 'Thank you',
    thanksBody: 'Your feedback helps us make the next one better.',
  },

  /** The thank-you pop-up after checkout. */
  order: {
    title: 'Thank you for your order',
    lede: 'How was shopping with us today? You can rate the pieces from Your purchases once they arrive.',
    commentLabel: 'Tell us more',
    commentPlaceholder: 'Anything that was confusing, missing or worked well',
    skip: 'Not now',
    thanksTitle: 'Thanks for telling us',
    thanksBody: 'Your order is confirmed. The details are on this page.',
  },

  /** A step of the sell flow. */
  sale: {
    heading: 'Before you let it go',
    lede: 'This is for us, so we can make better pieces. Buyers never see it, and it does not change your price.',
    ratingHeading: 'How was your purchase?',
    reasonsHeading: 'Why are you selling it?',
    reasonsHelp: 'Pick all that apply.',
    reasons: [
      { id: 'fit', label: 'It does not fit' },
      { id: 'quality', label: 'The quality let me down' },
      { id: 'not_expected', label: 'Not what I expected' },
      { id: 'rarely_worn', label: 'I rarely wear it' },
      { id: 'style', label: 'My style has changed' },
      { id: 'space', label: 'Making space' },
      { id: 'money', label: 'For the money' },
      { id: 'other', label: 'Something else' },
    ] as ReadonlyArray<{ id: SaleReasonId; label: string }>,
    /** Asked only when a reason or a low rating says something was wrong. */
    problemsHeading: 'What was wrong with it?',
    problems: [
      { id: 'too_small', label: 'Too small' },
      { id: 'too_big', label: 'Too big' },
      { id: 'fabric', label: 'Fabric or feel' },
      { id: 'making', label: 'Stitching, buttons or zips' },
      { id: 'colour', label: 'Colour faded or ran' },
      { id: 'photos', label: 'Looked different in the photos' },
    ] as ReadonlyArray<{ id: SaleProblemId; label: string }>,
    commentLabel: 'Tell us more',
    commentPlaceholder: 'What would have made you keep it?',
    missing: 'Add an overall rating and at least one reason to carry on.',
    back: 'Back',
    submit: 'See what it is worth',
    busy: 'Reading your photographs…',
  },
} as const

/** Reasons that mean the piece itself fell short. */
export const FAULT_REASONS: readonly SaleReasonId[] = ['fit', 'quality', 'not_expected']
/** At or below this overall rating we ask what was wrong. */
export const LOW_RATING = 2
