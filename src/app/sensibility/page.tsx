import type { Metadata } from 'next'
import Image from 'next/image'
import { BrandButton } from '@/components/patterns/brand/brand-button'
import { EducationFund } from '@/components/patterns/brand/education-fund'
import { Eyebrow } from '@/components/patterns/brand/story-band'
import { sensibilityPage as page } from '@/content/brand'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: page.kicker, description: page.intro }

/**
 * Sensibility in action (Abhishek's copy, Dec 17; the mobile layouts, Dec 21):
 * the balance visual, the statement, then Product, People and Planet, each a
 * photograph with its name over it and a figure. The figures are placeholders
 * (XXX Kg) until Kanu sends them. The Education Project (#fund) stays at the end:
 * points and checkout link to it.
 */
export default function SensibilityPage() {
  return (
    <div className="bg-natural text-brand-forest">
      <h1 className="sr-only">
        {page.kicker}: {page.title}
      </h1>

      <section className="desktop:grid desktop:grid-cols-2">
        <div className="relative aspect-[1108/1265] bg-brand desktop:aspect-auto desktop:min-h-[min(calc(100svh-5rem),52rem)]">
          <Image
            src={page.hero.image}
            alt={page.hero.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-top"
          />
        </div>

        <div className="flex flex-col justify-center px-gutter py-12 desktop:px-16">
          <div className="mx-auto grid max-w-xl gap-8 tablet:grid-cols-2 desktop:grid-cols-1">
            <div>
              <Eyebrow>{page.kicker}</Eyebrow>
              <p className="font-display text-[clamp(1.5rem,3vw,2.25rem)] uppercase leading-tight">
                {page.statement.light}
              </p>
              <hr className="my-4 w-3/4 border-t border-terracotta" />
              <p className="font-display text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold uppercase leading-tight">
                {page.statement.bold}
              </p>
            </div>
            <p className="leading-relaxed">{page.intro}</p>
          </div>
        </div>
      </section>

      {page.parts.map((part, i) => (
        <section
          key={part.id}
          id={part.id}
          aria-labelledby={`${part.id}-heading`}
          className="scroll-mt-20 desktop:grid desktop:grid-cols-2"
        >
          <div
            className={cn(
              'relative flex aspect-[1108/1265] items-center justify-center desktop:aspect-auto desktop:min-h-[min(80svh,44rem)]',
              i % 2 === 1 && 'desktop:order-last',
            )}
          >
            <Image
              src={part.image}
              alt={part.imageAlt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <h2
              id={`${part.id}-heading`}
              className="relative font-display text-[clamp(2.75rem,10vw,5rem)] font-extrabold uppercase text-natural drop-shadow-lg"
            >
              {part.title}
            </h2>
          </div>

          <div className="flex flex-col justify-center px-gutter py-12 desktop:px-16">
            <div className="mx-auto grid max-w-xl gap-x-8 gap-y-6 tablet:grid-cols-2">
              <div>
                <p className="font-display text-[clamp(2.75rem,7vw,4rem)] font-extrabold leading-none text-terracotta">
                  {part.stat}
                </p>
                <hr className="my-4 border-t border-terracotta" />
                <p className="text-lg font-bold leading-snug">{part.statLine}</p>
              </div>
              <div className="space-y-4 text-sm leading-relaxed">
                {part.body.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      <div className="flex justify-center px-gutter py-section-tight">
        <BrandButton href={page.shop.href}>{page.shop.label}</BrandButton>
      </div>

      <EducationFund />
    </div>
  )
}
