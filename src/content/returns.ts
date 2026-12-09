/**
 * Returns: the rules and the request (Kanu, Dec 9 call). Rules in
 * lib/returns.ts.
 */
export type ReturnReasonId = 'defect' | 'damaged' | 'not_as_described'

export const returnsCopy = {
  /** On the purchase card while the window is open. */
  action: 'Report a problem',
  requested: 'Return requested',
  requestedNote: 'We are looking at your photos and will reply within 2 working days.',

  /** The request, /account/returns/[lineId]. */
  eyebrow: 'Report a problem',
  title: (name: string) => `Something wrong with your ${name.toLowerCase()}?`,
  lede: {
    new: 'New pieces can be returned within 14 days of delivery if they have a manufacturing defect or were damaged in delivery.',
    pre_loved:
      'Pre-loved pieces can be returned within 48 hours of delivery if they are not as described or were damaged in delivery.',
  },
  notCovered:
    'We cannot take returns for fit or a change of mind. The size guide on every product page is there to help you choose.',
  back: 'Your purchases',

  reasonHeading: '1. What is wrong?',
  reasons: {
    new: [
      {
        id: 'defect',
        label: 'Manufacturing defect',
        note: 'A seam, stitch, button, zip or the fabric itself.',
      },
      { id: 'damaged', label: 'Damaged in delivery', note: 'Torn, stained or crushed on arrival.' },
    ],
    pre_loved: [
      {
        id: 'not_as_described',
        label: 'Not as described',
        note: 'Condition, size or flaws differ from the listing.',
      },
      { id: 'damaged', label: 'Damaged in delivery', note: 'Torn, stained or crushed on arrival.' },
    ],
  },
  detailHeading: '2. Tell us what happened',
  detailLabel: 'Describe the problem',
  detailPlaceholder: 'The stitching on the left pocket came apart after the first wear…',
  photosHeading: '3. Show us',
  photosHelp: (min: number, max: number) =>
    `Add ${min} to ${max} photos: the whole piece, and close-ups of the problem.`,
  photoAdd: 'Add photos',
  photoRemove: (n: number) => `Remove photo ${n}`,
  submit: 'Send for review',
  missingReason: 'Pick what is wrong first.',
  missingDetail: 'Tell us what happened.',
  missingPhotos: (min: number) => `Add at least ${min} photos.`,

  doneTitle: 'Sent for review',
  doneBody:
    'We will look at your photos and reply within 2 working days. If we can take it back, we collect it from your door and refund your original payment method once it reaches us.',
  doneBack: 'Back to your purchases',

  /** Before buying: product page and checkout. */
  sizeWarning: 'Check the size guide before you buy: we take returns for defects, not for fit.',
  sizeWarningCheckout:
    'Please check your sizes. Returns are for manufacturing defects or delivery damage only, not for fit.',
  sizeGuide: 'Size guide',
} as const
