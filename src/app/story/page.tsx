import type { Metadata } from 'next'
import { EducationFund } from '@/components/patterns/brand/education-fund'
import { PillarPage } from '@/components/patterns/brand/pillar-page'
import { infoPages, storyBands, storyPage } from '@/content/brand'

const story = infoPages.story
const sensibility = infoPages.sensibility

export const metadata: Metadata = { title: storyPage.navLabel, description: story.lede }

/**
 * Our story: one page for who Vaapsi is (nav consolidation, Dec 2026).
 *
 * The story, then Sensibility in action (#sensibility), the education fund's
 * dashboard (#fund, Kanu's Dec 3 loyalty notes), and Work with us
 * (#work-with-us), which replaced the Careers and Press pages. /sensibility,
 * /careers and /press redirect here.
 */
export default function StoryPage() {
  return (
    <>
      <PillarPage {...story} image={storyBands.story.image} imageAlt={storyBands.story.imageAlt} />

      <section
        id="sensibility"
        aria-labelledby="sensibility-heading"
        className="scroll-mt-20 border-t border-line"
      >
        <div className="mx-auto max-w-container px-gutter py-section">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
            {sensibility.kicker}
          </p>
          <h2
            id="sensibility-heading"
            className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold uppercase leading-none text-ink"
          >
            {sensibility.title}
          </h2>
          <p className="mt-4 text-lg text-ink-muted">{sensibility.lede}</p>
          <div className="mt-6 max-w-2xl space-y-5 text-lg leading-relaxed text-ink">
            {sensibility.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <EducationFund />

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
