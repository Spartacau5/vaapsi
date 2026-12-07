'use client'

import { useEffect, useId, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, ImagePlus, Scissors, Sparkles, Type as TypeIcon, X } from 'lucide-react'
import { MakeItYoursTerms } from '@/components/patterns/product/make-it-yours-card'
import { ideas, makeItYourOwn, type IdeaId, type MakerMode } from '@/content/customise'
import { useMakeItYoursStore } from '@/lib/store/make-it-yours'
import { cn } from '@/lib/utils'

/**
 * The Make it your own request: what, more detail, how, terms, send.
 *
 * Three questions and a checkbox, because what we need is enough to pick a
 * maker, not a specification: the maker and the owner settle the rest between
 * them. The reference picture is optional and stays on the device (a preview
 * only) until there is somewhere to upload it.
 *
 * The send button stays live and says what is missing, rather than greying out
 * with no reason given.
 */

const ICONS: Partial<Record<IdeaId, typeof Sparkles>> = {
  initials: TypeIcon,
  repair: Scissors,
  other: Sparkles,
}

export function MakeItYoursRequest({ lineId }: { lineId: string }) {
  const copy = makeItYourOwn.request
  const submit = useMakeItYoursStore((s) => s.submit)
  const existing = useMakeItYoursStore((s) => s.requests[lineId])

  const [idea, setIdea] = useState<IdeaId | null>(null)
  const [detail, setDetail] = useState('')
  const [mode, setMode] = useState<MakerMode>('local')
  const [photo, setPhoto] = useState<{ name: string; url: string } | null>(null)
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const detailId = useId()
  const photoId = useId()
  const errorId = useId()

  // Free the preview's object URL when it is replaced or the page closes.
  useEffect(() => {
    if (photo === null) return
    return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  if (mounted && existing !== undefined) {
    return (
      <div role="status" className="rounded-2xl bg-brand p-6 text-brand-ink desktop:p-8">
        <p className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase">
          <Check className="size-6" strokeWidth={2} aria-hidden />
          {copy.doneTitle}
        </p>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-brand-ink-muted">
          {copy.doneBody}
        </p>
        <Link
          href="/account/purchases"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-terracotta px-6 text-sm font-semibold uppercase tracking-[0.1em] text-terracotta-ink hover:bg-rust"
        >
          {copy.doneBack}
        </Link>
      </div>
    )
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (idea === null) return setError(copy.missingIdea)
    if (!agreed) return setError(copy.missingAgree)
    setError(null)
    submit(lineId, { idea, detail: detail.trim(), mode, photoName: photo?.name ?? null })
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

      {/* ---- 2. More */}
      <div>
        <h2 className="text-lg font-semibold text-ink">{copy.detailHeading}</h2>
        <label htmlFor={detailId} className="mt-4 block text-sm text-ink-muted">
          {copy.detailLabel}
        </label>
        <textarea
          id={detailId}
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
          rows={4}
          placeholder={copy.detailPlaceholder}
          className="mt-2 w-full rounded-lg border border-line-strong bg-background px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-none"
        />

        <div className="mt-4">
          {photo === null ? (
            <label
              htmlFor={photoId}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-line-strong p-4 text-sm text-ink transition-colors hover:bg-surface has-[:focus-visible]:outline has-[:focus-visible]:outline-2"
            >
              <ImagePlus className="size-5 shrink-0 text-ink-muted" strokeWidth={1.5} aria-hidden />
              <span>
                <span className="block font-semibold">{copy.photoLabel}</span>
                <span className="block text-xs text-ink-muted">{copy.photoHelp}</span>
              </span>
              <input
                id={photoId}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file !== undefined) {
                    setPhoto({ name: file.name, url: URL.createObjectURL(file) })
                  }
                }}
              />
            </label>
          ) : (
            <div className="flex items-center gap-3 rounded-lg border border-line p-3">
              <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-surface">
                {/* A local object URL: next/image cannot optimise it. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="" className="size-full object-cover" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-ink">{photo.name}</span>
              <button
                type="button"
                onClick={() => setPhoto(null)}
                aria-label={copy.photoRemove}
                className="rounded-full p-2 text-ink-muted hover:bg-surface hover:text-ink"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ---- 3. How */}
      <fieldset>
        <legend className="text-lg font-semibold text-ink">{copy.modeHeading}</legend>
        <div className="mt-4 grid gap-3 tablet:grid-cols-2">
          {copy.modes.map((option) => (
            <label
              key={option.id}
              className={cn(
                'ease flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors duration-fast has-[:focus-visible]:outline has-[:focus-visible]:outline-2',
                mode === option.id
                  ? 'border-ink bg-surface'
                  : 'border-line hover:border-line-strong',
              )}
            >
              <input
                type="radio"
                name="mode"
                value={option.id}
                checked={mode === option.id}
                onChange={() => setMode(option.id)}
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

      {/* ---- Terms, then send */}
      <div className="rounded-xl border border-line bg-surface p-5">
        <MakeItYoursTerms tone="natural" />
        <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => {
              setAgreed(event.target.checked)
              setError(null)
            }}
            className="size-4 accent-[hsl(var(--ink))]"
          />
          {copy.agree}
        </label>
      </div>

      <div>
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
