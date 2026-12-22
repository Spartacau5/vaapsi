import type { Metadata } from 'next'
import Image from 'next/image'
import { BrandButton } from '@/components/patterns/brand/brand-button'
import { Eyebrow, StoryBand } from '@/components/patterns/brand/story-band'
import { storyBands, storyPage as page } from '@/content/brand'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: page.navLabel, description: page.intro }

/**
 * The Vaapsi story (Abhishek's copy, Dec 17; the mobile layouts, Dec 21): the
 * denim infinity mark and the statement, the jeans label over Vision and
 * Mission on a thread, then The Vaapsi way with its five stages. Work with us
 * (#work-with-us) stays at the end: /careers and /press redirect to it.
 */
export default function StoryPage() {
  return (
    <div className="bg-natural text-brand-forest">
      <h1 className="sr-only">
        {page.kicker}: {page.title}
      </h1>

      {/* It opens on the same frame as its band on home, then scrolls on. */}
      <StoryBand {...storyBands.story} id="opening" href="#about" fullScreen />

      {/* The mark and the statement. */}
      <section
        id="about"
        className="scroll-mt-20 desktop:grid desktop:min-h-[min(calc(100svh-5rem),52rem)] desktop:grid-cols-2"
      >
        <div className="relative aspect-[1077/924] desktop:aspect-auto">
          <Image
            src={page.hero.image}
            alt={page.hero.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-gutter py-12 desktop:px-16">
          <div className="mx-auto max-w-xl">
            <Eyebrow>{page.kicker}</Eyebrow>
            <p className="font-display text-[clamp(1.6rem,3.2vw,2.5rem)] font-extrabold uppercase leading-[1.05]">
              {page.statement.bold}
            </p>
            <p className="mt-1 font-display text-[clamp(1.6rem,3.2vw,2.5rem)] uppercase leading-[1.05]">
              {page.statement.light}
            </p>
            <hr className="my-6 border-t border-terracotta" />
            <p className="leading-relaxed">{page.intro}</p>
          </div>
        </div>
      </section>

      {/* The label, then Vision and Mission either side of the thread. */}
      <div className="relative aspect-[1077/858] desktop:aspect-[21/8]">
        <Image
          src={page.label.image}
          alt={page.label.imageAlt}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <section aria-label={`${page.vision.title} and ${page.mission.title}`} className="relative">
        <Image
          src="/brand/story/thread-vertical.webp"
          alt=""
          fill
          sizes="100vw"
          className="hidden object-cover desktop:block"
        />
        <div className="relative mx-auto max-w-container py-16 desktop:grid desktop:min-h-[min(90svh,52rem)] desktop:grid-cols-2 desktop:content-center desktop:gap-x-48 desktop:px-gutter desktop:py-40">
          {[page.vision, page.mission].map((item, i) => (
            <div key={item.title}>
              {i === 1 && <Thread className="my-6 desktop:hidden" />}
              <div className="grid grid-cols-[7.5rem_1fr] items-start gap-5 px-gutter tablet:grid-cols-[10rem_1fr] desktop:grid-cols-1 desktop:gap-3 desktop:px-0">
                <h2 className="text-right font-display text-[clamp(1.6rem,3vw,2.5rem)] font-extrabold uppercase leading-none desktop:text-left">
                  {item.title}
                </h2>
                <p className="text-lg leading-snug desktop:text-2xl">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The Vaapsi way. */}
      <section id="way" aria-labelledby="way-heading" className="scroll-mt-20">
        <div className="relative aspect-[1077/586] desktop:aspect-[21/8]">
          <Image
            src={page.way.image}
            alt={page.way.imageAlt}
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="px-gutter pt-12 text-center">
          <h2
            id="way-heading"
            className="font-display text-[clamp(1.75rem,4vw,3rem)] font-extrabold uppercase leading-none"
          >
            {page.way.title}
          </h2>
          <hr className="mx-auto my-5 max-w-md border-t border-terracotta" />
          <p className="mx-auto max-w-2xl leading-relaxed">{page.way.body}</p>
        </div>
        <Thread className="my-6" />
        <div className="mx-auto max-w-4xl px-gutter text-center">
          <p>{page.way.stagesLead}</p>
          <p className="font-bold">{page.way.stagesLine}</p>
          <hr className="mx-auto my-5 max-w-xl border-t border-terracotta" />
          <ol className="grid grid-cols-2 gap-x-4 gap-y-6 text-left tablet:grid-cols-5">
            {page.way.stages.map((stage, i) => (
              <li key={stage.title}>
                <p className="text-xs font-bold">{String(i + 1).padStart(2, '0')}.</p>
                <h3 className="text-sm font-bold">{stage.title}</h3>
                <p className="mt-2 text-xs leading-relaxed">{stage.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <BrandButton href={page.shop.href}>{page.shop.label}</BrandButton>
          </div>
        </div>
        <div className="relative mt-6 aspect-[1461/382]">
          <Image
            src="/brand/story/denim-strip.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section
        id="work-with-us"
        aria-labelledby="work-heading"
        className="mx-auto max-w-container scroll-mt-20 px-gutter py-section"
      >
        <h2
          id="work-heading"
          className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-none"
        >
          {page.workWithUs.title}
        </h2>
        <p className="mt-3">{page.workWithUs.lede}</p>
        <div className="mt-8 grid gap-8 tablet:grid-cols-2">
          {page.workWithUs.items.map((item) => (
            <div key={item.title} className="border-t-2 border-brand-forest pt-5">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

/** The green thread from the layouts, run across the page between blocks. */
function Thread({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('relative aspect-[1461/370] max-h-56 w-full', className)}>
      <Image
        src="/brand/story/thread-strip.webp"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
      />
    </div>
  )
}
