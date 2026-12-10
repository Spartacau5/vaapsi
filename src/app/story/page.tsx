import type { Metadata } from 'next'
import { PillarPage } from '@/components/patterns/brand/pillar-page'
import { infoPages, storyBands, storyPage } from '@/content/brand'

const story = infoPages.story

export const metadata: Metadata = { title: storyPage.navLabel, description: story.lede }

/**
 * Our story: who Vaapsi is, and Work with us (#work-with-us), which replaced
 * the Careers and Press pages (/careers and /press redirect here).
 * Sensibility and the education fund have their own page again, /sensibility
 * (Kanu, Dec 9).
 */
export default function StoryPage() {
  return (
    <>
      <PillarPage
        {...story}
        image={storyBands.story.image}
        imageAlt={storyBands.story.imageAlt}
        focus={storyBands.story.focus}
        tone="natural"
      />

      <section
        id="work-with-us"
        aria-labelledby="work-heading"
        className="mx-auto max-w-container scroll-mt-20 px-gutter py-section"
      >
        <h2
          id="work-heading"
          className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-none text-ink"
        >
          {storyPage.workWithUs.title}
        </h2>
        <p className="mt-3 text-ink-muted">{storyPage.workWithUs.lede}</p>
        <div className="mt-8 grid gap-8 tablet:grid-cols-2">
          {storyPage.workWithUs.items.map((item) => (
            <div key={item.title} className="border-t-2 border-ink pt-5">
              <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
