import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BrandButton } from '@/components/patterns/brand/brand-button'
import { Reveal } from '@/components/patterns/reveal'
import { INFO_SLUGS, infoPages, type InfoPage, type InfoSlug } from '@/content/info-pages'
import { conditionCopy } from '@/content/product'
import { sizeCharts, sizeGuide } from '@/content/size-guide'
import { CONDITIONS } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * Help, company and legal pages, from `content/info-pages.ts`.
 *
 * Only the listed slugs exist (`dynamicParams = false`), so this catch-all
 * never swallows a mistyped URL: anything else is the branded 404.
 */
export const dynamicParams = false

export function generateStaticParams() {
  return INFO_SLUGS.map((slug) => ({ slug }))
}

function pageFor(slug: string): InfoPage | null {
  return (INFO_SLUGS as string[]).includes(slug) ? infoPages[slug as InfoSlug] : null
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const page = pageFor(params.slug)
  return page === null ? {} : { title: page.title, description: page.lede }
}

const GROUPS = ['Help', 'Company', 'Legal'] as const

export default function InfoRoute({ params }: { params: { slug: string } }) {
  const page = pageFor(params.slug)
  if (page === null) notFound()

  return (
    <>
      <section className="bg-brand text-brand-ink">
        <div className="mx-auto max-w-container px-gutter pb-12 pt-10 desktop:pb-16 desktop:pt-14">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-muted">
              {page.kicker}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold uppercase leading-[0.98]">
              {page.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-ink-muted desktop:text-lg">
              {page.lede}
            </p>
          </Reveal>
        </div>
      </section>

      <div className="mx-auto grid max-w-container gap-12 px-gutter py-section desktop:grid-cols-[14rem_minmax(0,1fr)] desktop:gap-16">
        <nav aria-label="More help" className="order-last desktop:order-first">
          <div className="grid grid-cols-2 gap-8 tablet:grid-cols-3 desktop:sticky desktop:top-28 desktop:grid-cols-1">
            {GROUPS.map((group) => (
              <div key={group}>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
                  {group}
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {INFO_SLUGS.filter((slug) => infoPages[slug].kicker === group).map((slug) => (
                    <li key={slug}>
                      <Link
                        href={`/${slug}`}
                        aria-current={slug === params.slug ? 'page' : undefined}
                        className={cn(
                          'transition-colors hover:text-ink',
                          slug === params.slug
                            ? 'font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4'
                            : 'text-ink-muted',
                        )}
                      >
                        {infoPages[slug].title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="min-w-0">
          {page.sections.length > 0 && (
            <div className="max-w-2xl space-y-10">
              {page.sections.map((section, i) => (
                <Reveal key={section.title} delay={i * 0.06}>
                  <section className="border-t-2 border-ink pt-5">
                    <h2 className="text-lg font-semibold text-ink">{section.title}</h2>
                    <div className="mt-3 space-y-3 leading-relaxed text-ink-muted">
                      {section.body.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </section>
                </Reveal>
              ))}
            </div>
          )}

          {page.extra === 'conditions' && <ConditionGrades />}
          {page.extra === 'size-charts' && <SizeCharts />}

          {page.actions !== undefined && page.actions.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-3">
              {page.actions.map((action) => (
                <BrandButton key={action.href} href={action.href} variant="accent">
                  {action.label}
                </BrandButton>
              ))}
            </div>
          )}

          <p className="mt-16 inline-block rounded-full border border-line px-3 py-1 text-xs text-ink-muted">
            Placeholder copy: brand and legal teams to confirm.
          </p>
        </div>
      </div>
    </>
  )
}

function ConditionGrades() {
  return (
    <ol className="grid gap-4 tablet:grid-cols-2">
      {CONDITIONS.map((condition, i) => {
        const copy = conditionCopy[condition]
        return (
          <li key={condition}>
            <Reveal delay={i * 0.05} className="h-full">
              <div className="flex h-full flex-col rounded-xl border border-line bg-surface-raised p-6">
                <div className="flex items-center gap-1" aria-hidden>
                  {CONDITIONS.map((c, j) => (
                    <span
                      key={c}
                      className={cn(
                        'h-1.5 flex-1 rounded-full',
                        j <= CONDITIONS.length - 1 - i ? 'bg-brand' : 'bg-line',
                      )}
                    />
                  ))}
                </div>
                <p className="mt-5 font-display text-2xl font-extrabold uppercase text-ink">
                  {copy.label}
                </p>
                <p className="text-sm font-semibold text-rust">{copy.short}</p>
                <p className="mt-3 leading-relaxed text-ink-muted">{copy.definition}</p>
              </div>
            </Reveal>
          </li>
        )
      })}
    </ol>
  )
}

function SizeCharts() {
  return (
    <div className="space-y-12">
      {sizeCharts.map((chart) => (
        <Reveal key={chart.id}>
          <section>
            <h2 className="font-display text-xl font-extrabold uppercase text-ink">
              {chart.label}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">{chart.note}</p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[32rem] text-left text-sm tabular-nums">
                <thead className="bg-surface">
                  <tr>
                    {chart.columns.map((column) => (
                      <th key={column} scope="col" className="px-4 py-3 font-semibold text-ink">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chart.rows.map((row) => (
                    <tr key={row.size} className="border-t border-line">
                      <th scope="row" className="px-4 py-3 font-semibold text-ink">
                        {row.size}
                      </th>
                      {row.values.map((value, i) => (
                        <td key={`${row.size}-${i}`} className="px-4 py-3 text-ink-muted">
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </Reveal>
      ))}

      <Reveal>
        <section className="rounded-xl bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">{sizeGuide.howToMeasure.title}</h2>
          <ul className="mt-3 space-y-2 text-ink-muted">
            {sizeGuide.howToMeasure.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-subtle">
            {sizeGuide.source} {sizeGuide.sourcePending}
          </p>
        </section>
      </Reveal>
    </div>
  )
}
