import type { Metadata } from 'next'
import Link from 'next/link'
import { EducationFund } from '@/components/patterns/brand/education-fund'
import { PillarPage } from '@/components/patterns/brand/pillar-page'
import { infoPages, storyBands } from '@/content/brand'

const page = infoPages.sensibility
const band = storyBands.sensibility

export const metadata: Metadata = { title: page.kicker, description: page.lede }

/**
 * Sensibility: its own page and its own place in the menu again (Kanu, Dec 9),
 * because it is the word Vaapsi uses instead of "sustainability", and it
 * should stand out. The banner, what it means, the balance of three (the
 * branding team designs the final visual; this diagram holds its place),
 * responsible sourcing (#sourcing) and the education fund (#fund).
 */
export default function SensibilityPage() {
  const b = page.balance
  return (
    <>
      <PillarPage
        kicker={page.kicker}
        banner={page.banner}
        bannerSize={band.headingSize}
        lede={page.lede}
        body={page.body}
        image={band.image}
        imageAlt={band.imageAlt}
        focus={band.focus}
        tone="natural"
      >
        <section aria-labelledby="balance-heading" className="mt-16">
          <h2
            id="balance-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-none text-ink"
          >
            {b.heading}
          </h2>
          <p className="mt-3 max-w-xl text-ink-muted">{b.lede}</p>
          <div className="mt-10 grid items-center gap-10 desktop:grid-cols-[22rem_minmax(0,1fr)]">
            <BalanceDiagram labels={b.parts.map((p) => p.label)} centre={b.centre} />
            <ul className="grid gap-6 tablet:grid-cols-3">
              {b.parts.map((part) => (
                <li key={part.id} className="border-t-2 border-ink pt-4">
                  <h3 className="text-lg font-semibold text-ink">{part.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{part.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="sourcing" aria-labelledby="sourcing-heading" className="mt-16 scroll-mt-24">
          <h2
            id="sourcing-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-none text-ink"
          >
            {page.sourcing.heading}
          </h2>
          <p className="mt-3 max-w-xl text-ink-muted">{page.sourcing.lede}</p>
          <ul className="mt-8 grid gap-6 tablet:grid-cols-3">
            {page.sourcing.points.map((point) => (
              <li key={point.title} className="border-t-2 border-ink pt-4">
                <h3 className="text-lg font-semibold text-ink">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{point.body}</p>
              </li>
            ))}
          </ul>
          <Link
            href={page.sourcing.link.href}
            className="mt-6 inline-block text-sm font-semibold text-rust underline underline-offset-4"
          >
            {page.sourcing.link.label}
          </Link>
        </section>
      </PillarPage>
      <EducationFund />
    </>
  )
}

/** Three overlapping circles, sensibility where they meet. A placeholder. */
function BalanceDiagram({ labels, centre }: { labels: readonly string[]; centre: string }) {
  const circles = [
    { cx: 110, cy: 100, tx: 80, ty: 78 },
    { cx: 190, cy: 100, tx: 220, ty: 78 },
    { cx: 150, cy: 170, tx: 150, ty: 215 },
  ]
  return (
    <svg
      viewBox="0 0 300 280"
      role="img"
      aria-label={`${labels.join(', ')}: ${centre} is where all three meet`}
      className="mx-auto w-full max-w-[22rem]"
    >
      {circles.map((c, i) => (
        <g key={labels[i]}>
          <circle
            cx={c.cx}
            cy={c.cy}
            r={78}
            className={i === 1 ? 'fill-terracotta/30' : 'fill-brand/25'}
            stroke="currentColor"
            strokeOpacity={0.35}
          />
          <text
            x={c.tx}
            y={c.ty}
            textAnchor="middle"
            className="fill-ink text-[13px] font-semibold uppercase tracking-wider"
          >
            {labels[i]}
          </text>
        </g>
      ))}
      <text
        x={150}
        y={128}
        textAnchor="middle"
        className="fill-ink text-[11px] font-extrabold uppercase tracking-wider"
      >
        {centre}
      </text>
    </svg>
  )
}
