'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { states } from '@/content/states'

/**
 * Route error boundary.
 *
 * The copy says what happened and what to do next. It does not apologise, does
 * not say "oops", and does not blame the shopper. Nobody has ever felt better
 * about a failed page because it was sorry.
 *
 * The technical detail is shown in development only. In production it is a
 * string a shopper cannot act on, and `digest` is the thing support actually
 * needs — so that is what gets surfaced instead.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Replace with the real reporter when one exists. Left as console.error
    // rather than silently swallowed — an error boundary that loses the error is
    // worse than no boundary.
    console.error(error)
  }, [error])

  return (
    <section className="bg-brand text-brand-ink">
      <div className="mx-auto flex min-h-[60svh] max-w-container flex-col justify-center gap-4 px-gutter py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-muted">
          {states.error.eyebrow}
        </p>
        <h1 className="max-w-2xl font-display text-[clamp(2.25rem,5vw,4rem)] font-extrabold uppercase leading-[0.95]">
          {states.error.title}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-brand-ink-muted">{states.error.body}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="btn bg-terracotta text-terracotta-ink hover:bg-brand-ink hover:text-brand"
          >
            {states.error.retry}
          </button>
          <Link
            href="/"
            className="btn border-2 border-brand-ink text-brand-ink hover:bg-brand-ink hover:text-brand"
          >
            {states.error.home}
          </Link>
        </div>

        {process.env.NODE_ENV === 'development' && (
          <details className="mt-12 border-t border-brand-ink/30 pt-6">
            <summary className="cursor-pointer text-xs uppercase tracking-caps text-brand-ink-muted">
              {states.error.detail}
            </summary>
            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap text-xs text-brand-ink-muted">
              {error.message}
              {error.stack !== undefined && `\n\n${error.stack}`}
            </pre>
          </details>
        )}

        {error.digest !== undefined && (
          <p className="mt-4 text-xs tabular-nums text-brand-ink-muted">Reference {error.digest}</p>
        )}
      </div>
    </section>
  )
}
