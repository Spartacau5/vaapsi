'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { CommentField, emptyRating, OverallStars, type RatingDraft } from './rating-fields'
import { FAULT_REASONS, feedbackCopy, LOW_RATING } from '@/content/feedback'
import { useFeedbackStore, type SaleFeedback } from '@/lib/store/feedback'
import { cn } from '@/lib/utils'

const copy = feedbackCopy.sale

/**
 * The sell flow's feedback step: how the purchase was, why it is being sold
 * and, if the piece fell short, what was wrong. The rating is the same one the
 * purchase card shows, so it starts from whatever was given there.
 */
export function SaleReasonStep({
  lineId,
  busy,
  onBack,
  onContinue,
}: {
  lineId: string
  busy: boolean
  onBack: () => void
  onContinue: () => void
}) {
  const ratePurchase = useFeedbackStore((s) => s.ratePurchase)
  const explainSale = useFeedbackStore((s) => s.explainSale)
  // Read once: this step only ever mounts in the browser, mid-flow.
  const [rating, setRating] = useState<RatingDraft>(
    () => useFeedbackStore.getState().purchases[lineId] ?? emptyRating,
  )
  const [sale, setSale] = useState<SaleFeedback>(
    () => useFeedbackStore.getState().sales[lineId] ?? { reasons: [], problems: [], comment: '' },
  )

  const { overall } = rating
  const fellShort =
    sale.reasons.some((id) => FAULT_REASONS.includes(id)) ||
    (overall !== undefined && overall <= LOW_RATING)
  const ready = overall !== undefined && sale.reasons.length > 0

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (overall === undefined || !ready) return
        ratePurchase(lineId, { ...rating, overall })
        explainSale(lineId, {
          reasons: sale.reasons,
          // Ticked, then the question went away: not an answer any more.
          problems: fellShort ? sale.problems : [],
          comment: sale.comment.trim(),
        })
        onContinue()
      }}
    >
      <h2 className="font-display text-2xl font-extrabold uppercase leading-tight text-ink desktop:text-3xl">
        {copy.heading}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">{copy.lede}</p>

      <div className="mt-6 max-w-xl space-y-8">
        <section className="rounded-xl border border-line p-5">
          <h3 className="mb-4 text-lg font-semibold text-ink">{copy.ratingHeading}</h3>
          <OverallStars
            value={overall}
            onChange={(stars) => setRating({ ...rating, overall: stars })}
          />
        </section>

        <Chips
          legend={copy.reasonsHeading}
          help={copy.reasonsHelp}
          options={copy.reasons}
          selected={sale.reasons}
          onChange={(reasons) => setSale({ ...sale, reasons })}
        />

        {fellShort && (
          <Chips
            legend={copy.problemsHeading}
            help={copy.reasonsHelp}
            options={copy.problems}
            selected={sale.problems}
            onChange={(problems) => setSale({ ...sale, problems })}
          />
        )}

        <CommentField
          label={copy.commentLabel}
          placeholder={copy.commentPlaceholder}
          value={sale.comment}
          onChange={(comment) => setSale({ ...sale, comment })}
        />
      </div>

      {!ready && <p className="mt-6 text-sm text-ink-muted">{copy.missing}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 items-center justify-center rounded-full border border-line-strong px-6 text-sm font-medium text-ink transition-colors hover:border-ink"
        >
          {copy.back}
        </button>
        <button type="submit" disabled={!ready || busy} className="btn-primary">
          {busy ? copy.busy : copy.submit}
          {!busy && <ArrowRight className="size-4" aria-hidden />}
        </button>
      </div>
    </form>
  )
}

/** Pick any number. Checkboxes underneath, drawn as the site's choice pills. */
function Chips<Id extends string>({
  legend,
  help,
  options,
  selected,
  onChange,
}: {
  legend: string
  help: string
  options: ReadonlyArray<{ id: Id; label: string }>
  selected: readonly Id[]
  onChange: (selected: readonly Id[]) => void
}) {
  return (
    <fieldset>
      <legend className="text-lg font-semibold text-ink">{legend}</legend>
      <p className="mt-1 text-sm text-ink-muted">{help}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map(({ id, label }) => {
          const on = selected.includes(id)
          return (
            <label
              key={id}
              className={cn(
                'relative inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                on
                  ? 'border-ink bg-ink text-background'
                  : 'border-line-strong text-ink hover:border-ink',
              )}
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() => onChange(on ? selected.filter((x) => x !== id) : [...selected, id])}
                className="sr-only"
              />
              {label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
