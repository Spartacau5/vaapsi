'use client'

import { useEffect, useId, useState } from 'react'
import Link from 'next/link'
import { Check, ImagePlus, X } from 'lucide-react'
import { returnsCopy as copy, type ReturnReasonId } from '@/content/returns'
import { useReturnsStore } from '@/lib/store/returns'
import { cn } from '@/lib/utils'

/**
 * Report a problem with a delivered piece: what is wrong, what happened,
 * photos, send for review (Kanu, Dec 9).
 *
 * Only the reasons we accept are offered, so there is no "it doesn't fit"
 * option to pick and then be refused. Photos stay on the device (previews
 * only) until there is somewhere to upload them.
 */
const MIN_PHOTOS = 2
const MAX_PHOTOS = 4

export function ReturnRequest({ lineId, kind }: { lineId: string; kind: 'new' | 'pre_loved' }) {
  const send = useReturnsStore((s) => s.request)
  const existing = useReturnsStore((s) => s.requests[lineId])
  const [reason, setReason] = useState<ReturnReasonId | null>(null)
  const [detail, setDetail] = useState('')
  const [photos, setPhotos] = useState<{ name: string; url: string }[]>([])
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const detailId = useId()
  const fileId = useId()
  const errorId = useId()

  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), [photos])

  if (mounted && existing !== undefined) {
    return (
      <div role="status" className="rounded-2xl bg-surface p-6 desktop:p-8">
        <p className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase text-ink">
          <Check className="size-6" strokeWidth={2} aria-hidden />
          {copy.doneTitle}
        </p>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-muted">{copy.doneBody}</p>
        <Link
          href="/account/purchases"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-semibold uppercase tracking-[0.1em] text-accent-ink hover:bg-ink"
        >
          {copy.doneBack}
        </Link>
      </div>
    )
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (reason === null) return setError(copy.missingReason)
    if (detail.trim() === '') return setError(copy.missingDetail)
    if (photos.length < MIN_PHOTOS) return setError(copy.missingPhotos(MIN_PHOTOS))
    setError(null)
    send(lineId, { reason, detail: detail.trim(), photos: photos.length })
    window.scrollTo?.({ top: 0, behavior: 'smooth' })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-10">
      <fieldset>
        <legend className="text-lg font-semibold text-ink">{copy.reasonHeading}</legend>
        <div className="mt-4 grid gap-3 tablet:grid-cols-2">
          {copy.reasons[kind].map((option) => (
            <label
              key={option.id}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2',
                reason === option.id
                  ? 'border-ink bg-surface'
                  : 'border-line hover:border-line-strong',
              )}
            >
              <input
                type="radio"
                name="reason"
                value={option.id}
                checked={reason === option.id}
                onChange={() => {
                  setReason(option.id)
                  setError(null)
                }}
                className="mt-0.5 accent-[hsl(var(--ink))]"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">{option.label}</span>
                <span className="mt-0.5 block text-xs text-ink-muted">{option.note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <h2 className="text-lg font-semibold text-ink">{copy.detailHeading}</h2>
        <label htmlFor={detailId} className="mt-4 block text-sm text-ink-muted">
          {copy.detailLabel}
        </label>
        <textarea
          id={detailId}
          value={detail}
          onChange={(event) => {
            setDetail(event.target.value)
            setError(null)
          }}
          rows={4}
          placeholder={copy.detailPlaceholder}
          className="mt-2 w-full rounded-lg border border-line-strong bg-background px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-none"
        />
      </div>

      <fieldset>
        <legend className="text-lg font-semibold text-ink">{copy.photosHeading}</legend>
        <p className="mt-1 text-sm text-ink-muted">{copy.photosHelp(MIN_PHOTOS, MAX_PHOTOS)}</p>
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
                aria-label={copy.photoRemove(i + 1)}
                className="absolute right-1 top-1 rounded-full bg-background p-1 text-ink shadow-overlay"
              >
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
          {photos.length < MAX_PHOTOS && (
            <li>
              <label
                htmlFor={fileId}
                className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong text-sm text-ink-muted hover:bg-surface has-[:focus-visible]:outline has-[:focus-visible]:outline-2"
              >
                <ImagePlus className="size-6" strokeWidth={1.5} aria-hidden />
                {copy.photoAdd}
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
                    setError(null)
                    event.target.value = ''
                  }}
                />
              </label>
            </li>
          )}
        </ul>
      </fieldset>

      <div>
        <p className="mb-4 max-w-prose text-sm text-ink-muted">{copy.notCovered}</p>
        {error !== null && (
          <p id={errorId} role="alert" className="mb-3 text-sm text-rust">
            {error}
          </p>
        )}
        <button
          type="submit"
          aria-describedby={error !== null ? errorId : undefined}
          className="inline-flex h-12 items-center rounded-full bg-accent px-8 text-sm font-semibold uppercase tracking-[0.12em] text-accent-ink transition-colors hover:bg-ink"
        >
          {copy.submit}
        </button>
      </div>
    </form>
  )
}
