'use client'

import { useId, useState } from 'react'
import { Check, ChevronDown, Tag, X } from 'lucide-react'
import { checkout } from '@/content/checkout'
import { checkPromo, type PromoResult } from '@/lib/promo'

type Applied = Extract<PromoResult, { ok: true }>

/**
 * "Have a promo code?" at checkout: folded until asked, one code per order,
 * a clear error or a clear "applied" with a way to remove it. The check is a
 * placeholder (lib/promo); the page owns what an applied code is worth.
 */
export function PromoCode({
  applied,
  onApply,
}: {
  applied: Applied | null
  onApply: (promo: Applied | null) => void
}) {
  const copy = checkout.promo
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const inputId = useId()
  const errorId = useId()

  if (applied !== null) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2.5 text-sm">
        <span className="flex min-w-0 items-center gap-2">
          <Check className="size-4 shrink-0 text-positive" aria-hidden />
          <span className="truncate">
            <span className="font-semibold text-ink">{applied.code}</span>{' '}
            <span className="text-ink-muted">· {applied.label}</span>
          </span>
        </span>
        <button
          type="button"
          onClick={() => {
            onApply(null)
            setCode('')
          }}
          aria-label={copy.remove(applied.code)}
          className="rounded-full p-1 text-ink-muted hover:bg-background hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    )
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={false}
        className="flex items-center gap-2 text-sm font-semibold text-ink underline-offset-4 hover:underline"
      >
        <Tag className="size-4 text-ink-muted" aria-hidden />
        {copy.toggle}
        <ChevronDown className="size-4" aria-hidden />
      </button>
    )
  }

  async function apply() {
    setBusy(true)
    const result = await checkPromo(code)
    setBusy(false)
    if (result.ok) {
      setError(null)
      onApply(result)
    } else {
      setError(result.message)
    }
  }

  return (
    <div>
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {copy.label}
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id={inputId}
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            setError(null)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              void apply()
            }
          }}
          autoComplete="off"
          autoCapitalize="characters"
          aria-invalid={error !== null}
          aria-describedby={error !== null ? errorId : undefined}
          placeholder={copy.placeholder}
          className="h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-background px-3 text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-none"
        />
        <button
          type="button"
          onClick={() => void apply()}
          disabled={busy}
          className="h-11 rounded-lg bg-ink px-5 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
        >
          {copy.apply}
        </button>
      </div>
      {error !== null && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-rust">
          {error}
        </p>
      )}
    </div>
  )
}
