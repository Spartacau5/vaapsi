'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Copy, Heart, Minus, Plus, UserPlus, X } from 'lucide-react'
import { PointsBadge } from '../points-badge'
import { loyalty, MY_VAAPSI_ID, POINT_STEP } from '@/content/loyalty'
import { findMember, spendable, useCircleStore, usePool } from '@/lib/store/circle'
import { usePointsStore } from '@/lib/store/points'
import { cn } from '@/lib/utils'

/**
 * /account/points: the circle's balance, how to earn, your Vaapsi ID, your
 * circle, giving to the Education Project, and the history. See
 * content/loyalty.ts for the rules.
 */
export function PointsHub() {
  const pool = usePool()

  return (
    <div className="space-y-12">
      {/* ---- Balance */}
      <section
        aria-labelledby="balance-heading"
        className="flex flex-wrap items-center gap-6 rounded-2xl bg-brand p-6 text-brand-ink tablet:p-8"
      >
        <PointsBadge points={pool.total} prefix="" size="lg" />
        <div className="min-w-0 flex-1">
          <h2 id="balance-heading" className="text-xs font-semibold uppercase tracking-[0.18em]">
            {loyalty.balance.heading}
          </h2>
          <p className="mt-1 font-display text-5xl font-extrabold tabular-nums">{pool.total}</p>
          <p className="mt-1 text-sm text-brand-ink-muted">
            {loyalty.balance.yours} {pool.own} · {loyalty.balance.circle} {pool.circle}
          </p>
          {pool.pending > 0 && (
            <p className="mt-1 text-sm text-brand-ink-muted">
              {loyalty.balance.pending(pool.pending)}
            </p>
          )}
          <p className="mt-3 text-xs text-brand-ink-muted">{loyalty.balance.spendNote}</p>
        </div>
      </section>

      {/* ---- Earn */}
      <section aria-labelledby="earn-heading">
        <Heading id="earn-heading">{loyalty.earn.heading}</Heading>
        <ul className="mt-4 grid gap-3 tablet:grid-cols-2">
          {loyalty.earn.items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex h-full items-center justify-between gap-3 rounded-xl border border-line p-4 transition-colors hover:border-ink"
              >
                <span>
                  <span className="block text-sm font-semibold text-ink">{item.label}</span>
                  <span className="mt-0.5 block text-xs font-semibold text-rust">
                    {item.points}
                  </span>
                  {item.note !== null && (
                    <span className="mt-1 block text-xs text-ink-muted">{item.note}</span>
                  )}
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-12 desktop:grid-cols-2">
        <Circle />
        <Donate total={pool.total} spend={pool.spend} />
      </div>

      <History />
    </div>
  )
}

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-2xl font-extrabold uppercase leading-none text-ink">
      {children}
    </h2>
  )
}

/* ---------------------------------------------------------------- Circle */

function Circle() {
  const pool = usePool()
  const incoming = useCircleStore((s) => s.incoming)
  const request = useCircleStore((s) => s.request)
  const approve = useCircleStore((s) => s.approve)
  const accept = useCircleStore((s) => s.accept)
  const decline = useCircleStore((s) => s.decline)
  const remove = useCircleStore((s) => s.remove)
  const [value, setValue] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const copy = loyalty.circle

  return (
    <section aria-labelledby="circle-heading" className="space-y-6">
      <div>
        <Heading id="circle-heading">{copy.heading}</Heading>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{copy.lede}</p>
      </div>

      {/* Your ID */}
      <div className="rounded-xl border border-line p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          {loyalty.id.heading}
        </p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="font-mono text-lg font-semibold tracking-wide text-ink">
            {MY_VAAPSI_ID}
          </span>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(MY_VAAPSI_ID)
              setCopied(true)
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink hover:border-ink"
          >
            {copied ? (
              <Check className="size-3.5" aria-hidden />
            ) : (
              <Copy className="size-3.5" aria-hidden />
            )}
            {copied ? loyalty.id.copied : loyalty.id.copy}
          </button>
        </div>
        <p className="mt-1 text-xs text-ink-muted">{loyalty.id.help}</p>
      </div>

      {/* Members */}
      <ul className="divide-y divide-line rounded-xl border border-line">
        <li className="flex items-center justify-between gap-3 p-4">
          <span className="text-sm font-semibold text-ink">{copy.you}</span>
          <span className="text-sm tabular-nums text-ink">{pool.own} pts</span>
        </li>
        {pool.members.map((m) => (
          <li key={m.id} className="flex items-center gap-3 p-4">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink">{m.name}</span>
              <span
                className={cn(
                  'block text-xs',
                  m.status === 'approved' ? 'text-ink-muted' : 'text-rust',
                )}
              >
                {m.status === 'approved' ? copy.approved : copy.pending}
              </span>
              {m.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => approve(m.id)}
                  className="mt-1 text-xs text-ink-subtle underline underline-offset-2 hover:text-ink"
                >
                  {copy.approveDemo}
                </button>
              )}
            </span>
            {m.status === 'approved' && (
              <span className="text-sm tabular-nums text-ink">{m.available} pts</span>
            )}
            <button
              type="button"
              onClick={() => remove(m.id)}
              aria-label={copy.remove(m.name)}
              className="rounded-full p-1.5 text-ink-subtle hover:bg-surface hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      {/* Add someone */}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const result = request(value)
          if (result.ok) {
            setMessage({ ok: true, text: copy.added(result.member.name) })
            setValue('')
          } else {
            setMessage({ ok: false, text: copy.errors[result.error] })
          }
        }}
      >
        <label htmlFor="circle-add" className="text-sm font-semibold text-ink">
          {copy.addLabel}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="circle-add"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setMessage(null)
            }}
            placeholder={copy.addPlaceholder}
            autoCapitalize="characters"
            className="min-w-0 flex-1 rounded-lg border border-line-strong bg-background px-3 py-2 font-mono text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-none"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-semibold text-background hover:bg-accent"
          >
            <UserPlus className="size-4" aria-hidden />
            {copy.addAction}
          </button>
        </div>
        {message !== null && (
          <p
            role={message.ok ? 'status' : 'alert'}
            className={cn('mt-2 text-xs', message.ok ? 'text-ink-muted' : 'text-rust')}
          >
            {message.text}
          </p>
        )}
      </form>

      {/* Asked to join yours */}
      {pool.mounted && incoming.length > 0 && (
        <div className="rounded-xl bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            {copy.incomingHeading}
          </p>
          <ul className="mt-3 space-y-3">
            {incoming.map((id) => {
              const person = findMember(id)
              if (person === undefined) return null
              return (
                <li key={id} className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-ink">{copy.incomingNote(person.name)}</span>
                  <span className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => accept(id)}
                      className="inline-flex h-8 items-center rounded-full bg-ink px-3.5 text-xs font-semibold text-background hover:bg-accent"
                    >
                      {copy.accept}
                    </button>
                    <button
                      type="button"
                      onClick={() => decline(id)}
                      className="inline-flex h-8 items-center rounded-full border border-line px-3.5 text-xs font-semibold text-ink hover:border-ink"
                    >
                      {copy.decline}
                    </button>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <p className="text-xs text-ink-subtle">{copy.demoNote}</p>
    </section>
  )
}

/* ---------------------------------------------------------------- Donate */

function Donate({
  total,
  spend,
}: {
  total: number
  spend: (points: number, reason: 'donate', note: string) => void
}) {
  const max = spendable(total, Number.POSITIVE_INFINITY, POINT_STEP)
  const [amount, setAmount] = useState(POINT_STEP)
  const [thanks, setThanks] = useState<number | null>(null)
  const copy = loyalty.donate
  const value = Math.min(amount, max)

  return (
    <section aria-labelledby="donate-heading" className="space-y-5">
      <div>
        <Heading id="donate-heading">{copy.heading}</Heading>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{copy.lede}</p>
      </div>

      <div className="rounded-xl border border-line p-5">
        {max < POINT_STEP ? (
          <p className="text-sm text-ink-muted">{copy.notEnough}</p>
        ) : (
          <>
            <p className="text-sm font-semibold text-ink">{copy.amountLabel}</p>
            <div className="mt-3 flex items-center gap-4">
              <StepButton
                label="Give 50 fewer points"
                disabled={value <= POINT_STEP}
                onClick={() => setAmount(Math.max(POINT_STEP, value - POINT_STEP))}
              >
                <Minus className="size-4" aria-hidden />
              </StepButton>
              <span className="min-w-[4rem] text-center font-display text-3xl font-extrabold tabular-nums text-ink">
                {value}
              </span>
              <StepButton
                label="Give 50 more points"
                disabled={value + POINT_STEP > max}
                onClick={() => setAmount(Math.min(max, value + POINT_STEP))}
              >
                <Plus className="size-4" aria-hidden />
              </StepButton>
            </div>
            <button
              type="button"
              onClick={() => {
                spend(value, 'donate', 'Education Project')
                setThanks(value)
                setAmount(POINT_STEP)
              }}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-terracotta px-6 text-sm font-semibold uppercase tracking-[0.1em] text-terracotta-ink hover:bg-rust"
            >
              <Heart className="size-4" aria-hidden />
              {copy.action(value)}
            </button>
          </>
        )}
        {thanks !== null && (
          <p role="status" className="mt-4 text-sm text-ink">
            {copy.done(thanks)}
          </p>
        )}
      </div>

      <Link
        href="/sensibility#fund"
        className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline underline-offset-4"
      >
        {copy.reportLink}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  )
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-10 items-center justify-center rounded-full border border-line text-ink hover:border-ink disabled:opacity-35"
    >
      {children}
    </button>
  )
}

/* --------------------------------------------------------------- History */

function History() {
  const entries = usePointsStore((s) => s.entries)
  const pool = usePool()
  const copy = loyalty.history
  const shown = pool.mounted ? entries : []

  return (
    <section aria-labelledby="history-heading">
      <Heading id="history-heading">{copy.heading}</Heading>
      {shown.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">{copy.empty}</p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {shown.map((e) => {
            const total = e.points - (e.fromCircle ?? 0)
            return (
              <li key={e.id} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                <span className="min-w-0">
                  <span className="text-ink">{copy.reasons[e.reason]}</span>
                  {e.note !== '' && <span className="text-ink-muted"> · {e.note}</span>}
                  {e.status === 'pending' && (
                    <span className="text-ink-subtle"> ({copy.pending})</span>
                  )}
                  {(e.fromCircle ?? 0) > 0 && (
                    <span className="block text-xs text-ink-subtle">
                      {copy.fromCircle(e.fromCircle ?? 0)}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    'shrink-0 font-semibold tabular-nums',
                    total >= 0 ? 'text-positive' : 'text-ink',
                  )}
                >
                  {total >= 0 ? `+${total}` : `−${Math.abs(total)}`}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
