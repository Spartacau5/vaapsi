import type { Metadata } from 'next'
import { PillarPage } from '@/components/patterns/brand/pillar-page'
import { infoPages, pillars, storyBands } from '@/content/brand'

const page = infoPages.story
const band = storyBands.story

export const metadata: Metadata = { title: page.kicker, description: page.lede }

export default function Page() {
  return (
    <PillarPage
      {...page}
      image={band.image}
      imageAlt={band.imageAlt}
      actions={[
        { label: 'Shop', href: '/shop' },
        {
          label: pillars['read-the-label'].page.navLabel,
          href: pillars['read-the-label'].page.href,
        },
      ]}
    />
  )
}
