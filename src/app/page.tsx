import { BrandSection } from '@/components/patterns/brand/brand-section'
import { BrandTiles } from '@/components/patterns/brand/brand-tiles'
import { Newsletter } from '@/components/patterns/brand/newsletter'
import { ProductRail } from '@/components/patterns/brand/product-rail'
import { RingHero } from '@/components/patterns/brand/ring-hero'
import { StoryBand } from '@/components/patterns/brand/story-band'
import { homeRails, pillars, preLovedTiles, storyBands, thinkFirstTiles } from '@/content/brand'
import { listProducts } from '@/lib/data'

/**
 * Home: the brand landing.
 *
 * It greets first and sells second. The ring hero sets out the five Vaapsi
 * ways; each has a green section further down, and the natural-coloured
 * product rows sit between them so the shop is never more than a scroll away.
 *
 * Green (story) scrolls; natural (doing something) opens a page. The ring and
 * the "Never in a hurry" tiles move down this page; every button opens one.
 * See content/brand.ts and docs/brand-redesign.md.
 *
 * Order follows the brand team's Canva draft.
 */
export default async function HomePage() {
  const page = await listProducts({ filters: { listingType: 'new' }, sort: 'newest', limit: 24 })
  const stock = page.items.filter((p) => p.availability !== 'sold')
  // Unisex pieces belong in both rows.
  const women = stock.filter((p) => p.gender !== 'men')
  const men = stock.filter((p) => p.gender !== 'women')

  return (
    <>
      <RingHero />

      <ProductRail {...homeRails.new} products={stock} />

      <BrandSection pillar={pillars['read-the-label']} />

      <ProductRail {...homeRails.women} products={women} />

      <BrandSection pillar={pillars['think-first']}>
        <BrandTiles
          tiles={thinkFirstTiles.map((t) => ({
            label: t.label,
            href: `#${t.target}`,
            image: t.image,
          }))}
        />
      </BrandSection>

      <ProductRail {...homeRails.men} products={men} />

      <BrandSection pillar={pillars.refurbish} />

      <StoryBand {...storyBands.sensibility} />

      <BrandSection pillar={pillars['pre-loved']} showActions={false}>
        <BrandTiles tiles={preLovedTiles} className="max-w-xs" />
      </BrandSection>

      <StoryBand {...storyBands.story} />

      <BrandSection pillar={pillars.recycle} />

      <Newsletter />
    </>
  )
}
