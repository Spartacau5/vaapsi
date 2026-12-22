import type { Metadata } from 'next'
import { PillarPage } from '@/components/patterns/brand/pillar-page'
import { pillars } from '@/content/brand'

const pillar = pillars['read-the-label']

export const metadata: Metadata = { title: pillar.page.navLabel, description: pillar.page.lede }

/**
 * Read the label: the headline, a short explanation, See sample passport and
 * Shop (Abhishek, Dec 21). The technical points that used to sit here (how to
 * scan, what the passport holds) belong to the sample passport itself, so the
 * page stays light and the passport does the explaining.
 */
export default function Page() {
  return (
    <PillarPage
      {...pillar.page}
      icon={pillar.icon}
      banner={pillar.section.heading}
      bannerSize={pillar.section.headingSize}
      image={pillar.section.image}
      focus={pillar.section.focus}
      imageAlt={pillar.section.imageAlt}
    />
  )
}
