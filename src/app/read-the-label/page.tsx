import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, QrCode, Smartphone } from 'lucide-react'
import { PillarPage } from '@/components/patterns/brand/pillar-page'
import { pillars, readTheLabelPage as copy } from '@/content/brand'

const pillar = pillars['read-the-label']

export const metadata: Metadata = { title: pillar.page.navLabel, description: pillar.page.lede }

/**
 * Read the label: what the passport is, as information (branding team, Dec 9).
 *
 * The banner is the home section's picture with the whole QR code in view, so
 * the code is the first thing seen. Under the explanation, the same thing two
 * ways: scan it (on a computer), or tap through to a sample passport (on a
 * phone, which cannot scan its own screen). Slide 7's passport content is
 * merged here rather than being a page of its own.
 */
export default function Page() {
  return (
    <PillarPage
      {...pillar.page}
      actions={pillar.page.actions.filter((a) => !a.href.startsWith('/passport'))}
      icon={pillar.icon}
      banner={pillar.section.heading}
      bannerSize={pillar.section.headingSize}
      image={pillar.section.image}
      focus={pillar.section.focus}
      imageAlt={pillar.section.imageAlt}
    >
      <section
        aria-labelledby="passport-heading"
        className="mt-14 grid gap-4 rounded-2xl bg-surface p-6 tablet:grid-cols-2 desktop:p-8"
      >
        <div>
          <h2
            id="passport-heading"
            className="font-display text-2xl font-extrabold uppercase leading-none text-ink"
          >
            {copy.heading}
          </h2>
          <p className="mt-3 text-ink-muted">{copy.body}</p>
        </div>
        <ul className="space-y-3">
          <li className="flex items-start gap-3 rounded-xl bg-background p-4">
            <QrCode className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />
            <span className="text-sm text-ink">{copy.scan}</span>
          </li>
          <li>
            <Link
              href={copy.sampleHref}
              className="group flex items-start gap-3 rounded-xl bg-brand p-4 text-brand-ink"
            >
              <Smartphone className="mt-0.5 size-5 shrink-0" aria-hidden />
              <span className="flex-1 text-sm">
                <span className="block font-semibold">{copy.sample}</span>
                <span className="block text-brand-ink-muted">{copy.sampleNote}</span>
              </span>
              <ArrowRight
                className="mt-0.5 size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        </ul>
      </section>
    </PillarPage>
  )
}
