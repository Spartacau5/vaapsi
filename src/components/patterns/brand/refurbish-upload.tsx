'use client'

import { useEffect, useId, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, ImagePlus, X } from 'lucide-react'
import { BrandButton } from './brand-button'
import { POINTS, refurbishUploadCopy as copy } from '@/content/brand'
import { PointsBadge } from '../points-badge'
import { usePieceClaimsStore } from '@/lib/store/piece-claims'
import { usePointsStore } from '@/lib/store/points'
import { cn } from '@/lib/utils'

/**
 * Refurbish → Upload: pick the piece, add 3–4 photos, submit, points land.
 *
 * Points are credited at once (no review queue: Kanu, Dec 9). A piece earns
 * points once, here or for Make it your own (lib/store/piece-claims), so a
 * piece that already has can be seen but not picked.
 * Photos stay in the browser; nothing is uploaded until there is a backend.
 */

const MIN_PHOTOS = 3
const MAX_PHOTOS = 4

type Line = { id: string; title: string; detail: string; image: string }

export function RefurbishUpload({ lines }: { lines: readonly Line[] }) {
  const [lineId, setLineId] = useState<string | null>(null)
  const [photos, setPhotos] = useState<{ name: string; url: string }[]>([])
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const add = usePointsStore((s) => s.add)
  const claims = usePieceClaimsStore((s) => s.claims)
  const claimPiece = usePieceClaimsStore((s) => s.claim)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const claimed = (id: string) => mounted && claims[id] !== undefined
  const fileId = useId()

  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), [photos])

  const line = lines.find((l) => l.id === lineId)

  if (done && line !== undefined) {
    return (
      <Shell>
        <div role="status" className="max-w-lg">
          <span className="flex size-12 items-center justify-center rounded-full bg-positive text-accent-ink">
            <Check className="size-6" aria-hidden />
          </span>
          <h2 className="mt-6 font-display text-3xl font-extrabold uppercase text-ink">
            {POINTS.refurbishUpload} points added
          </h2>
          <p className="mt-3 text-ink-muted">
            Thank you for keeping your {line.title.toLowerCase()} in use. Your points are in your
            wallet now.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <BrandButton href="/account" variant="accent">
              See your points
            </BrandButton>
            <BrandButton
              href="/shop"
              variant="accent"
              className="bg-transparent text-ink ring-2 ring-ink hover:bg-ink hover:text-accent-ink"
            >
              Shop
            </BrandButton>
          </div>
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      <form
        className="max-w-3xl space-y-12"
        onSubmit={(event) => {
          event.preventDefault()
          if (line === undefined) return setError('Choose the piece you worked on.')
          if (photos.length < MIN_PHOTOS) return setError(`Add at least ${MIN_PHOTOS} photos.`)
          add({
            reason: 'refurbish',
            points: POINTS.refurbishUpload,
            status: 'credited',
            note: line.title,
          })
          claimPiece(line.id, 'refurbish', POINTS.refurbishUpload)
          setDone(true)
        }}
      >
        <fieldset>
          <legend className="text-lg font-semibold text-ink">{copy.pieceHeading}</legend>
          {lines.length === 0 ? (
            <p className="mt-4 text-ink-muted">
              No delivered Vaapsi purchases yet.{' '}
              <Link href="/shop" className="underline">
                Shop
              </Link>
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 tablet:grid-cols-2">
              {lines.map((l) => {
                const done = claimed(l.id)
                return (
                  <li key={l.id}>
                    <label
                      className={cn(
                        'flex items-center gap-4 rounded-lg border-2 p-3 transition-colors',
                        done
                          ? 'cursor-not-allowed border-line opacity-55'
                          : lineId === l.id
                            ? 'cursor-pointer border-accent bg-surface'
                            : 'cursor-pointer border-line hover:border-line-strong',
                      )}
                    >
                      <input
                        type="radio"
                        name="line"
                        value={l.id}
                        checked={lineId === l.id}
                        disabled={done}
                        onChange={() => setLineId(l.id)}
                        className="sr-only"
                      />
                      <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded bg-surface">
                        <Image src={l.image} alt="" fill sizes="4rem" className="object-cover" />
                      </span>
                      <span>
                        <span className="block font-medium text-ink">{l.title}</span>
                        <span className="block text-sm text-ink-muted">{l.detail}</span>
                        {done && (
                          <span className="mt-1 block text-xs font-semibold text-ink">
                            {copy.alreadyEarned}
                          </span>
                        )}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          )}
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold text-ink">
            {copy.photosHeading(MIN_PHOTOS, MAX_PHOTOS)}
          </legend>
          <p className="mt-1 text-sm text-ink-muted">{copy.photosHelp}</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 tablet:grid-cols-4">
            {photos.map((p, i) => (
              <li
                key={p.url}
                className="relative aspect-square overflow-hidden rounded-lg bg-surface"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img
                  src={p.url}
                  alt={`Photo ${i + 1}: ${p.name}`}
                  className="size-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPhotos((all) => all.filter((x) => x.url !== p.url))}
                  className="absolute right-1 top-1 rounded-full bg-background p-1 text-ink shadow-overlay"
                >
                  <X className="size-4" aria-hidden />
                  <span className="sr-only">{`Remove photo ${i + 1}`}</span>
                </button>
              </li>
            ))}
            {photos.length < MAX_PHOTOS && (
              <li>
                <label
                  htmlFor={fileId}
                  className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line-strong text-sm text-ink-muted hover:border-ink hover:text-ink"
                >
                  <ImagePlus className="size-6" aria-hidden />
                  Add photo
                </label>
                <input
                  id={fileId}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? [])
                    setPhotos((all) =>
                      [
                        ...all,
                        ...files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })),
                      ].slice(0, MAX_PHOTOS),
                    )
                    event.target.value = ''
                  }}
                />
              </li>
            )}
          </ul>
        </fieldset>

        <div>
          <label htmlFor={`${fileId}-note`} className="text-lg font-semibold text-ink">
            {copy.noteHeading} <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <textarea
            id={`${fileId}-note`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="mt-3 w-full rounded-lg border border-line bg-surface-raised p-3 text-ink focus:border-ink focus:outline-none"
            placeholder={copy.notePlaceholder}
          />
        </div>

        {error !== null && (
          <p role="alert" className="text-sm font-medium text-accent">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex h-12 items-center rounded-full bg-accent px-10 text-sm font-semibold uppercase tracking-[0.14em] text-accent-ink transition-colors hover:bg-ink"
        >
          {copy.submit(POINTS.refurbishUpload)}
        </button>
      </form>
    </Shell>
  )
}

/**
 * The page head: kicker, a short title, one line of standfirst, and the
 * points as a stamp beside the title (Kanu, Dec 3; user, Dec 6), so "earn 100
 * points" is seen at a glance rather than read in a sentence.
 */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-container px-gutter py-section">
      <div className="mb-10 flex max-w-3xl items-start justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
            {copy.kicker}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold uppercase leading-[0.95] text-ink">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
            {copy.standfirst(POINTS.refurbishUpload)}
          </p>
        </div>
        <PointsBadge
          points={POINTS.refurbishUpload}
          size="md"
          className="mt-1 size-20 tablet:size-24"
        />
      </div>
      {children}
    </div>
  )
}
