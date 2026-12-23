'use client'

import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { CommentField, OverallStars, type RatingDraft } from './rating-fields'
import { Overlay } from '@/components/primitives/overlay'
import { feedbackCopy as copy } from '@/content/feedback'
import type { Rating } from '@/lib/store/feedback'

type DialogCopy = {
  title: string
  commentLabel: string
  commentPlaceholder: string
  thanksTitle: string
  thanksBody: string
}

/**
 * The rating pop-up: overall stars, an optional comment, then a
 * thank-you in place. Shared by the purchase card and the page after checkout.
 */
export function RatingDialog({
  open,
  onClose,
  text,
  lede,
  initial,
  onSubmit,
  skipLabel,
}: {
  open: boolean
  onClose: () => void
  text: DialogCopy
  lede: string
  initial: RatingDraft
  onSubmit: (rating: Rating) => void
  /** Adds a second button that closes without sending. */
  skipLabel?: string
}) {
  // Nothing is mounted until first opened; each opening starts a fresh form.
  // The form stays while closing, so the panel can fade out.
  const [session, setSession] = useState({ id: 0, open: false })
  if (session.open !== open) setSession({ id: session.id + (open ? 1 : 0), open })

  return (
    <Overlay open={open} onClose={onClose} label={text.title} side="center" className="rounded-2xl">
      {session.id > 0 && (
        <RatingForm
          key={session.id}
          text={text}
          lede={lede}
          initial={initial}
          onSubmit={onSubmit}
          onClose={onClose}
          skipLabel={skipLabel}
        />
      )}
    </Overlay>
  )
}

function RatingForm({
  text,
  lede,
  initial,
  onSubmit,
  onClose,
  skipLabel,
}: Omit<React.ComponentProps<typeof RatingDialog>, 'open'>) {
  const [draft, setDraft] = useState(initial)
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <div className="p-6 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-positive text-accent-ink">
          <Check className="size-6" strokeWidth={2.5} aria-hidden />
        </span>
        <div role="status">
          <h2 className="mt-4 text-xl font-semibold text-ink">{text.thanksTitle}</h2>
          <p className="mt-2 text-sm text-ink-muted">{text.thanksBody}</p>
        </div>
        {/* The Send button that had focus is gone, so focus moves here. */}
        {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
        <button type="button" autoFocus onClick={onClose} className="btn-primary btn-block mt-6">
          {copy.done}
        </button>
      </div>
    )
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (draft.overall === undefined) return
        onSubmit({ ...draft, overall: draft.overall, comment: draft.comment.trim() })
        setSent(true)
      }}
      className="space-y-5 p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-ink">{text.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{lede}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="-m-2 shrink-0 p-2 text-ink-muted transition-colors hover:text-ink"
        >
          <X className="size-5" strokeWidth={1.5} aria-hidden />
        </button>
      </div>

      <OverallStars value={draft.overall} onChange={(overall) => setDraft({ ...draft, overall })} />
      <CommentField
        label={text.commentLabel}
        placeholder={text.commentPlaceholder}
        value={draft.comment}
        onChange={(comment) => setDraft({ ...draft, comment })}
      />

      <div className="space-y-2">
        {draft.overall === undefined && (
          <p className="text-center text-xs text-ink-muted">{copy.needsStars}</p>
        )}
        <button
          type="submit"
          disabled={draft.overall === undefined}
          className="btn-primary btn-block"
        >
          {copy.submit}
        </button>
        {skipLabel !== undefined && (
          <button
            type="button"
            onClick={onClose}
            className="block w-full py-2 text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
          >
            {skipLabel}
          </button>
        )}
      </div>
    </form>
  )
}
