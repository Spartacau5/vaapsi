import { rupees } from '@/lib/format/currency'
import type {
  Measurements,
  Product,
  ProductCategory,
  ProductColor,
  Gender,
  Size,
} from '@/lib/types'

/**
 * The trial catalogue: the eight pieces the brand team supplied for the
 * December test (the "ecom" folder of their Dec 2026 hand-off).
 *
 * ## Why an overlay and not new fixtures
 *
 * The eight replace the old `new` stock **in place**: each takes over an
 * existing product's id, so the account's order history, the passports and the
 * resale fixtures, all of which point at ids, keep resolving. Slugs, titles,
 * prices and imagery are the brand team's; everything the overlay does not set
 * (measurements, seller, passport link) carries over from the product it
 * replaces.
 *
 * One frame per piece for now, the brand team's hanger shot on the natural
 * wall. The gallery copes with a single image; the full shot list arrives with
 * the January photoshoot.
 *
 * Pre-loved stock is untouched. NOTE for the dev team: those fixtures carry
 * other labels (Levi's, Bhaane...), but the decision is that only Vaapsi pieces
 * can be resold. Expect them to be replaced by real listings.
 */

/** Label transcription for all trial stock: the brand guarantee. */
const COMPOSITION = '80% cotton, 20% recycled cotton'

const ALPHA: readonly Size[] = ['XS', 'S', 'M', 'L', 'XL'].map((label) => ({
  label,
  system: 'IN' as const,
  normalized: label.toLowerCase(),
}))
const WAIST: readonly Size[] = ['28', '30', '32', '34', '36'].map((w) => ({
  label: `W${w}`,
  system: 'IN' as const,
  normalized: `w${w}`,
}))
const ONE_SIZE: readonly Size[] = [{ label: 'One size', system: 'IN', normalized: 'one_size' }]

type TrialPiece = {
  /** Slug of the base product whose id and history this piece takes over. */
  replaces: string
  slug: string
  title: string
  category: ProductCategory
  subcategory: string
  gender: Gender
  priceRupees: number
  sizes: readonly Size[]
  alt: string
  measurements?: Measurements
}

/**
 * Order is the order of the brand team's files, which is also how the home
 * page's NEW rail reads.
 */
const TRIAL: readonly TrialPiece[] = [
  {
    replaces: 'chandra-denim-blazer',
    slug: 'cropped-denim-jacket',
    title: 'Cropped denim jacket',
    category: 'outerwear',
    subcategory: 'Denim jacket',
    gender: 'women',
    priceRupees: 2_500,
    sizes: ALPHA,
    alt: 'Cropped mid-indigo denim jacket with rolled cuffs, on a wooden hanger against a warm wall',
  },
  {
    replaces: 'saraswati-wide-leg-jean',
    slug: 'denim-shirt-dress',
    title: 'Denim shirt dress',
    category: 'dresses',
    subcategory: 'Shirt dress',
    gender: 'women',
    priceRupees: 2_500,
    sizes: ALPHA,
    alt: 'Mid-indigo denim shirt dress with a tie belt and rolled sleeves, on a hanger',
    measurements: { chest: 96, waist: 78, length: 112, sleeveLength: 34 },
  },
  {
    replaces: 'sindhu-denim-overshirt',
    slug: 'denim-blouse',
    title: 'Denim blouse',
    category: 'tops',
    subcategory: 'Blouse',
    gender: 'women',
    priceRupees: 1_500,
    sizes: ALPHA,
    alt: 'Soft denim blouse with a split neck, gathered yoke and balloon sleeves, on a hanger',
    measurements: { chest: 104, length: 66, sleeveLength: 58 },
  },
  {
    replaces: 'godavari-tapered-jean',
    slug: 'denim-belt',
    title: 'Denim belt',
    category: 'accessories',
    subcategory: 'Belt',
    gender: 'unisex',
    priceRupees: 900,
    sizes: ALPHA.filter((size) => ['s', 'm', 'l'].includes(size.normalized)),
    alt: 'Denim belt with a brushed metal buckle, hanging from a green wall hook',
    measurements: { length: 110 },
  },
  {
    replaces: 'krishna-denim-tote',
    slug: 'denim-tote-bag',
    title: 'Denim bag',
    category: 'accessories',
    subcategory: 'Tote bag',
    gender: 'unisex',
    priceRupees: 2_200,
    sizes: ONE_SIZE,
    alt: 'Mid-indigo denim tote bag with long handles, hanging from a green wall hook',
  },
  {
    replaces: 'yamuna-chambray-shirt',
    slug: 'denim-shirt',
    title: 'Denim shirt',
    category: 'tops',
    subcategory: 'Shirt',
    gender: 'men',
    priceRupees: 1_500,
    sizes: ALPHA,
    alt: 'Mid-indigo denim shirt with one chest pocket and rolled cuffs, on a hanger',
  },
  {
    replaces: 'indus-straight-jean',
    slug: 'easyfit-jeans',
    title: 'Easyfit jeans',
    category: 'bottoms',
    subcategory: 'Straight jeans',
    gender: 'unisex',
    priceRupees: 2_800,
    sizes: WAIST,
    alt: 'Straight-leg mid-wash jeans on a wooden trouser hanger',
  },
  {
    replaces: 'kaveri-trucker-jacket',
    slug: 'denim-jacket',
    title: 'Denim jacket',
    category: 'outerwear',
    subcategory: 'Trucker jacket',
    gender: 'men',
    priceRupees: 2_500,
    sizes: ALPHA,
    alt: 'Classic mid-indigo trucker jacket with two flap pockets, on a hanger',
  },
]

/** Base `new` stock with no trial piece to stand in for. Hidden for the trial. */
const RETIRED = new Set(['kaveri-chore-jacket'])

/** Shot ratio of the brand team's hanger frames (1086 × 1448). */
const PORTRAIT_3_4 = 3 / 4

/**
 * `wash` is the one colour every trial piece is shot in. Passed in rather than
 * declared here because swatch hexes may only live in `products.ts` (see the
 * token hygiene test).
 */
export function applyTrialCatalogue(
  base: readonly Product[],
  wash: ProductColor,
): readonly Product[] {
  const MID_INDIGO = wash
  const bySlug = new Map(TRIAL.map((piece) => [piece.replaces, piece]))
  return base
    .filter((product) => !RETIRED.has(product.slug))
    .map((product) => {
      const piece = bySlug.get(product.slug)
      if (piece === undefined) return product
      const price = rupees(piece.priceRupees)
      return {
        ...product,
        slug: piece.slug,
        title: piece.title,
        category: piece.category,
        subcategory: piece.subcategory,
        gender: piece.gender,
        color: MID_INDIGO,
        composition: COMPOSITION,
        colorVariants: [
          {
            color: MID_INDIGO,
            sizes: piece.sizes,
            availability: 'available' as const,
            priceInr: null,
            images: [],
          },
        ],
        measurements: piece.measurements ?? product.measurements,
        size: piece.sizes[Math.min(2, piece.sizes.length - 1)] ?? product.size,
        priceInr: price,
        availability: 'available' as const,
        images: [
          {
            id: `img_${piece.slug}_1`,
            url: `/products/${piece.slug}/1-primary.jpg`,
            alt: piece.alt,
            kind: 'primary' as const,
            aspectRatio: PORTRAIT_3_4,
          },
        ],
      }
    })
}

/** Old slug → trial slug, for fixtures that refer to a product by slug. */
export const TRIAL_SLUGS: ReadonlyMap<string, string> = new Map(
  TRIAL.map((piece) => [piece.replaces, piece.slug]),
)
