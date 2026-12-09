'use client'

import { useEffect, useId, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, ImagePlus, Receipt, Scissors, Sparkles, Type as TypeIcon, X } from 'lucide-react'
import { PointsBadge } from '@/components/patterns/points-badge'
import { ideas, MAKE_IT_YOURS_POINTS, makeItYourOwn, type IdeaId } from '@/content/customise'
import { useMakeItYoursStore } from '@/lib/store/make-it-yours'
import { usePieceClaimsStore } from '@/lib/store/piece-claims'
import { usePointsStore } from '@/lib/store/points'
import { cn } from '@/lib/utils'

/**
 * Make it your own, for one delivered piece: what you had done, a photo of
 * it, a photo of the receipt, send. 100 points land at once (Kanu, Dec 9: no
 * verification for now), and the piece is claimed so it earns nothing again,
 * here or for a refurbish.
 *
 * The send button stays live and says what is missing, rather than greying out
 * with no reason given. Pictures stay on the device (previews only) until
 * there is somewhere to upload them.
 */

const ICONS: Partial<Record<IdeaId, typeof Sparkles>> = {
  initials: TypeIcon,
  repair: Scissors,
  other: Sparkles,
}

type Picked = { name: string; url: string }

export function MakeItYoursRequest({ lineId, pieceName }: { lineId: string; pieceName: string }) {
  const copy = makeItYourOwn.request
  const submit = useMakeItYoursStore((s) => s.submit)
  const claimPiece = usePieceClaimsStore((s) => s.claim)
  const claim = usePieceClaimsStore((s) => s.claims[lineId])
  const addPoints = usePointsStore((s) => s.add)

  const [idea, setIdea] = useState<IdeaId | null>(null)
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState<Picked | null>(null)
  const [receipt, setReceipt] = useState<Picked | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const noteId = useId()
  const errorId = useId()

  if (mounted && claim !== undefined) {
    const mine = claim.kind === 'customise'
    return (
      <div role="status" className="rounded-2xl bg-brand p-6 text-brand-ink desktop:p-8">
        <p className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase">
          <Check className="size-6" strokeWidth={2} aria-hidden />
          {mine ? copy.doneTitle : copy.claimedTitle}
        </p>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-brand-ink-muted">
          {mine ? copy.doneBody : copy.claimedBody}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {mine && (
            <Link
              href="/account/points"
              className="inline-flex h-11 items-center rounded-full bg-terracotta px-6 text-sm font-semibold uppercase tracking-[0.1em] text-terracotta-ink hover:bg-rust"
            >
              {copy.donePoints}
            </Link>
          )}
          <Link
            href="/account/purchases"
            className="inline-flex h-11 items-center rounded-full border-2 border-brand-ink px-6 text-sm font-semibold uppercase tracking-[0.1em] hover:bg-brand-ink hover:text-brand"
          >
            {copy.doneBack}
          </Link>
        </div>
      </div>
    )
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (idea === null) return setError(copy.missingIdea)
    if (photo === null) return setError(copy.missingPhoto)
    if (receipt === null) return setError(copy.missingReceipt)
    setError(null)
    submit(lineId, {
      idea,
      note: note.trim(),
      photoName: photo.name,
      receiptName: receipt.name,
    })
    addPoints({
      reason: 'customise',
      points: MAKE_IT_YOURS_POINTS,
      status: 'credited',
      note: pieceName,
    })
    claimPiece(lineId, 'customise', MAKE_IT_YOURS_POINTS)
    window.scrollTo?.({ top: 0, behavior: 'smooth' })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-10">
      {/* ---- 1. What */}
      <fieldset>
        <legend className="text-lg font-semibold text-ink">{copy.ideaHeading}</legend>
        <div className="mt-4 grid grid-cols-2 gap-3 tablet:grid-cols-3">
          {ideas.map((option) => {
            const selected = idea === option.id
            const Icon = ICONS[option.id] ?? Sparkles
            return (
              <label
                key={option.id}
                className={cn(
                  'ease relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-surface-raised transition-[border-color,box-shadow] duration-fast has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2',
                  selected ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-line-strong',
                )}
              >
                <input
                  type="radio"
                  name="idea"
                  value={option.id}
                  checked={selected}
                  onChange={() => {
                    setIdea(option.id)
                    setError(null)
                  }}
                  className="sr-only"
                />
                <span className="relative block aspect-[4/3] bg-surface">
                  {option.image !== undefined ? (
                    <Image
                      src={option.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 14rem, 45vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-ink-subtle">
                      <Icon className="size-7" strokeWidth={1.25} aria-hidden />
                    </span>
                  )}
                  {selected && (
                    <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-ink text-background">
                      <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
                    </span>
                  )}
                </span>
                <span className="p-3">
                  <span className="block text-sm font-semibold text-ink">{option.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-ink-muted">
                    {option.note}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      {/* ---- 2. Show us */}
      <div>
        <h2 className="text-lg font-semibold text-ink">{copy.photosHeading}</h2>
        <div className="mt-4 grid gap-3 tablet:grid-cols-2">
          <PhotoPick
            label={copy.photoLabel}
            help={copy.photoHelp}
            icon={ImagePlus}
            value={photo}
            onChange={(next) => {
              setPhoto(next)
              setError(null)
            }}
          />
          <PhotoPick
            label={copy.receiptLabel}
            help={copy.receiptHelp}
            icon={Receipt}
            value={receipt}
            onChange={(next) => {
              setReceipt(next)
              setError(null)
            }}
          />
        </div>

        <label htmlFor={noteId} className="mt-6 block text-sm text-ink-muted">
          {copy.noteLabel}
        </label>
        <textarea
          id={noteId}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          placeholder={copy.notePlaceholder}
          className="mt-2 w-full rounded-lg border border-line-strong bg-background px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-none"
        />
      </div>

      {/* ---- The rule, then send */}
      <div>
        <p className="mb-4 flex items-center gap-3 text-sm text-ink-muted">
          <PointsBadge points={MAKE_IT_YOURS_POINTS} size="sm" />
          {makeItYourOwn.rule}
        </p>
        {error !== null && (
          <p id={errorId} role="alert" className="mb-3 text-sm text-rust">
            {error}
          </p>
        )}
        <button
          type="submit"
          aria-describedby={error !== null ? errorId : undefined}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-terracotta px-8 text-sm font-semibold uppercase tracking-[0.12em] text-terracotta-ink transition-colors hover:bg-rust"
        >
          <Sparkles className="size-4" strokeWidth={1.75} aria-hidden />
          {copy.submit}
        </button>
      </div>
    </form>
  )
}

/** One required picture: a drop-in tile, then a preview with a remove button. */
function PhotoPick({
  label,
  help,
  icon: Icon,
  value,
  onChange,
}: {
  label: string
  help: string
  icon: typeof ImagePlus
  value: Picked | null
  onChange: (next: Picked | null) => void
}) {
  const id = useId()

  // Free the preview's object URL when it is replaced or the page closes.
  useEffect(() => {
    if (value === null) return
    return () => URL.revokeObjectURL(value.url)
  }, [value])

  if (value === null) {
    return (
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-line-strong p-4 text-sm text-ink transition-colors hover:bg-surface has-[:focus-visible]:outline has-[:focus-visible]:outline-2"
      >
        <Icon className="size-5 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden />
        <span>
          <span className="block font-semibold">{label}</span>
          <span className="block text-xs text-ink-muted">{help}</span>
        </span>
        <input
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file !== undefined) onChange({ name: file.name, url: URL.createObjectURL(file) })
          }}
        />
      </label>
    )
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-line p-3">
      <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-surface">
        {/* A local object URL: next/image cannot optimise it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value.url} alt="" className="size-full object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-ink">{label}</span>
        <span className="block truncate text-sm text-ink-muted">{value.name}</span>
      </span>
      <button
        type="button"
        onClick={() => onChange(null)}
        aria-label={makeItYourOwn.request.remove(label)}
        className="rounded-full p-2 text-ink-muted hover:bg-surface hover:text-ink"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  )
}
