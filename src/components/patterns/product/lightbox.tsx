'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { Overlay } from '@/components/primitives/overlay'
import { Type } from '@/components/primitives/type'
import { productPage } from '@/content/product'
import type { ProductImage } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * The full-screen photograph viewer (Kanu, Dec 3): a tap on the product
 * photograph opens it.
 *
 * - A white wash over the page, not solid, so the page is still faintly there
 *   behind and it reads as a layer you can put down.
 * - Every frame as a small thumbnail in a column on the left, scrolling.
 * - The chosen frame large in the middle, and zoomable:
 *   - tap or click toggles zoom at that point;
 *   - drag pans while zoomed;
 *   - pinch (touch) and the trackpad pinch / ctrl-wheel zoom continuously;
 *   - + and − buttons, so the keyboard has it too.
 * - At normal size, a horizontal swipe changes frame, as on the page.
 *
 * Escape, focus trap and scroll lock come from `Overlay`.
 */

const MAX_SCALE = 4
const TAP_SCALE = 2.5
const SWIPE = 50
/** Further than this and a press was a drag, not a tap. */
const TAP_SLOP = 6

type Point = { x: number; y: number }

export function Lightbox({
  images,
  index,
  open,
  onClose,
  onIndexChange,
  sold,
}: {
  images: readonly ProductImage[]
  index: number
  open: boolean
  onClose: () => void
  onIndexChange: (next: number) => void
  sold: boolean
}) {
  const total = images.length
  const active = images[index]

  const step = useCallback(
    (delta: number) => onIndexChange((index + delta + total) % total),
    [index, total, onIndexChange],
  )

  // Left/right step frames while the viewer is up. Escape is Overlay's.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') step(-1)
      else if (event.key === 'ArrowRight') step(1)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, step])

  // Keep the active thumbnail in view as frames change.
  const thumbsRef = useRef<HTMLUListElement>(null)
  useEffect(() => {
    if (!open) return
    const thumb = thumbsRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)
    thumb?.scrollIntoView?.({ block: 'nearest' })
  }, [open, index])

  return (
    <Overlay
      open={open}
      onClose={onClose}
      label={productPage.gallery.viewer}
      side="center"
      // Full bleed, and a translucent white rather than the modal's solid card.
      className="fixed inset-0 max-h-none w-auto max-w-none overflow-hidden bg-white/90 shadow-none backdrop-blur-md"
    >
      {open && active !== undefined && (
        <div className="flex h-full min-h-0">
          {/* ---- Thumbnails, left, scrolling */}
          <ul
            ref={thumbsRef}
            aria-label={productPage.gallery.thumbnails}
            className="flex w-16 shrink-0 flex-col gap-2 overflow-y-auto p-2 scrollbar-none tablet:w-24 tablet:p-3 desktop:w-28 desktop:p-4"
          >
            {images.map((image, position) => (
              <li key={image.id} data-index={position}>
                <button
                  type="button"
                  onClick={() => onIndexChange(position)}
                  aria-label={productPage.gallery.frame(position + 1, total)}
                  aria-current={position === index ? 'true' : undefined}
                  className={cn(
                    'ease relative block aspect-[3/4] w-full overflow-hidden bg-surface ring-offset-2 transition-[opacity,box-shadow] duration-fast',
                    position === index
                      ? 'opacity-100 ring-1 ring-ink'
                      : 'opacity-60 hover:opacity-100',
                  )}
                >
                  <Image
                    src={image.url}
                    alt=""
                    aria-hidden
                    fill
                    sizes="7rem"
                    className={cn('object-cover', sold && 'saturate-0')}
                  />
                </button>
              </li>
            ))}
          </ul>

          {/* ---- The frame, centre, zoomable. Keyed so zoom resets per frame. */}
          <div className="relative min-w-0 flex-1">
            <ZoomStage
              key={active.id}
              image={active}
              sold={sold}
              onSwipe={total > 1 ? step : undefined}
            />

            {total > 1 && (
              <>
                <StepButton direction="previous" onClick={() => step(-1)} />
                <StepButton direction="next" onClick={() => step(1)} />
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={productPage.gallery.close}
              className="ease absolute right-3 top-3 z-10 inline-flex size-10 items-center justify-center rounded-full bg-background text-ink shadow-overlay transition-transform duration-fast hover:scale-105 active:scale-95"
            >
              <X className="size-5" strokeWidth={1.5} aria-hidden />
            </button>

            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
              <Type
                size="xs"
                tone="subtle"
                numeric
                className="rounded-full bg-background/80 px-3 py-1"
              >
                {productPage.gallery.position(index + 1, total)}
              </Type>
            </div>
          </div>

          <p aria-live="polite" className="sr-only">
            {active.alt}
          </p>
        </div>
      )}
    </Overlay>
  )
}

function ZoomStage({
  image,
  sold,
  onSwipe,
}: {
  image: ProductImage
  sold: boolean
  /** Normal-size horizontal swipe: -1 previous, 1 next. */
  onSwipe?: (delta: -1 | 1) => void
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)

  // Live gesture state; refs, so a pointermove does not re-render to read it.
  const pointers = useRef(new Map<number, Point>())
  const gesture = useRef<{
    start: Point
    startOffset: Point
    startScale: number
    startDistance: number
    moved: boolean
  } | null>(null)
  const view = useRef({ scale: 1, offset: { x: 0, y: 0 } })
  view.current = { scale, offset }

  /** Keep the photograph covering the stage: no panning past its edges. */
  const clamp = useCallback((next: Point, s: number): Point => {
    const stage = stageRef.current
    if (stage === null || s <= 1) return { x: 0, y: 0 }
    const maxX = ((s - 1) * stage.clientWidth) / 2
    const maxY = ((s - 1) * stage.clientHeight) / 2
    return {
      x: Math.max(-maxX, Math.min(maxX, next.x)),
      y: Math.max(-maxY, Math.min(maxY, next.y)),
    }
  }, [])

  /** Zoom to `s`, keeping the stage point `at` (client coords) still. */
  const zoomTo = useCallback(
    (s: number, at?: Point) => {
      const stage = stageRef.current
      const next = Math.max(1, Math.min(MAX_SCALE, s))
      if (stage === null || next === 1) {
        setScale(1)
        setOffset({ x: 0, y: 0 })
        return
      }
      const rect = stage.getBoundingClientRect()
      const centre = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      const focus = at ?? centre
      const { scale: s0, offset: o0 } = view.current
      // The point under `focus` stays under it: solve for the new offset.
      const ratio = next / s0
      const raw = {
        x: (focus.x - centre.x) * (1 - ratio) + o0.x * ratio,
        y: (focus.y - centre.y) * (1 - ratio) + o0.y * ratio,
      }
      setScale(next)
      setOffset(clamp(raw, next))
    },
    [clamp],
  )

  // Wheel: trackpad pinch arrives as ctrl+wheel; a plain wheel zooms too,
  // since there is nothing to scroll here. Non-passive, to keep the page still.
  useEffect(() => {
    const stage = stageRef.current
    if (stage === null) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.002))
      zoomTo(view.current.scale * factor, { x: event.clientX, y: event.clientY })
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [zoomTo])

  function distance(): number {
    const [a, b] = [...pointers.current.values()]
    if (a === undefined || b === undefined) return 0
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  function onPointerDown(event: React.PointerEvent) {
    event.currentTarget.setPointerCapture?.(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    gesture.current = {
      start: { x: event.clientX, y: event.clientY },
      startOffset: view.current.offset,
      startScale: view.current.scale,
      startDistance: distance(),
      moved: gesture.current?.moved ?? false,
    }
    if (pointers.current.size === 1) gesture.current.moved = false
    setDragging(true)
  }

  function onPointerMove(event: React.PointerEvent) {
    if (!pointers.current.has(event.pointerId) || gesture.current === null) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const g = gesture.current
    const dx = event.clientX - g.start.x
    const dy = event.clientY - g.start.y
    if (Math.hypot(dx, dy) > TAP_SLOP) g.moved = true

    if (pointers.current.size >= 2 && g.startDistance > 0) {
      // Pinch.
      const [a, b] = [...pointers.current.values()]
      if (a === undefined || b === undefined) return
      g.moved = true
      zoomTo(g.startScale * (distance() / g.startDistance), {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
      })
    } else if (view.current.scale > 1) {
      // Pan.
      setOffset(clamp({ x: g.startOffset.x + dx, y: g.startOffset.y + dy }, view.current.scale))
    }
  }

  function onPointerUp(event: React.PointerEvent) {
    const g = gesture.current
    pointers.current.delete(event.pointerId)
    if (pointers.current.size > 0) {
      // One finger of a pinch lifted: carry on from here as a pan.
      const [rest] = [...pointers.current.values()]
      if (rest !== undefined && g !== null) {
        g.start = rest
        g.startOffset = view.current.offset
        g.startScale = view.current.scale
        g.startDistance = 0
      }
      return
    }
    setDragging(false)
    gesture.current = null
    if (g === null) return

    const dx = event.clientX - g.start.x
    if (!g.moved) {
      // A tap: toggle zoom at the point tapped.
      if (view.current.scale > 1) zoomTo(1)
      else zoomTo(TAP_SCALE, { x: event.clientX, y: event.clientY })
    } else if (view.current.scale === 1 && onSwipe !== undefined && Math.abs(dx) > SWIPE) {
      onSwipe(dx < 0 ? 1 : -1)
    }
  }

  const zoomed = scale > 1

  return (
    <>
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          'absolute inset-0 touch-none select-none overflow-hidden',
          zoomed ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in',
        )}
      >
        <div
          className={cn(
            'absolute inset-4 tablet:inset-8',
            // Ease into a tap zoom; follow the finger exactly while dragging.
            !dragging && 'transition-transform duration-base ease-out',
          )}
          style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})` }}
        >
          <Image
            src={image.url}
            alt={image.alt}
            fill
            priority
            draggable={false}
            sizes="(min-width: 1024px) 80vw, 100vw"
            quality={90}
            className={cn('pointer-events-none object-contain', sold && 'saturate-0')}
          />
        </div>
      </div>

      {/* Zoom buttons, for the keyboard and for anyone who does not pinch. */}
      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-2">
        <ZoomButton
          label={productPage.gallery.zoomIn}
          onClick={() => zoomTo(scale + 1)}
          disabled={scale >= MAX_SCALE}
        >
          <Plus className="size-4" strokeWidth={1.75} aria-hidden />
        </ZoomButton>
        <ZoomButton
          label={productPage.gallery.zoomOut}
          onClick={() => zoomTo(scale - 1)}
          disabled={!zoomed}
        >
          <Minus className="size-4" strokeWidth={1.75} aria-hidden />
        </ZoomButton>
      </div>

      {!zoomed && (
        <p className="pointer-events-none absolute inset-x-0 top-4 hidden text-center tablet:block">
          <Type
            as="span"
            size="xs"
            tone="subtle"
            className="rounded-full bg-background/80 px-3 py-1"
          >
            {productPage.gallery.zoomHint}
          </Type>
        </p>
      )}
    </>
  )
}

function ZoomButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="ease inline-flex size-10 items-center justify-center rounded-full bg-background text-ink shadow-overlay transition-opacity duration-fast disabled:opacity-40"
    >
      {children}
    </button>
  )
}

function StepButton({
  direction,
  onClick,
}: {
  direction: 'previous' | 'next'
  onClick: () => void
}) {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={productPage.gallery[direction]}
      className={cn(
        // Desktop only: touch swipes.
        'ease absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-background text-ink shadow-overlay transition-transform duration-fast hover:scale-105 desktop:inline-flex',
        direction === 'previous' ? 'left-4' : 'right-4',
      )}
    >
      <Icon className="size-5" strokeWidth={1.5} aria-hidden />
    </button>
  )
}
