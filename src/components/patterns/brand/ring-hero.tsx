'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { HeaderBar } from '../header-bar'
import { PillarIcon } from './pillar-icon'
import { hero, pillars, RING_ORDER, type PillarId } from '@/content/brand'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { cn } from '@/lib/utils'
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
 * ## Layers, back to front
 *
 * 1. The backdrop: the campaign wall with her removed (built from the brand
 *    team's frames), so the five cutouts can crossfade without ghosting.
 * 2. The ring: drawn *behind* her, so where it crosses her legs it passes
 *    behind them. That occlusion is the 3D: she is inside the hoop.
 * 3. The five cutouts, aligned on her legs, crossfading.
 * 4. The icon stations, always in front, so the body never hides a control.
 *
 * ## Geometry
 *
 * Each icon sits just past her fingertip in its pose (`station` in the
 * content). The ring is the one ellipse through those five points, fitted
 * once: centre (741, 455), radii 463 × 411, tilted -2.5°, in the art's own
 * 1670 × 941 units, then drawn at RING_SCALE so the icons meet her finger.
 * If a pose is reshot, refit and update RING below.
 *
 * ## Motion
 *
 * Auto-advance pauses while the pointer or focus is on the ring, while the
 * hero is off screen and under reduced motion. The ring itself is a still,
 * solid line.
 *
 * ## Loading (HERO_ART)
 *
 * The backdrop and cutouts are served as-is (`unoptimized`). They are already
 * compressed at the art's native 1670 px, so the image optimizer can only
 * upscale them in a srcset, and encoding them cold took 5 s or more per file:
 * on a first visit she arrived seconds after the splash lifted. As static
 * files they come straight from the CDN, the first pose preloaded.
 */

const RING = { cx: 741, cy: 455, rx: 463, ry: 411, tilt: -2.5 } as const

/**
 * The ring drawn smaller than the fitted one (branding team, Dec 9: "bring the
 * circle closer so her finger touches the icon"). Ring and stations shrink
 * together about the ring's centre, so every icon stays on the line and moves
 * in towards her fingertip.
 */
const RING_SCALE = 0.875

/** A station's position on the scaled ring, in % of the art. */
function onRing({ x, y }: { x: number; y: number }) {
  const ax = (x / 100) * ART_W
  const ay = (y / 100) * ART_H
  return {
    left: ((RING.cx + (ax - RING.cx) * RING_SCALE) / ART_W) * 100,
    top: ((RING.cy + (ay - RING.cy) * RING_SCALE) / ART_H) * 100,
  }
}
const ART_W = 1670
const ART_H = 941

export function RingHero() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<PillarId>(RING_ORDER[0] ?? 'read-the-label')
  const [held, setHeld] = useState(false)
  const [visible, setVisible] = useState(true)
  const root = useRef<HTMLElement>(null)

  // Auto-advance.
  useEffect(() => {
    if (reduce || held || !visible) return
    const timer = window.setInterval(() => {
      setActive((current) => {
        const i = RING_ORDER.indexOf(current)
        return RING_ORDER[(i + 1) % RING_ORDER.length] ?? current
      })
    }, hero.cycleSeconds * 1000)
    return () => window.clearInterval(timer)
  }, [reduce, held, visible])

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
      {/* 1. Backdrop: full bleed, so wide screens never show an edge.
          Unoptimized, like the cutouts below: see HERO_ART. */}
      <Image
        src="/brand/hero/backdrop.jpg"
        alt=""
        fill
        priority
        unoptimized
        className="object-cover"
      />

      <HeroBar />

      <div className={styles.stage}>
        {/* 2. The ring, behind her. */}
        <svg
          viewBox="0 0 1670 941"
          className="absolute inset-0 size-full text-brand-ink"
          aria-hidden
          overflow="visible"
        >
          <g transform={`rotate(${RING.tilt} ${RING.cx} ${RING.cy})`}>
            {/* One solid line (branding team, Dec 9), no travelling dashes. */}
            <ellipse
              cx={RING.cx}
              cy={RING.cy}
              rx={RING.rx * RING_SCALE}
              ry={RING.ry * RING_SCALE}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.9}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>

        {/* 3. Her, one pose per pillar, crossfading. The first pose is
            preloaded with the page; the other four follow as soon as it has
            landed (or on the first hover), so they never compete with it. */}
        {RING_ORDER.map((id, i) =>
          i > 0 && !restLoaded && id !== active ? null : (
            <Image
              key={id}
              src={pillars[id].pose}
              alt={id === active ? hero.imageAlt : ''}
              aria-hidden={id === active ? undefined : true}
              fill
              priority={i === 0}
              unoptimized
              onLoad={i === 0 ? loadRest : undefined}
              className={cn(
                'pointer-events-none select-none object-contain transition-opacity duration-slow',
                id === active ? 'opacity-100' : 'opacity-0',
              )}
            />
          ),
        )}

        {/* 4. The icon stations, in front. */}
        <ul
          className="absolute inset-0"
          onPointerLeave={() => setHeld(false)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false)
          }}
        >
          {RING_ORDER.map((id, i) => (
            <Station key={id} id={id} index={i} active={id === active} onPoint={point} />
          ))}
        </ul>
      </div>

      {/* The copy. */}
      <div className={cn(styles.copy, 'px-gutter text-brand-ink desktop:px-0')}>
        <div className="mx-auto flex max-w-md flex-col items-center text-center desktop:mx-0 desktop:items-start desktop:text-left">
          {/* The logo lives in the bar above, so the headline leads here. */}
          {/* "Sense in style" moved to the splash, under the logo (Dec 9). */}
          <h1 className="font-display text-[clamp(1.75rem,3vw,3.25rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.01em]">
            {hero.headline.map((line, i) => (
              <span key={line} className="enter block" style={enterAt(i + 1)}>
                {line}
              </span>
            ))}
          </h1>

          {/* What she is pointing at: the pillar's name only, no narration
              (Kanu, Dec 3). Not a live region: on auto-advance it would
              announce every four seconds. */}
          <p
            className="enter mt-4 text-[1.2rem] font-semibold uppercase leading-tight tracking-caps desktop:mt-6 desktop:text-sm"
            style={enterAt(hero.headline.length + 1)}
          >
            {current.ring.join(' ')}
          </p>

          <Link
            href={hero.shop.href}
            style={enterAt(hero.headline.length + 2)}
            className="enter mt-5 inline-flex h-12 min-w-44 items-center justify-center rounded-full bg-terracotta px-10 text-base font-semibold uppercase tracking-[0.12em] text-terracotta-ink shadow-overlay transition-[background-color,transform] hover:bg-rust active:scale-[0.97] desktop:mt-6"
          >
            {hero.shop.label}
          </Link>
        </div>
      </div>
    </section>
  )
}

/** Position in the load sequence; see `.enter` in globals.css. */
function enterAt(i: number): React.CSSProperties {
  return { '--enter-i': i } as React.CSSProperties
}

function Station({
  id,
  index,
  active,
  onPoint,
}: {
  id: PillarId
  index: number
  active: boolean
  onPoint: (id: PillarId) => void
}) {
  const pillar = pillars[id]
  // Labels sit outside the ring: left of the icon on the left-hand stations.
  const leftSide = pillar.station.x < 44
  // ...and off the line, which leaves each icon on a slant: above it where the
  // ring falls away beside the label (the top half), below it where it rises
  // (the bottom half), centred on the right where it runs straight down. No
  // backing, so the ring stays one unbroken line (user, Dec 9).
  const lift = pillar.station.x > 70 ? 'middle' : pillar.station.y < 50 ? 'above' : 'below'
  const pos = onRing(pillar.station)
  return (
    <li className={styles.station} style={{ left: `${pos.left}%`, top: `${pos.top}%` }}>
      <a
        href={`#${id}`}
        onPointerEnter={() => onPoint(id)}
        onFocus={() => onPoint(id)}
        aria-current={active ? 'true' : undefined}
        style={enterAt(index)}
        // Only the disc takes up space, so the station centres the disc itself
        // on the ring; the label hangs off its side, out of the layout.
        className="enter-pop group relative flex items-center rounded-full focus-visible:outline-brand-ink"
      >
        <span
          className={cn(
            styles.disc,
            'flex items-center justify-center rounded-full border-2 bg-terracotta text-terracotta-ink shadow-overlay transition-transform duration-base ease-out',
            active ? 'scale-110 border-brand-ink' : 'border-transparent group-hover:scale-105',
          )}
        >
          <PillarIcon icon={pillar.icon} className="size-[55%]" />
        </span>
        <span
          className={cn(
            // Visible from tablet; on a phone the caption under the headline
            // names the active pillar and the label is for screen readers.
            'sr-only whitespace-nowrap text-[0.7rem] font-bold uppercase leading-tight tracking-[0.04em] text-brand-ink tablet:not-sr-only desktop:text-[0.78rem]',
            // `not-sr-only` resets white-space, so nowrap is restated after it.
            'tablet:absolute tablet:whitespace-nowrap',
            lift === 'middle' && 'tablet:top-1/2 tablet:-translate-y-1/2',
            lift === 'above' && 'tablet:bottom-[62%]',
            lift === 'below' && 'tablet:top-[62%]',
            leftSide
              ? 'text-right tablet:right-full tablet:mr-1.5'
              : 'text-left tablet:left-full tablet:ml-1.5',
          )}
        >
          {pillar.ring[0]}
          <br />
          {pillar.ring[1]}
        </span>
      </a>
    </li>
  )
}

/**
 * The hero's own bar: the same `HeaderBar` as the site header, in Natural on
 * green, logo included. The logo appears only here, never again in the hero
 * copy, and every link and icon sits where it will be when the header slides in.
 */
function HeroBar() {
  const revealed = useFirstInteraction()
  return (
    <div className="absolute inset-x-0 top-0 z-raised">
      <HeaderBar tone="brand" navLabel="Site" toolsHidden={!revealed} />
    </div>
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
