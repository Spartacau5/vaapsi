import type { Metadata } from 'next'
import { PillarPage } from '@/components/patterns/brand/pillar-page'
import { pillars } from '@/content/brand'

const pillar = pillars['think-first']

export const metadata: Metadata = { title: pillar.page.navLabel, description: pillar.page.lede }

/** One of the five ways, on its own page again (user, Dec 9), its home picture as the banner. */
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
