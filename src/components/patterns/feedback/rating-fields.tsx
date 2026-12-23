'use client'

import { useId } from 'react'
import { StarInput } from './star-input'
import { feedbackCopy as copy } from '@/content/feedback'
import type { Rating } from '@/lib/store/feedback'

/** A rating being filled in: the overall stars may not be picked yet. */
export type RatingDraft = Omit<Rating, 'overall'> & { overall: number | undefined }

export const emptyRating: RatingDraft = { overall: undefined, comment: '' }

/** The overall stars, with a word for the number picked. */
export function OverallStars({
  value,
  onChange,
}: {
  value: number | undefined
  onChange: (value: number) => void
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink">{copy.overall}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="-ml-1">
          <StarInput label={copy.overall} value={value} onChange={onChange} />
        </div>
        {value !== undefined && (
          <span className="text-sm font-medium text-ink-muted">{copy.words[value - 1]}</span>
        )}
      </div>
    </div>
  )
}

/** The open field under a rating. */
export function CommentField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        <span className="text-xs text-ink-muted">{copy.optional}</span>
      </p>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        maxLength={1000}
        placeholder={placeholder}
        className="mt-2 w-full rounded-lg border border-line-strong bg-background px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-none"
      />
    </div>
  )
}
