'use client'

import { useId, useState } from 'react'
import { newsletter } from '@/content/brand'
import { Reveal } from '@/components/patterns/reveal'

/**
 * "Stay in touch", on cream so the page does not end green on green
 * (branding team, Dec 9). There is no mailing-list backend yet, so a valid address
 * is acknowledged on the page and nothing is sent. The India team wires
 * `onSubmit` to the real endpoint (docs/brand-redesign.md, open items).
 */
export function Newsletter() {
  const inputId = useId()
  const errorId = useId()
  const [state, setState] = useState<'idle' | 'invalid' | 'done'>('idle')

  return (
    <section
      aria-labelledby={`${inputId}-heading`}
      className="border-t border-line bg-natural py-section-tight text-brand-forest"
    >
      <Reveal className="mx-auto flex max-w-container flex-col gap-6 px-gutter desktop:flex-row desktop:items-center desktop:justify-between">
        <div className="max-w-md">
          <h2
            id={`${inputId}-heading`}
            className="font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-extrabold uppercase leading-none"
          >
            {newsletter.heading}
          </h2>
          <p className="mt-3 text-sm text-brand-forest/75">{newsletter.body}</p>
        </div>

        {state === 'done' ? (
          <p role="status" className="text-base font-semibold">
            {newsletter.done}
          </p>
        ) : (
          <form
            noValidate
            className="flex w-full max-w-md flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              const value = new FormData(event.currentTarget).get('email')
              const ok = typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
              setState(ok ? 'done' : 'invalid')
            }}
          >
            <label htmlFor={inputId} className="sr-only">
              {newsletter.label}
            </label>
            <div className="flex gap-2">
              <input
                id={inputId}
                name="email"
                type="email"
                autoComplete="email"
                placeholder={newsletter.placeholder}
                aria-invalid={state === 'invalid'}
                aria-describedby={state === 'invalid' ? errorId : undefined}
                className="h-11 min-w-0 flex-1 rounded-full border-2 border-brand-forest/50 bg-transparent px-5 text-sm text-brand-forest placeholder:text-brand-forest/60 focus:border-brand-forest focus:outline-none"
              />
              <button
                type="submit"
                className="h-11 rounded-full bg-brand px-6 text-sm font-semibold uppercase tracking-[0.12em] text-brand-ink transition-opacity hover:opacity-90"
              >
                {newsletter.submit}
              </button>
            </div>
            {state === 'invalid' && (
              <p id={errorId} className="px-5 text-sm text-brand-forest">
                {newsletter.invalid}
              </p>
            )}
          </form>
        )}
      </Reveal>
    </section>
  )
}
