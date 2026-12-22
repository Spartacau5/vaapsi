'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Menu, Plus } from 'lucide-react'
import { HeaderBar } from '../header-bar'
import { PillarIcon } from './pillar-icon'
import { hero, pillars, RING_ORDER, type PillarId } from '@/content/brand'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { cn } from '@/lib/utils'
import { navLabels } from '@/content/navigation'
import { useUiStore } from '@/lib/store/ui'
import styles from './ring-hero.module.css'

/**
 * The landing ring.
 *
 * She stands inside a ring of the five Vaapsi ways and points at one of them.
 * Left alone she moves round the ring on her own, one pose every few seconds.
 * Hovering or focusing an icon makes her point at it; clicking it scrolls to
 * that pillar's section further down the page (green scrolls, see
 * content/brand.ts). The Shop button is an action, so it opens /shop.
 *
 * It opens on the headline and Shop. Once she points, the copy becomes that
 * pillar's headline, subhead and a "+" that scrolls to its section. The icons
 * stay clickable as well as the "+": which one people reach for is for the
 * soft launch to tell (call, Dec 21).
 *
 * ## The art
 *
 * Full frames from the brand team, one per pose, with the hoop and its five
 * circles drawn in (see FrameStage): a tall set for phones and tablets and a
 * wide set for desktop. Our icons and labels sit over the drawn circles.
 *
 * ## Motion
 *
 * Auto-advance pauses while the pointer or focus is on an icon, while the
 * hero is off screen and under reduced motion.
 *
 * ## Loading
 *
 * The frames are served as-is (`unoptimized`): they are already compressed
 * WebP at their native size, and the image optimizer encoding them cold made
 * her arrive seconds after the splash lifted. The opener is preloaded; the
 * five poses follow once it has landed (or on the first hover).
 */

/** Fired on window when the hero leaves its opening frame. */
export const HERO_STARTED = 'vaapsi:hero-started'

export function RingHero() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<PillarId>(RING_ORDER[0] ?? 'read-the-label')
  // The opening frame: the headline and Shop, before she starts pointing.
  const [started, setStarted] = useState(false)
  const [held, setHeld] = useState(false)
  const [visible, setVisible] = useState(true)
  const root = useRef<HTMLElement>(null)

  // Auto-advance.
  useEffect(() => {
    if (reduce || held || !visible) return
    const timer = window.setInterval(() => {
      // The first tick only leaves the opening frame; she points at the
      // pose she is already in, then moves round from there.
      if (!started) {
        setStarted(true)
        return
      }
      setActive((current) => {
        const i = RING_ORDER.indexOf(current)
        return RING_ORDER[(i + 1) % RING_ORDER.length] ?? current
      })
    }, hero.cycleSeconds * 1000)
    return () => window.clearInterval(timer)
  }, [reduce, held, visible, started])

  // Tell the page the opening frame is over: the phone's Shop bar takes over
  // from the Shop button here (see ShopBar).
  useEffect(() => {
    if (started) window.dispatchEvent(new Event(HERO_STARTED))
  }, [started])

  // Only cycle while on screen.
  useEffect(() => {
    const el = root.current
    if (el === null || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true), {
      threshold: 0.25,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // The four poses after the first: mounted once the first has loaded.
  const [restLoaded, setRestLoaded] = useState(false)
  const loadRest = useCallback(() => setRestLoaded(true), [])
  // Backstop, should the first pose fail to load.
  useEffect(() => {
    const timer = window.setTimeout(loadRest, 3000)
    return () => window.clearTimeout(timer)
  }, [loadRest])

  const point = useCallback((id: PillarId) => {
    setStarted(true)
    setActive(id)
    setHeld(true)
    setRestLoaded(true)
  }, [])

  const current = pillars[active]

  return (
    <section
      ref={root}
      aria-label={hero.ringLabel}
      className={cn(styles.hero, 'relative h-[100svh] min-h-[38rem] overflow-hidden bg-brand')}
    >
      <HeroBar />
      <MobileMenuButton />

      <FrameStage
        art={MOBILE}
        className="desktop:hidden"
        frame={started ? RING_ORDER.indexOf(active) + 1 : 0}
        active={started ? active : null}
        restLoaded={restLoaded}
        onFirstLoad={loadRest}
        onPoint={point}
      />
      <FrameStage
        art={DESKTOP}
        className="hidden desktop:block"
        frame={started ? RING_ORDER.indexOf(active) + 1 : 0}
        active={started ? active : null}
        restLoaded={restLoaded}
        onFirstLoad={loadRest}
        onPoint={point}
        onHold={setHeld}
      />

      {/* The copy. Opens on the headline and Shop; once she points, the
          headline gives way to that pillar's own, its two-line subhead and a
          "+" that scrolls down to its section (Abhishek's mobile layouts,
          Dec 21). The h1 stays in the document for screen readers. */}
      <div className={cn(styles.copy, 'px-gutter text-brand-ink desktop:px-0')}>
        <div className="mx-auto flex min-h-[12.5rem] max-w-md flex-col items-center text-center desktop:mx-0 desktop:min-h-0 desktop:items-start desktop:text-left">
          {/* The logo lives in the bar above, so the headline leads here. */}
          <h1
            className={cn(
              'font-display text-[clamp(1.75rem,3vw,3.25rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.01em]',
              started && 'sr-only',
            )}
          >
            {hero.headline.map((line, i) => (
              <span key={line} className="enter block" style={enterAt(i + 1)}>
                {line}
              </span>
            ))}
          </h1>

          {/* Not a live region: on auto-advance it would announce every few
              seconds. */}
          {started && (
            <div
              key={active}
              className={cn(styles.swap, 'flex flex-col items-center desktop:items-start')}
            >
              <p
                aria-hidden
                className="font-display text-[clamp(1.75rem,3vw,3.25rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.01em]"
              >
                {current.section.heading.map((line) => (
                  <span key={line} className="block">
                    {line.replaceAll('|', ' ')}
                  </span>
                ))}
              </p>
              <p className="mt-3 text-sm leading-snug text-brand-ink-muted desktop:mt-4 desktop:text-base">
                {current.teaser.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
              <a
                href={`#${active}`}
                aria-label={`More on ${current.ring.join(' ').toLowerCase()}`}
                className="mt-4 flex size-11 items-center justify-center rounded-full bg-terracotta text-terracotta-ink shadow-overlay transition-[background-color,transform] hover:bg-rust active:scale-[0.95]"
              >
                <Plus className="size-5" strokeWidth={1.75} aria-hidden />
              </a>
            </div>
          )}

          {/* On a phone the Shop bar at the bottom takes over once she points. */}
          <Link
            href={hero.shop.href}
            style={enterAt(hero.headline.length + 2)}
            className={cn(
              'enter mt-5 h-10 min-w-36 items-center justify-center rounded-full bg-terracotta px-10 text-sm font-semibold uppercase tracking-[0.12em] text-terracotta-ink shadow-overlay transition-[background-color,transform] hover:bg-rust active:scale-[0.97] desktop:mt-6 desktop:h-12 desktop:min-w-44 desktop:text-base',
              started ? 'hidden desktop:inline-flex' : 'inline-flex',
            )}
          >
            {hero.shop.label}
          </Link>
        </div>
      </div>
    </section>
  )
}

/**
 * The brand team's frames, one set per screen shape (Dec 21): the opener and
 * one per pillar in ring order, each with the hoop and its five circles drawn
 * in and the circle she touches already glowing. Only the icons and their
 * labels are ours, laid over the drawn circles so they can be tapped or
 * hovered. Circle centres are measured from the frames, in % of the frame;
 * if a frame is reshot, measure them again.
 */
type Spot = { x: number; y: number }
type Spots = Record<PillarId, Spot>
type LabelPlace = 'right' | 'left' | 'above' | 'below'

type FrameArt = {
  frames: readonly string[]
  /** Circle centres per frame: index 0 is the opener. */
  spots: readonly Spots[]
  /** The drawn circle's diameter per frame, in % of the frame's width. */
  disc: readonly number[]
  label: Record<PillarId, LabelPlace>
  /** The CSS class that sizes and places the frame box. */
  box: string | undefined
  /** Desktop: the backdrop the frame fades into at the screen's edges. */
  plate?: { src: string; className: string | undefined }
}

const spots = (rtl: Spot, think: Spot, refurb: Spot, pre: Spot, recycle: Spot): Spots => ({
  'read-the-label': rtl,
  'think-first': think,
  refurbish: refurb,
  'pre-loved': pre,
  recycle,
})

/**
 * Phones and tablets: 1284 × 1920. The opener is the brand team's wider shot,
 * scaled to the same frame with its top faded into plain green, so she stands
 * a little further back; poses 1–5 share one hoop.
 */
const MOBILE_OPENER = spots(
  { x: 69.7, y: 40.8 },
  { x: 77.2, y: 52.3 },
  { x: 50.5, y: 63.2 },
  { x: 21.6, y: 65.6 },
  { x: 26.4, y: 51.9 },
)
const MOBILE_POSE = spots(
  { x: 68.4, y: 30.4 },
  { x: 75.1, y: 43.5 },
  { x: 50.5, y: 55.0 },
  { x: 23.8, y: 56.9 },
  { x: 27.6, y: 42.3 },
)
const MOBILE: FrameArt = {
  frames: [0, 1, 2, 3, 4, 5].map((i) => `/brand/hero/mobile/pose-${i}.webp`),
  spots: [MOBILE_OPENER, MOBILE_POSE, MOBILE_POSE, MOBILE_POSE, MOBILE_POSE, MOBILE_POSE],
  disc: [6.8, 6.5, 6.5, 6.5, 6.5, 6.5],
  // Read the label up and to the right, Return to recycle above (the layouts
  // put it to the left, which runs off a phone's edge), the rest underneath.
  label: {
    'read-the-label': 'right',
    'think-first': 'below',
    refurbish: 'below',
    'pre-loved': 'below',
    recycle: 'above',
  },
  box: styles.mstage,
  plate: { src: '/brand/hero/mobile/plate.webp', className: styles.mplate },
}

/**
 * Desktop: 1470 × 826, her in the middle and the right third left for the
 * copy. The brand team's frames were each shot with the hoop a little higher
 * or larger, so crossfading them made the whole picture jump. The served
 * pose files are aligned on the hoop (each scaled and shifted onto pose 3's):
 * the wall and the ring stay put and only she moves. The opener is left as
 * shot, standing further back, so she arrives whole. Re-align if a pose is
 * reshot.
 */
const DESKTOP_OPENER = spots(
  { x: 58.2, y: 35.2 },
  { x: 61.2, y: 46.7 },
  { x: 50.5, y: 58.0 },
  { x: 39.2, y: 60.0 },
  { x: 40.8, y: 46.5 },
)
const DESKTOP_POSE = spots(
  { x: 60.8, y: 19.3 },
  { x: 64.2, y: 37.1 },
  { x: 51.4, y: 52.9 },
  { x: 37.4, y: 55.5 },
  { x: 39.4, y: 35.5 },
)
const DESKTOP: FrameArt = {
  frames: [0, 1, 2, 3, 4, 5].map((i) => `/brand/hero/desktop/pose-${i}.webp`),
  spots: [DESKTOP_OPENER, DESKTOP_POSE, DESKTOP_POSE, DESKTOP_POSE, DESKTOP_POSE, DESKTOP_POSE],
  disc: [2.8, 3.3, 3.3, 3.3, 3.3, 3.3],
  // Labels outside the hoop, and clear of the copy on the right.
  label: {
    'read-the-label': 'right',
    'think-first': 'below',
    refurbish: 'below',
    'pre-loved': 'left',
    recycle: 'left',
  },
  box: styles.dstage,
  plate: { src: '/brand/hero/desktop/plate.webp', className: styles.dplate },
}

function FrameStage({
  art,
  className,
  frame,
  active,
  restLoaded,
  onFirstLoad,
  onPoint,
  onHold,
}: {
  art: FrameArt
  className: string
  frame: number
  active: PillarId | null
  restLoaded: boolean
  onFirstLoad: () => void
  onPoint: (id: PillarId) => void
  /** Desktop: hovering or focusing an icon points at it and holds there. */
  onHold?: (held: boolean) => void
}) {
  const here = art.spots[frame] ?? art.spots[0]
  const disc = art.disc[frame] ?? art.disc[0]
  return (
    <div className={cn('absolute inset-0', className)}>
      {art.plate && (
        <div className={art.plate.className}>
          <Image src={art.plate.src} alt="" fill priority unoptimized className="object-fill" />
        </div>
      )}
      <div className={art.box}>
        {art.frames.map((src, i) =>
          i > 0 && !restLoaded && i !== frame ? null : (
            <Image
              key={src}
              src={src}
              alt={i === frame ? hero.imageAlt : ''}
              aria-hidden={i === frame ? undefined : true}
              fill
              priority={i === 0}
              unoptimized
              onLoad={i === 0 ? onFirstLoad : undefined}
              className={cn(
                'pointer-events-none select-none object-cover transition-opacity duration-slow',
                i === frame ? 'opacity-100' : 'opacity-0',
              )}
            />
          ),
        )}

        <ul
          className="absolute inset-0"
          onPointerLeave={onHold ? () => onHold(false) : undefined}
          onBlur={
            onHold
              ? (event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                    onHold(false)
                }
              : undefined
          }
        >
          {RING_ORDER.map((id, i) => {
            const spot = here?.[id] ?? { x: 50, y: 50 }
            const pillar = pillars[id]
            const place = art.label[id]
            return (
              <li
                key={id}
                className={styles.mstation}
                style={{
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  width: `${disc}%`,
                  aspectRatio: '1',
                }}
              >
                <a
                  href={`#${id}`}
                  onClick={() => onPoint(id)}
                  onPointerEnter={
                    onHold
                      ? (event) => {
                          if (event.pointerType === 'mouse') onPoint(id)
                        }
                      : undefined
                  }
                  onFocus={onHold ? () => onPoint(id) : undefined}
                  aria-current={active === id ? 'true' : undefined}
                  style={enterAt(i)}
                  className="enter-pop group relative flex size-full items-center justify-center rounded-full text-brand-ink focus-visible:outline-brand-ink"
                >
                  {/* A thumb-sized target round the drawn circle. */}
                  <span aria-hidden className="absolute -inset-2 rounded-full" />
                  <PillarIcon
                    icon={pillar.icon}
                    className="size-[50%] transition-transform duration-base group-hover:scale-110"
                  />
                  <span
                    className={cn(
                      'pointer-events-none absolute whitespace-nowrap text-[0.6rem] font-bold uppercase leading-tight tracking-[0.04em] tablet:text-xs desktop:text-[0.78rem]',
                      place === 'right' && 'bottom-[70%] left-[105%] text-left',
                      place === 'left' && 'right-[115%] top-1/2 -translate-y-1/2 text-right',
                      place === 'above' && 'bottom-[112%] left-1/2 -translate-x-1/2 text-center',
                      place === 'below' && 'left-1/2 top-[112%] -translate-x-1/2 text-center',
                    )}
                  >
                    {pillar.ring[0]}
                    <br />
                    {pillar.ring[1]}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

/** Position in the load sequence; see `.enter` in globals.css. */
function enterAt(i: number): React.CSSProperties {
  return { '--enter-i': i } as React.CSSProperties
}

/**
 * Desktop: the hero's own bar, the site header itself on Natural (user, Dec
 * 22), so nothing jumps
 * when the fixed header slides in further down. The links and icons wait for a
 * first interaction.
 */
function HeroBar() {
  const revealed = useFirstInteraction()
  return (
    <div className="absolute inset-x-0 top-0 z-raised hidden bg-natural desktop:block">
      <HeaderBar navLabel="Site" toolsHidden={!revealed} />
    </div>
  )
}

/**
 * Phones and tablets: no bar on home, only a menu button in the corner over
 * the green (user, Dec 22: keep it simple). The site header does not slide in
 * on home below desktop (see SiteHeader).
 */
function MobileMenuButton() {
  const openMobileNav = useUiStore((state) => state.openMobileNav)
  // Over the hero's green the icon stands bare, as in the mockup; past it, on
  // the light sections, it sits on a solid Forest disc so it stays visible.
  const [pastHero, setPastHero] = useState(false)
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.85)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <button
      type="button"
      onClick={openMobileNav}
      className={cn(
        'fixed right-3 top-3 z-header flex size-11 items-center justify-center rounded-full text-natural transition-colors duration-base desktop:hidden',
        pastHero ? 'bg-brand-forest' : 'bg-transparent',
      )}
    >
      <span className="sr-only">{navLabels.openMenu}</span>
      <Menu className="size-6" strokeWidth={1.5} aria-hidden />
    </button>
  )
}

/**
 * The first screen is just her, the headline and Shop; the bar's links and
 * icons wait until the visitor does anything at all (Kanu, Dec 3): a touch, a
 * click, a scroll, a key, or a mouse moving. Keyboard focus counts, so a Tab
 * into the bar always finds it visible.
 */
const FIRST_INTERACTION = ['pointerdown', 'keydown', 'scroll', 'wheel', 'focusin'] as const

function useFirstInteraction(): boolean {
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (done) return
    const reveal = () => setDone(true)
    // A mouse is "touching" the page as soon as it moves; a finger only
    // counts when it lands (pointerdown), not on hover emulation.
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') reveal()
    }
    const opts = { passive: true, capture: true } as const
    FIRST_INTERACTION.forEach((type) => window.addEventListener(type, reveal, opts))
    window.addEventListener('pointermove', onMove, opts)
    return () => {
      FIRST_INTERACTION.forEach((type) => window.removeEventListener(type, reveal, opts))
      window.removeEventListener('pointermove', onMove, opts)
    }
  }, [done])

  return done
}
