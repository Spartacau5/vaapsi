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
 * Three frames per piece for now: the brand team's hanger shot on the natural
 * wall, and two close-ups cropped from it (`2-upper.jpg`, `3-detail.jpg`, cut
 * once by hand, Dec 2026). No back views exist yet; the full shot list arrives
 * with the January photoshoot, and its frames replace the crops.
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
/** A unisex piece carries both ladders; `fit` keeps a women's M and a men's M apart. */
const WOMEN_AND_MEN: readonly Size[] = (['women', 'men'] as const).flatMap((group) =>
  ALPHA.map((size) => ({
    label: `${group === 'women' ? 'Women' : 'Men'}'s ${size.label}`,
    system: size.system,
    normalized: `${group}_${size.normalized}`,
    fit: { group, label: size.label, normalized: size.normalized },
  })),
)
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
  /** Shown under the title on the product page. */
  description: string
  measurements?: Measurements
  /**
   * Washes offered besides the one in the photograph, so the card's colour
   * dots have something to choose between. Mock: there is one frame per
   * piece, so picking another wash does not change the photograph yet.
   */
  moreWashes?: readonly Wash[]
  /** The wash in the photograph, when it is not mid indigo. */
  wash?: Wash
  /** Overrides the base product's listing date, e.g. for a later addition. */
  listedAt?: string
  /**
   * Sold out in every size: shows the shop's "Out of stock" card (greyed,
   * with a back-in-stock bell). The home rows leave sold-out pieces out.
   */
  outOfStock?: true
}

/** The palette keys a trial piece may name. Hexes live in products.ts. */
export type Wash = 'raw' | 'indigo' | 'midWash' | 'washedBlue' | 'lightWash' | 'ecru' | 'black'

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
    description:
      'A cropped jacket in mid-indigo denim, cut to sit at the waist. Two flap pockets, metal buttons and cuffs made for rolling.',
    moreWashes: ['ecru'],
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
    description:
      'A shirt dress in mid-indigo denim with a full button front and a tie belt to shape the waist. Roll the sleeves, or wear them down.',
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
    description:
      'A soft denim blouse with a split neck, a gathered yoke and full balloon sleeves. Easy over jeans, or tucked into a skirt.',
    measurements: { chest: 104, length: 66, sleeveLength: 58 },
    outOfStock: true,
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
    description:
      'A denim belt with topstitched edges, metal eyelets and a brushed metal buckle. Wears with everything blue, and everything that is not.',
    measurements: { length: 110 },
    outOfStock: true,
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
    description:
      "A roomy denim tote with long handles that sit easily on the shoulder. Big enough for a day's things, and then some.",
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
    description:
      'A classic denim shirt with one chest pocket and a full button front. Wear it buttoned up, or open over a tee.',
    moreWashes: ['washedBlue'],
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
    description:
      'Straight-leg jeans with an easy fit through the hip and thigh. Classic five pockets in a mid wash, made to wear in.',
    moreWashes: ['raw', 'lightWash'],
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
    description:
      'The classic trucker jacket in mid-indigo denim: two flap chest pockets, side pockets and metal buttons. One to keep for years.',
    moreWashes: ['black', 'lightWash'],
  },
  // Dummy piece (user, Dec 10): placeholder copy, price and photographs, the
  // last recoloured from the denim shirt's. Sold in women's and men's sizes.
  {
    replaces: 'kaveri-chore-jacket',
    slug: 'denim-overshirt',
    title: 'Denim overshirt',
    category: 'tops',
    subcategory: 'Overshirt',
    gender: 'unisex',
    priceRupees: 2_200,
    sizes: WOMEN_AND_MEN,
    wash: 'black',
    listedAt: '2026-12-10T09:00:00.000Z',
    alt: 'Washed black denim overshirt with one flap pocket and rolled cuffs, on a wooden hanger',
    description:
      "An easy overshirt in washed black denim, made for everyone and cut in both women's and men's sizes. Button it up, or layer it open.",
    measurements: { chest: 112, shoulder: 46, length: 74, sleeveLength: 61 },
  },
]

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
  palette: Readonly<Record<Wash, ProductColor>>,
): readonly Product[] {
  const MID_INDIGO = wash
  const bySlug = new Map(TRIAL.map((piece) => [piece.replaces, piece]))
  return base.map((product) => {
    const piece = bySlug.get(product.slug)
    if (piece === undefined) return product
    const price = rupees(piece.priceRupees)
    const stock = piece.outOfStock === true ? ('sold' as const) : ('available' as const)
    const shown = piece.wash === undefined ? MID_INDIGO : palette[piece.wash]
    const washes = [shown, ...(piece.moreWashes ?? []).map((key) => palette[key])]
    return {
      ...product,
      slug: piece.slug,
      title: piece.title,
      description: piece.description,
      category: piece.category,
      subcategory: piece.subcategory,
      gender: piece.gender,
      color: shown,
      composition: COMPOSITION,
      colorVariants: washes.map((color) => ({
        color,
        sizes: piece.sizes,
        availability: stock,
        priceInr: null,
        images: [],
      })),
      measurements: piece.measurements ?? product.measurements,
      // The plain ladder's middle: "M", not "Women's M".
      size:
        piece.sizes === WOMEN_AND_MEN
          ? ALPHA[2]!
          : (piece.sizes[Math.min(2, piece.sizes.length - 1)] ?? product.size),
      listedAt: piece.listedAt ?? product.listedAt,
      priceInr: price,
      availability: stock,
      images: [
        {
          id: `img_${piece.slug}_1`,
          url: `/products/${piece.slug}/1-primary.jpg`,
          alt: piece.alt,
          kind: 'primary' as const,
          aspectRatio: PORTRAIT_3_4,
        },
        // Close-ups cut from the same frame (scripts note in the header)
        // until the January shoot brings back, side and detail shots.
        {
          id: `img_${piece.slug}_2`,
          url: `/products/${piece.slug}/2-upper.jpg`,
          alt: `Closer view of the ${piece.title.toLowerCase()}`,
          kind: 'detail' as const,
          aspectRatio: PORTRAIT_3_4,
        },
        {
          id: `img_${piece.slug}_3`,
          url: `/products/${piece.slug}/3-detail.jpg`,
          alt: `Close-up of the ${piece.title.toLowerCase()}'s denim and stitching`,
          kind: 'detail' as const,
          aspectRatio: PORTRAIT_3_4,
        },
        // Placeholder, so the gallery's row of three is full (user, Dec 10).
        {
          id: `img_${piece.slug}_4`,
          url: `/products/${piece.slug}/4-lower.jpg`,
          alt: `The lower half of the ${piece.title.toLowerCase()}`,
          kind: 'detail' as const,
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
