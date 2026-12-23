'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  Gem,
  ImagePlus,
  Info,
  Layers,
  Lock,
  Plus,
  Shapes,
  RotateCcw,
  ScanSearch,
  Shirt,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from 'lucide-react'
import { SaleReasonStep } from '../feedback/sale-reason-step'
import {
  accountCopy,
  RESALE_COMMISSION_PERCENT,
  RESALE_PAYOUT_DAYS,
  RESALE_SHIPPING_INR,
  resalePayout,
  type PayoutMethod,
} from '@/content/account'
import { conditionCopy } from '@/content/product'
import { formatInr } from '@/lib/format/currency'
import { PHOTO_QUALITY } from '@/lib/image'
import { fileToDataUrl } from '@/lib/image-file'
import { priceWarning } from '@/lib/data/resale'
import { ADDITION_KINDS, CONDITIONS } from '@/lib/types'
import type {
  AdditionKind,
  DeclaredAddition,
  OrderLine,
  ResaleAssessment,
  ResaleShot,
} from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * "Sell it back": photographs in, price out, listing live.
 *
 * ## Layout
 *
 * Two columns on desktop. The step sits on the left; on the right, a live
 * preview of the listing builds up as the seller goes: their photo, then our
 * read of the condition, then their price and what they receive. Selling is
 * abstract until you can see the thing a buyer will see, so the preview is the
 * point of the screen, not decoration. On a phone the preview collapses to a
 * compact strip above the step.
 *
 * ## The photographs are the authorisation
 *
 * There is no sign-in in this flow, and that is the design rather than a gap.
 * A password proves who is typing; a photograph of the label proves what someone
 * is holding, which is the claim that matters when the rule is "you can only
 * sell back what you bought here". So the label shot gates everything.
 *
 * ## The quote
 *
 * 1. Provenance before price: two different claims, never fused.
 * 2. Every deduction next to the thing it deducts for.
 * 3. Additions (embroidery, patches, repairs) raise the price.
 * 4. The range is the market, not our offer. The seller sets the price; an
 *    unusual one gets a flag, never a block.
 *
 * ⚠️ The read itself is a demonstration: no model behind it. The page says so.
 */

type Step = 'photos' | 'declare' | 'why' | 'quote' | 'price' | 'done'
const STEPS = ['photos', 'declare', 'why', 'quote', 'price'] as const

/** One-tap flaws. Each is just text added to the declaration. */
const QUICK_FLAWS = [
  'Faded in places',
  'Small mark or stain',
  'Loose or missing button',
  'Hem altered',
  'Repaired',
  'Frayed edges',
] as const

const SHOT_ICONS: Record<string, typeof Tag> = {
  tag: Tag,
  front: Shirt,
  back: RotateCcw,
  wear: ScanSearch,
  extras: Sparkles,
}

const ADDITION_ICONS: Record<AdditionKind, typeof Tag> = {
  embroidery: Sparkles,
  patches: Shapes,
  charms: Gem,
  fabric: Layers,
  other: Plus,
}

/** One ticked addition, as the seller is filling it in. */
type AdditionDraft = { note: string; photo?: string }

const primary =
  'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-8 text-sm font-semibold uppercase tracking-[0.12em] text-accent-ink transition-colors hover:bg-ink disabled:pointer-events-none disabled:opacity-40'
const secondary =
  'inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line-strong px-6 text-sm font-medium text-ink transition-colors hover:border-ink'

export function SellFlow({
  line,
  shots,
  locked = false,
  /** Runs the assessment. Passed in so this component stays presentational. */
  onAssess,
  onSubmit,
}: {
  line: OrderLine
  shots: readonly ResaleShot[]
  /** The selling rules are not all ticked yet: photos cannot be added. */
  locked?: boolean
  onAssess: (input: {
    shotIds: readonly string[]
    declaredFlaws: readonly string[]
    hasCustomisations: boolean
    additions: readonly DeclaredAddition[]
  }) => Promise<ResaleAssessment>
  onSubmit: (input: {
    askingInr: number
    /** Bank account or Vaapsi Points (Kanu, Dec 3). */
    payoutMethod: PayoutMethod
    assessment: ResaleAssessment
    /** Uploaded photos as data URLs, in shot order. Sample frames carry none. */
    photos: readonly string[]
  }) => Promise<string>
}) {
  const [step, setStep] = useState<Step>('photos')
  const [added, setAdded] = useState<readonly string[]>([])
  /** Uploaded photo per shot id. A sample frame is in `added` with no photo. */
  const [photos, setPhotos] = useState<Readonly<Record<string, string>>>({})
  const [declared, setDeclared] = useState<readonly string[]>([])
  const [draft, setDraft] = useState('')
  const [hasCustomisations, setHasCustomisations] = useState(false)
  /** Ticked additions, in the order the seller ticked them. */
  const [additions, setAdditions] = useState<Partial<Record<AdditionKind, AdditionDraft>>>({})
  const [assessment, setAssessment] = useState<ResaleAssessment | null>(null)
  const [asking, setAsking] = useState<number | null>(null)
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('bank')
  const [busy, setBusy] = useState(false)
  const [reference, setReference] = useState<string | null>(null)

  // Steps differ in length, so each one starts from its top.
  const top = useRef<HTMLDivElement>(null)
  const shownStep = useRef(step)
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    top.current?.scrollIntoView?.({ block: 'start' })
  }, [step])

  const requiredShots = shots.filter((shot) => shot.required)
  const hasAllRequired = requiredShots.every((shot) => added.includes(shot.id))

  const cover = photos.front ?? photos.back ?? Object.values(photos)[0] ?? undefined

  async function runAssessment() {
    setBusy(true)
    const declaredAdditions: DeclaredAddition[] = hasCustomisations
      ? ADDITION_KINDS.filter((kind) => additions[kind] !== undefined).map((kind) => ({
          kind,
          note: additions[kind]?.note ?? '',
          photographed: additions[kind]?.photo !== undefined,
        }))
      : []
    const result = await onAssess({
      shotIds: added,
      declaredFlaws: declared,
      hasCustomisations: hasCustomisations && declaredAdditions.length === 0,
      additions: declaredAdditions,
    })
    setAssessment(result)
    setAsking(result.suggestedInr.mid)
    setBusy(false)
    setStep('quote')
  }

  async function submit() {
    if (assessment === null || asking === null) return
    setBusy(true)
    const ordered = [
      ...shots.map((shot) => photos[shot.id]),
      ...(hasCustomisations ? ADDITION_KINDS.map((kind) => additions[kind]?.photo) : []),
    ].filter((p): p is string => p !== undefined)
    const ref = await onSubmit({ askingInr: asking, payoutMethod, assessment, photos: ordered })
    setReference(ref)
    setBusy(false)
    setStep('done')
  }

  const toggleFlaw = (flaw: string) =>
    setDeclared((current) =>
      current.includes(flaw) ? current.filter((x) => x !== flaw) : [...current, flaw],
    )

  if (step === 'done' && reference !== null && asking !== null) {
    return <Done reference={reference} line={line} cover={cover} asking={asking} />
  }

  return (
    <div className="grid gap-8 desktop:grid-cols-[minmax(0,1fr)_22rem] desktop:gap-12">
      <div ref={top} className="min-w-0 scroll-mt-28">
        <Stepper step={step} onJump={(s) => setStep(s)} reached={assessment !== null} />

        <div className="mt-8">
          {step === 'photos' && (
            <PhotoStep
              shots={shots}
              locked={locked}
              added={added}
              photos={photos}
              sampleImage={line.product.primaryImage.url}
              onToggle={(id) => {
                setAdded((current) =>
                  current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
                )
                setPhotos(({ [id]: _removed, ...rest }) => rest)
              }}
              onUpload={(id, dataUrl) => {
                setAdded((current) => (current.includes(id) ? current : [...current, id]))
                setPhotos((current) => ({ ...current, [id]: dataUrl }))
              }}
              canContinue={hasAllRequired}
              onContinue={() => setStep('declare')}
            />
          )}

          {step === 'declare' && (
            <DeclareStep
              declared={declared}
              draft={draft}
              onDraft={setDraft}
              onToggle={toggleFlaw}
              onAdd={() => {
                const value = draft.trim()
                if (value === '' || declared.includes(value)) return setDraft('')
                setDeclared((current) => [...current, value])
                setDraft('')
              }}
              hasCustomisations={hasCustomisations}
              onCustomisations={setHasCustomisations}
              additions={additions}
              onAdditions={setAdditions}
              onBack={() => setStep('photos')}
              onContinue={() => setStep('why')}
            />
          )}

          {step === 'why' && (
            <SaleReasonStep
              lineId={line.id}
              busy={busy}
              onBack={() => setStep('declare')}
              onContinue={runAssessment}
            />
          )}

          {step === 'quote' && assessment !== null && (
            <QuoteStep
              line={line}
              assessment={assessment}
              onBack={() => setStep('photos')}
              onContinue={() => setStep('price')}
            />
          )}

          {step === 'price' && assessment !== null && asking !== null && (
            <PriceStep
              assessment={assessment}
              asking={asking}
              onAsking={setAsking}
              busy={busy}
              onBack={() => setStep('quote')}
              payoutMethod={payoutMethod}
              onPayoutMethod={setPayoutMethod}
              onSubmit={submit}
            />
          )}
        </div>
      </div>

      <ListingPreview
        line={line}
        cover={cover}
        photoCount={Object.keys(photos).length}
        assessment={assessment}
        asking={step === 'price' ? asking : null}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------

function Stepper({
  step,
  onJump,
  reached,
}: {
  step: Step
  onJump: (step: Step) => void
  reached: boolean
}) {
  const current = STEPS.indexOf(step as (typeof STEPS)[number])
  return (
    <ol className="flex items-start">
      {STEPS.map((key, index) => {
        const done = index < current
        const active = index === current
        // Earlier steps can be revisited; later ones only once reached.
        const canJump = done && (index < 3 || reached)
        const dot = (
          <span
            className={cn(
              'flex size-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
              done && 'border-brand bg-brand text-brand-ink',
              active && 'border-accent bg-accent text-accent-ink',
              !done && !active && 'border-line-strong text-ink-subtle',
            )}
          >
            {done ? <Check className="size-4" strokeWidth={2.5} aria-hidden /> : index + 1}
          </span>
        )
        return (
          <li key={key} className="flex flex-1 flex-col items-start last:flex-none">
            <div className="flex w-full items-center">
              {canJump ? (
                <button type="button" onClick={() => onJump(key)} className="rounded-full">
                  {dot}
                  <span className="sr-only">{`Back to: ${accountCopy.sell.steps[key]}`}</span>
                </button>
              ) : (
                dot
              )}
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn('mx-2 h-0.5 flex-1 rounded-full', done ? 'bg-brand' : 'bg-line')}
                />
              )}
            </div>
            <span
              aria-current={active ? 'step' : undefined}
              className={cn(
                'mt-2 hidden pr-2 text-xs tablet:block',
                active ? 'font-semibold text-ink' : 'text-ink-muted',
              )}
            >
              {accountCopy.sell.steps[key]}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function StepHeading({ title, lede }: { title: string; lede: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-display text-2xl font-extrabold uppercase leading-tight text-ink desktop:text-3xl">
        {title}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">{lede}</p>
    </div>
  )
}

// ---------------------------------------------------------------------------

function PhotoStep({
  shots,
  locked,
  added,
  photos,
  sampleImage,
  onToggle,
  onUpload,
  canContinue,
  onContinue,
}: {
  shots: readonly ResaleShot[]
  locked: boolean
  added: readonly string[]
  photos: Readonly<Record<string, string>>
  sampleImage: string
  onToggle: (id: string) => void
  onUpload: (id: string, dataUrl: string) => void
  canContinue: boolean
  onContinue: () => void
}) {
  const [reading, setReading] = useState<string | null>(null)

  return (
    <section>
      <StepHeading title={accountCopy.sell.photos.heading} lede={accountCopy.sell.photos.lede} />

      {locked && (
        <p
          id="photos-locked"
          className="mb-5 flex items-start gap-2 rounded-lg bg-surface px-3 py-2.5 text-sm font-medium text-ink"
        >
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
          {accountCopy.sell.rules.locked}
        </p>
      )}

      <ul className={cn('grid grid-cols-2 gap-4 tablet:grid-cols-3', locked && 'opacity-50')}>
        {shots.map((shot) => {
          const isAdded = added.includes(shot.id)
          const photo = photos[shot.id]
          const isSample = isAdded && photo === undefined
          const Icon = SHOT_ICONS[shot.id] ?? Camera
          return (
            <li key={shot.id} className="flex flex-col">
              <div
                className={cn(
                  'group relative aspect-square overflow-hidden rounded-xl border-2 transition-colors',
                  isAdded ? 'border-brand' : 'border-dashed border-line-strong hover:border-ink',
                  !isAdded && 'bg-surface',
                )}
              >
                {photo !== undefined && (
                  // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
                  <img
                    src={photo}
                    alt={`Your photo: ${shot.label}`}
                    className="absolute inset-0 size-full object-cover"
                  />
                )}
                {isSample && (
                  <Image
                    src={sampleImage}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 15rem, 45vw"
                    className="object-cover opacity-80"
                  />
                )}

                {/* The whole tile is the upload control when empty. */}
                <label
                  className={cn(
                    'absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center focus-within:outline focus-within:outline-2 focus-within:-outline-offset-4 focus-within:outline-ink',
                    locked ? 'cursor-not-allowed' : 'cursor-pointer',
                    isAdded &&
                      'opacity-0 transition-opacity focus-within:bg-ink/50 focus-within:opacity-100 group-hover:bg-ink/50 group-hover:opacity-100',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-14 items-center justify-center rounded-full',
                      isAdded ? 'bg-background text-ink' : 'bg-background text-rust shadow-overlay',
                    )}
                  >
                    {reading === shot.id ? (
                      <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    ) : isAdded ? (
                      <Camera className="size-6" strokeWidth={1.5} aria-hidden />
                    ) : (
                      <Icon className="size-6" strokeWidth={1.5} aria-hidden />
                    )}
                  </span>
                  <span
                    className={cn(
                      'text-sm font-semibold',
                      isAdded ? 'text-background' : 'text-ink',
                    )}
                  >
                    {isAdded ? accountCopy.sell.photos.replace : accountCopy.sell.photos.upload}
                    <span className="sr-only">{`: ${shot.label}`}</span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    disabled={locked}
                    aria-describedby={locked ? 'photos-locked' : undefined}
                    className="sr-only"
                    onChange={async (event) => {
                      const file = event.target.files?.[0]
                      event.target.value = ''
                      if (file === undefined) return
                      setReading(shot.id)
                      try {
                        onUpload(shot.id, await fileToDataUrl(file))
                      } finally {
                        setReading(null)
                      }
                    }}
                  />
                </label>

                <span
                  className={cn(
                    'pointer-events-none absolute left-2 top-2 rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em]',
                    isAdded
                      ? 'bg-brand text-brand-ink'
                      : shot.required
                        ? 'bg-accent text-accent-ink'
                        : 'bg-background text-ink-muted',
                  )}
                >
                  {isSample
                    ? 'Sample'
                    : isAdded
                      ? accountCopy.sell.photos.added
                      : shot.required
                        ? accountCopy.sell.photos.required
                        : accountCopy.sell.photos.optional}
                </span>

                {isAdded && (
                  <button
                    type="button"
                    onClick={() => onToggle(shot.id)}
                    className="absolute right-2 top-2 z-10 flex size-8 items-center justify-center rounded-full bg-background text-ink shadow-overlay hover:bg-surface"
                  >
                    <X className="size-4" strokeWidth={2} aria-hidden />
                    <span className="sr-only">{`${accountCopy.sell.photos.remove}: ${shot.label}`}</span>
                  </button>
                )}
              </div>

              <p className="mt-2 text-sm font-semibold text-ink">{shot.label}</p>
              <p className="text-xs leading-snug text-ink-muted">{shot.instruction}</p>
              {!isAdded && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => onToggle(shot.id)}
                  className="mt-1 self-start text-xs text-ink-subtle underline underline-offset-2 hover:text-ink disabled:cursor-not-allowed"
                >
                  {accountCopy.sell.photos.simulate}
                  <span className="sr-only">{`: ${shot.label}`}</span>
                </button>
              )}
            </li>
          )
        })}
      </ul>

      <p className="mt-6 text-xs text-ink-subtle">{accountCopy.sell.photos.simulateNote}</p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onContinue}
          disabled={locked || !canContinue}
          className={primary}
        >
          Continue
          <ArrowRight className="size-4" aria-hidden />
        </button>
        {!canContinue && (
          <p className="flex max-w-sm items-start gap-2 text-xs text-ink-muted">
            <Tag className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              <strong className="font-semibold text-ink">{accountCopy.sell.blocked.title}.</strong>{' '}
              {accountCopy.sell.blocked.body}
            </span>
          </p>
        )}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------

function DeclareStep({
  declared,
  draft,
  onDraft,
  onToggle,
  onAdd,
  hasCustomisations,
  onCustomisations,
  additions,
  onAdditions,
  onBack,
  onContinue,
}: {
  declared: readonly string[]
  draft: string
  onDraft: (value: string) => void
  onToggle: (flaw: string) => void
  onAdd: () => void
  hasCustomisations: boolean
  onCustomisations: (value: boolean) => void
  additions: Partial<Record<AdditionKind, AdditionDraft>>
  onAdditions: (next: Partial<Record<AdditionKind, AdditionDraft>>) => void
  onBack: () => void
  onContinue: () => void
}) {
  const custom = declared.filter((d) => !(QUICK_FLAWS as readonly string[]).includes(d))
  return (
    <section>
      <StepHeading title={accountCopy.sell.declare.heading} lede={accountCopy.sell.declare.lede} />

      <fieldset>
        <legend className="text-sm font-semibold text-ink">Tap anything that applies</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_FLAWS.map((flaw) => {
            const on = declared.includes(flaw)
            return (
              <button
                key={flaw}
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(flaw)}
                className={cn(
                  'inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors',
                  on
                    ? 'border-brand bg-brand text-brand-ink'
                    : 'border-line-strong text-ink hover:border-ink',
                )}
              >
                {on ? (
                  <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
                ) : (
                  <Plus className="size-3.5" aria-hidden />
                )}
                {flaw}
              </button>
            )
          })}
          {custom.map((flaw) => (
            <button
              key={flaw}
              type="button"
              onClick={() => onToggle(flaw)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-brand bg-brand px-4 text-sm text-brand-ink"
            >
              {flaw}
              <X className="size-3.5" aria-hidden />
              <span className="sr-only">{accountCopy.sell.photos.remove}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 flex max-w-xl gap-2">
        <input
          type="text"
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              onAdd()
            }
          }}
          placeholder={accountCopy.sell.declare.placeholder}
          aria-label="Something else"
          className="h-11 min-w-0 flex-1 rounded-full border border-line bg-surface-raised px-5 text-sm text-ink focus:border-ink focus:outline-none"
        />
        <button type="button" onClick={onAdd} className={cn(secondary, 'h-11')}>
          {accountCopy.sell.declare.add}
        </button>
      </div>
      {declared.length === 0 && (
        <p className="mt-2 px-5 text-xs text-ink-subtle">{accountCopy.sell.declare.none}</p>
      )}

      {/* Customisations, framed as upside: a checklist that opens into a form. */}
      <AdditionsPanel
        open={hasCustomisations}
        onOpen={onCustomisations}
        additions={additions}
        onAdditions={onAdditions}
      />

      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={onBack} className={secondary}>
          <ArrowLeft className="size-4" aria-hidden />
          Photos
        </button>
        <button type="button" onClick={onContinue} className={primary}>
          Continue
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------

/**
 * "I had something added to it", as a form rather than a flag: tick what was
 * added, say what and where, and photograph it. A photographed addition is
 * priced in full; without a photo it counts at half (see `additionFactors`).
 */
function AdditionsPanel({
  open,
  onOpen,
  additions,
  onAdditions,
}: {
  open: boolean
  onOpen: (value: boolean) => void
  additions: Partial<Record<AdditionKind, AdditionDraft>>
  onAdditions: (next: Partial<Record<AdditionKind, AdditionDraft>>) => void
}) {
  const copy = accountCopy.sell.declare.additions
  const ticked = ADDITION_KINDS.filter((kind) => additions[kind] !== undefined)

  const toggle = (kind: AdditionKind) => {
    const { [kind]: current, ...rest } = additions
    onAdditions(current === undefined ? { ...additions, [kind]: { note: '' } } : rest)
  }
  const update = (kind: AdditionKind, patch: Partial<AdditionDraft>) =>
    onAdditions({ ...additions, [kind]: { note: '', ...additions[kind], ...patch } })

  return (
    <div
      className={cn(
        'mt-8 max-w-2xl overflow-hidden rounded-xl border-2 transition-colors',
        open ? 'border-brand' : 'border-line hover:border-line-strong',
      )}
    >
      <label className="flex cursor-pointer items-start gap-4 p-5">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-full transition-colors',
            open ? 'bg-brand text-brand-ink' : 'bg-surface text-rust',
          )}
        >
          <Sparkles className="size-5" strokeWidth={1.5} aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold text-ink">
            {accountCopy.sell.declare.customisationsLabel}
          </span>
          <span className="mt-1 block text-xs leading-relaxed text-ink-muted">
            {accountCopy.sell.declare.customisationsNote}
          </span>
        </span>
        <input
          type="checkbox"
          checked={open}
          onChange={(event) => onOpen(event.target.checked)}
          aria-expanded={open}
          className="mt-1 size-5 shrink-0 accent-brand"
        />
      </label>

      {open && (
        <div
          className="enter border-t border-line bg-surface p-5"
          style={{ '--enter-base': '0s' } as React.CSSProperties}
        >
          <fieldset>
            <legend className="text-sm font-semibold text-ink">{copy.pick}</legend>
            <div className="mt-3 grid grid-cols-2 gap-2 tablet:grid-cols-5">
              {ADDITION_KINDS.map((kind) => {
                const Icon = ADDITION_ICONS[kind]
                const on = additions[kind] !== undefined
                return (
                  <button
                    key={kind}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(kind)}
                    className={cn(
                      'relative flex flex-col items-center gap-2 rounded-lg border-2 px-2 py-4 text-center text-xs font-medium transition-[border-color,background-color,transform] active:scale-[0.97]',
                      on
                        ? 'border-brand bg-brand text-brand-ink'
                        : 'border-line bg-surface-raised text-ink hover:border-line-strong',
                    )}
                  >
                    <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                    {copy.kinds[kind].label}
                    {on && (
                      <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-terracotta text-terracotta-ink">
                        <Check className="size-2.5" strokeWidth={3} aria-hidden />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </fieldset>

          {ticked.length > 0 && (
            <ul className="mt-5 space-y-3">
              {ticked.map((kind) => (
                <li key={kind}>
                  <AdditionRow
                    kind={kind}
                    draft={additions[kind] ?? { note: '' }}
                    onChange={(patch) => update(kind, patch)}
                  />
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 text-xs leading-relaxed text-ink-subtle">
            {copy.photoHelp} {copy.reviewNote}
          </p>
        </div>
      )}
    </div>
  )
}

function AdditionRow({
  kind,
  draft,
  onChange,
}: {
  kind: AdditionKind
  draft: AdditionDraft
  onChange: (patch: Partial<AdditionDraft>) => void
}) {
  const copy = accountCopy.sell.declare.additions
  const Icon = ADDITION_ICONS[kind]
  const [reading, setReading] = useState(false)
  const inputId = `addition-${kind}`

  return (
    <div
      className="enter flex gap-4 rounded-lg border border-line bg-surface-raised p-3"
      style={{ '--enter-base': '0s' } as React.CSSProperties}
    >
      {/* The photo: the whole square is the upload. */}
      <label
        className={cn(
          'group relative flex size-24 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-lg text-center text-[0.7rem] font-medium transition-colors',
          draft.photo === undefined
            ? 'border-2 border-dashed border-line-strong text-ink-muted hover:border-ink hover:text-ink'
            : 'bg-surface',
        )}
      >
        {draft.photo !== undefined ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL */}
            <img src={draft.photo} alt="" className="absolute inset-0 size-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-ink/60 py-1 text-background opacity-0 transition-opacity group-hover:opacity-100">
              {copy.photoReplace}
            </span>
          </>
        ) : reading ? (
          <span>…</span>
        ) : (
          <>
            <ImagePlus className="size-5" strokeWidth={1.5} aria-hidden />
            {copy.photo}
          </>
        )}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label={`${copy.photo}: ${copy.kinds[kind].label}`}
          onChange={async (event) => {
            const file = event.target.files?.[0]
            if (file === undefined) return
            setReading(true)
            try {
              onChange({ photo: await fileToDataUrl(file) })
            } finally {
              setReading(false)
            }
          }}
        />
      </label>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Icon className="size-4 text-rust" strokeWidth={1.75} aria-hidden />
          {copy.kinds[kind].label}
          {draft.photo !== undefined && (
            <span className="rounded-full bg-brand px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-brand-ink">
              Photo added
            </span>
          )}
        </p>
        <label htmlFor={inputId} className="mt-2 block text-xs text-ink-muted">
          {copy.noteLabel}
        </label>
        <input
          id={inputId}
          type="text"
          value={draft.note}
          maxLength={120}
          onChange={(event) => onChange({ note: event.target.value })}
          placeholder={copy.kinds[kind].placeholder}
          className="mt-1 h-10 w-full rounded-full border border-line bg-background px-4 text-sm text-ink focus:border-ink focus:outline-none"
        />
        {draft.photo !== undefined && (
          <button
            type="button"
            onClick={() => onChange({ photo: undefined })}
            className="mt-2 text-xs text-ink-muted underline underline-offset-2 hover:text-ink"
          >
            {copy.photoRemove}
          </button>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

function QuoteStep({
  line,
  assessment,
  onBack,
  onContinue,
}: {
  line: OrderLine
  assessment: ResaleAssessment
  onBack: () => void
  onContinue: () => void
}) {
  const blocked = assessment.verification === 'no_match'

  return (
    <section>
      <StepHeading title={accountCopy.sell.quote.heading} lede={accountCopy.sell.quote.rangeNote} />

      {/* 1. Provenance, on its own and before any number. */}
      <div
        className={cn(
          'flex items-start gap-4 rounded-xl p-5',
          blocked ? 'border-2 border-accent bg-surface' : 'bg-surface',
        )}
      >
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-full',
            blocked ? 'bg-accent text-accent-ink' : 'bg-brand text-brand-ink',
          )}
        >
          {blocked ? (
            <AlertTriangle className="size-5" strokeWidth={1.75} aria-hidden />
          ) : (
            <ShieldCheck className="size-5" strokeWidth={1.75} aria-hidden />
          )}
        </span>
        <div>
          <h3 className="font-semibold text-ink">
            {assessment.verification === 'match'
              ? accountCopy.sell.quote.verified
              : assessment.verification === 'uncertain'
                ? accountCopy.sell.quote.uncertain
                : accountCopy.sell.quote.noMatch}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">{assessment.verificationNote}</p>
        </div>
      </div>

      {blocked ? (
        <button type="button" onClick={onBack} className={cn(primary, 'mt-6')}>
          <Camera className="size-4" aria-hidden />
          Add the label photo
        </button>
      ) : (
        <>
          {/* 2. The range: the market, as a picture. */}
          <div className="mt-6 rounded-xl bg-brand p-6 text-brand-ink">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-ink-muted">
              {accountCopy.sell.quote.rangeLabel}
            </p>
            <p className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold tabular-nums leading-none">
              {formatInr(assessment.suggestedInr.low)} – {formatInr(assessment.suggestedInr.high)}
            </p>
            <RangeBar range={assessment.suggestedInr} paid={line.pricePaidInr} tone="brand" />
          </div>

          {/* 3. Condition as a scale, not a word on its own. */}
          <div className="mt-6 grid gap-6 tablet:grid-cols-2">
            <ConditionScale assessment={assessment} />

            {/* Additions, as additions. */}
            {assessment.customisations.length > 0 && (
              <div className="rounded-xl border-2 border-brand p-5">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  <Sparkles className="size-4 text-rust" aria-hidden />
                  {accountCopy.sell.quote.additionsLabel}
                </p>
                <ul className="mt-3 space-y-2">
                  {assessment.customisations.map((factor) => (
                    <li key={factor.label} className="text-sm">
                      <span className="flex justify-between gap-3">
                        <span className="text-ink">{factor.label}</span>
                        <span className="shrink-0 font-semibold tabular-nums text-positive">
                          + {formatInr(factor.effectInr, { paise: 'never' })}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-muted">{factor.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 4. Every deduction next to the thing it deducts for. */}
          <div className="mt-6 rounded-xl border border-line">
            <h3 className="border-b border-line px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              {accountCopy.sell.quote.factorsLabel}
            </h3>
            <ul className="divide-y divide-line">
              <Ledger label="You paid" amount={formatInr(line.pricePaidInr)} />
              {assessment.factors.map((factor, index) => (
                <Ledger
                  key={`${factor.label}-${index}`}
                  label={factor.label}
                  note={factor.reason}
                  amount={`${factor.effectInr >= 0 ? '+ ' : '− '}${formatInr(
                    Math.round(Math.abs(factor.effectInr) / 100) * 100,
                    { paise: 'never' },
                  )}`}
                  positive={factor.effectInr >= 0}
                />
              ))}
              {/* Flaws the factors above have not already priced. */}
              {assessment.flaws
                .filter((flaw) => !assessment.factors.some((f) => f.label === flaw.description))
                .map((flaw, index) => (
                  <Ledger
                    key={`${flaw.description}-${index}`}
                    label={flaw.description}
                    note={`${flaw.location} · ${
                      flaw.declaredBySeller
                        ? accountCopy.sell.quote.declaredByYou
                        : accountCopy.sell.quote.foundByUs
                    }`}
                    amount={`− ${formatInr(flaw.deductionInr)}`}
                  />
                ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={onBack} className={secondary}>
              <ArrowLeft className="size-4" aria-hidden />
              Photos
            </button>
            <button type="button" onClick={onContinue} className={primary}>
              Set your price
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        </>
      )}
    </section>
  )
}

function Ledger({
  label,
  note,
  amount,
  positive = false,
}: {
  label: string
  note?: string
  amount: string
  positive?: boolean
}) {
  return (
    <li className="flex items-start justify-between gap-4 px-5 py-3">
      <span className="min-w-0">
        <span className="block text-sm text-ink">{label}</span>
        {note !== undefined && <span className="block text-xs text-ink-subtle">{note}</span>}
      </span>
      <span
        className={cn(
          'shrink-0 text-sm tabular-nums',
          positive ? 'font-semibold text-positive' : 'text-ink-muted',
        )}
      >
        {amount}
      </span>
    </li>
  )
}

/** Five steps from Pristine to Well loved, ours highlighted. */
function ConditionScale({ assessment }: { assessment: ResaleAssessment }) {
  const ours = CONDITIONS.indexOf(assessment.suggestedCondition)
  const condition = conditionCopy[assessment.suggestedCondition]
  return (
    <div className="rounded-xl border border-line p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
        {accountCopy.sell.quote.conditionLabel}
      </p>
      <p className="mt-2 font-display text-2xl font-extrabold text-ink">{condition.label}</p>
      <p className="text-xs text-ink-muted">{condition.short}</p>
      <ol className="mt-4 flex gap-1" aria-label="Condition scale, best first">
        {CONDITIONS.map((c, i) => (
          <li key={c} className="flex-1">
            <span
              className={cn(
                'block h-2 rounded-full',
                i === ours ? 'bg-accent' : i < ours ? 'bg-line-strong' : 'bg-line',
              )}
            />
            <span className="sr-only">
              {conditionCopy[c].label}
              {i === ours ? ' (this piece)' : ''}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-1 flex justify-between text-[0.65rem] uppercase tracking-[0.08em] text-ink-subtle">
        <span>{conditionCopy.pristine.label}</span>
        <span>{conditionCopy.well_loved.label}</span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-muted">{assessment.conditionNote}</p>
    </div>
  )
}

/**
 * The suggested band on a scale from 0 to what they paid, with an optional
 * marker for the seller's own price.
 */
function RangeBar({
  range,
  paid,
  asking,
  tone,
}: {
  range: ResaleAssessment['suggestedInr']
  paid: number
  asking?: number
  tone: 'brand' | 'natural'
}) {
  const max = Math.max(paid, range.high, asking ?? 0) * 1.05
  const pct = (v: number) => `${Math.min(100, Math.max(0, (v / max) * 100))}%`
  return (
    <div className="mt-6" aria-hidden>
      <div
        className={cn(
          'relative h-3 rounded-full',
          tone === 'brand' ? 'bg-brand-ink/20' : 'bg-line',
        )}
      >
        <span
          className={cn(
            'absolute inset-y-0 rounded-full',
            tone === 'brand' ? 'bg-brand-ink' : 'bg-brand',
          )}
          style={{ left: pct(range.low), width: `calc(${pct(range.high)} - ${pct(range.low)})` }}
        />
        <span
          className="absolute top-1/2 h-5 w-0.5 -translate-y-1/2 bg-terracotta"
          style={{ left: pct(paid) }}
        />
        {asking !== undefined && (
          <span
            className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-accent shadow-overlay"
            style={{ left: pct(asking) }}
          />
        )}
      </div>
      <div
        className={cn(
          'mt-2 flex justify-between text-xs',
          tone === 'brand' ? 'text-brand-ink-muted' : 'text-ink-subtle',
        )}
      >
        <span>₹0</span>
        <span>You paid {formatInr(paid)}</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

export function PriceStep({
  assessment,
  asking,
  onAsking,
  payoutMethod,
  onPayoutMethod,
  busy,
  onBack,
  onSubmit,
}: {
  assessment: ResaleAssessment
  asking: number
  onAsking: (value: number) => void
  payoutMethod: PayoutMethod
  onPayoutMethod: (method: PayoutMethod) => void
  busy: boolean
  onBack: () => void
  onSubmit: () => void
}) {
  const warning = priceWarning(asking, assessment.suggestedInr)
  // Price, less our fee, less the seller's half of shipping (Kanu, Dec 3).
  const { feeInr, shippingInr, payoutInr: payout } = resalePayout(asking)
  // The three confirmations; List stays off until all are ticked.
  const [checked, setChecked] = useState<readonly string[]>([])
  const checks = accountCopy.sell.price.checks
  const confirmed = checks.every((c) => checked.includes(c.id))
  const b = accountCopy.sell.price.breakdown
  const sliderMax = Math.round((assessment.suggestedInr.high * 1.6) / 100)
  const inRange = asking >= assessment.suggestedInr.low && asking <= assessment.suggestedInr.high

  return (
    <section>
      <StepHeading title={accountCopy.sell.price.heading} lede={accountCopy.sell.quote.rangeNote} />

      <div className="rounded-xl border border-line p-6">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            {accountCopy.sell.price.label}
          </span>
          <span className="mt-2 flex items-baseline gap-1">
            <span className="font-display text-4xl font-extrabold text-ink-muted">₹</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              // Rupees in the field, paise in the state.
              value={Math.round(asking / 100)}
              onChange={(event) => {
                const rupees = Number.parseInt(event.target.value, 10)
                onAsking(Number.isFinite(rupees) && rupees >= 0 ? rupees * 100 : 0)
              }}
              className="w-48 border-b-2 border-line bg-transparent font-display text-5xl font-extrabold tabular-nums text-ink focus:border-ink focus:outline-none"
            />
          </span>
        </label>

        <input
          type="range"
          min={0}
          max={sliderMax}
          step={50}
          value={Math.min(sliderMax, Math.round(asking / 100))}
          onChange={(event) => onAsking(Number(event.target.value) * 100)}
          aria-label={accountCopy.sell.price.label}
          className="mt-6 w-full accent-accent"
        />
        <div className="mt-1 flex justify-between text-xs text-ink-subtle">
          <span>₹0</span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5',
              inRange ? 'bg-brand text-brand-ink' : 'bg-surface text-ink-muted',
            )}
          >
            Suggested {formatInr(assessment.suggestedInr.low)} –{' '}
            {formatInr(assessment.suggestedInr.high)}
          </span>
          <span>{formatInr(sliderMax * 100)}</span>
        </div>

        <button
          type="button"
          onClick={() => onAsking(assessment.suggestedInr.mid)}
          className="mt-4 text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          {accountCopy.sell.price.useSuggested}
        </button>

        {/* A flag, never a block. */}
        {warning !== null && (
          <div className="mt-4 flex items-start gap-3 rounded-lg bg-surface p-4">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rust" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-ink">{accountCopy.sell.price.flagTitle}</p>
              <p className="text-xs text-ink-muted">{warning.message}</p>
            </div>
          </div>
        )}
      </div>

      {/* ---- What you receive, line by line */}
      <dl className="mt-4 space-y-2 rounded-xl bg-surface p-6 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">{b.price}</dt>
          <dd className="tabular-nums text-ink">{formatInr(asking)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">{b.fee(RESALE_COMMISSION_PERCENT)}</dt>
          <dd className="tabular-nums text-ink">− {formatInr(feeInr)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">
            {b.shipping}
            <span className="block text-xs text-ink-subtle">
              {b.shippingNote(formatInr(RESALE_SHIPPING_INR))}
            </span>
          </dt>
          <dd className="tabular-nums text-ink">− {formatInr(shippingInr)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <dt className="font-semibold text-ink">{b.receive}</dt>
          <dd className="font-display text-3xl font-extrabold tabular-nums text-positive">
            {formatInr(payout)}
          </dd>
        </div>
      </dl>

      {/* ---- How to be paid */}
      <fieldset className="mt-8">
        <legend className="text-lg font-semibold text-ink">
          {accountCopy.sell.price.payoutHeading}
        </legend>
        <div className="mt-3 grid gap-3 tablet:grid-cols-3">
          {accountCopy.sell.price.payoutOptions.map((option) => (
            <label
              key={option.id}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2',
                payoutMethod === option.id
                  ? 'border-ink bg-surface'
                  : 'border-line hover:border-line-strong',
              )}
            >
              <input
                type="radio"
                name="payout"
                value={option.id}
                checked={payoutMethod === option.id}
                onChange={() => onPayoutMethod(option.id)}
                className="mt-0.5 accent-[hsl(var(--ink))]"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">{option.label}</span>
                <span className="mt-0.5 block text-xs text-ink-muted">
                  {option.note(RESALE_PAYOUT_DAYS)}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* ---- The seller's confirmations (Kanu, Dec 3): all three, or no listing */}
      <fieldset className="mt-8 rounded-xl border border-line p-5">
        <legend className="px-1 text-lg font-semibold text-ink">
          {accountCopy.sell.price.checksHeading}
        </legend>
        <ul className="mt-2 space-y-3">
          {checks.map((check) => (
            <li key={check.id}>
              <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={checked.includes(check.id)}
                  onChange={(event) =>
                    setChecked((current) =>
                      event.target.checked
                        ? [...current, check.id]
                        : current.filter((id) => id !== check.id),
                    )
                  }
                  className="mt-0.5 size-4 shrink-0 accent-[hsl(var(--ink))]"
                />
                {check.label}
              </label>
            </li>
          ))}
        </ul>
        <SellerTerms className="mt-5" />
      </fieldset>

      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={onBack} className={secondary}>
          <ArrowLeft className="size-4" aria-hidden />
          The quote
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={busy || asking <= 0 || !confirmed}
          aria-describedby={confirmed ? undefined : 'sell-checks-missing'}
          className={primary}
        >
          {busy ? 'Listing…' : accountCopy.sell.price.submit}
        </button>
      </div>
      {!confirmed && (
        <p id="sell-checks-missing" className="mt-3 text-xs font-semibold text-rust">
          {accountCopy.sell.price.checksMissing}
        </p>
      )}
      <p className="mt-3 max-w-md text-xs text-ink-subtle">{accountCopy.sell.price.submitNote}</p>
    </section>
  )
}

// ---------------------------------------------------------------------------

/**
 * What a buyer will see, building up as the seller goes. Sticky on desktop;
 * a compact strip above the steps on a phone (it comes first in the DOM only
 * visually, via order).
 */
function ListingPreview({
  line,
  cover,
  photoCount,
  assessment,
  asking,
}: {
  line: OrderLine
  cover: string | undefined
  photoCount: number
  assessment: ResaleAssessment | null
  asking: number | null
}) {
  const detail =
    line.selection !== null
      ? `${line.selection.colorName} · ${line.selection.sizeLabel}`
      : `${line.product.color.name} · ${line.size.label}`
  const price =
    asking !== null
      ? formatInr(asking)
      : assessment !== null
        ? `${formatInr(assessment.suggestedInr.low)} – ${formatInr(assessment.suggestedInr.high)}`
        : null

  return (
    <aside
      aria-label="Your listing, as buyers will see it"
      className="order-first desktop:order-none"
    >
      <div className="desktop:sticky desktop:top-28">
        <p className="mb-3 hidden text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted desktop:block">
          Your listing preview
        </p>
        <div className="flex gap-4 rounded-xl border border-line bg-surface-raised p-3 desktop:block desktop:p-0 desktop:pb-5">
          <div className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-lg bg-surface desktop:aspect-[5/4] desktop:w-full desktop:rounded-b-none desktop:rounded-t-xl">
            {cover !== undefined ? (
              // eslint-disable-next-line @next/next/no-img-element -- seller's photo, a data URL
              <img src={cover} alt="" className="size-full object-cover" />
            ) : (
              <Image
                src={line.product.primaryImage.url}
                alt=""
                fill
                sizes="(min-width: 1024px) 22rem, 6rem"
                quality={PHOTO_QUALITY}
                className="object-cover"
              />
            )}
            <span className="absolute left-2 top-2 rounded-full bg-brand px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-brand-ink">
              Pre-loved
            </span>
            {cover === undefined && (
              <span className="absolute inset-x-2 bottom-2 hidden rounded-md bg-background/90 px-2 py-1 text-center text-xs text-ink-muted desktop:block">
                Your photos will appear here
              </span>
            )}
            {photoCount > 1 && (
              <span className="absolute bottom-2 right-2 rounded-full bg-background/90 px-2 py-0.5 text-xs text-ink">
                {photoCount} photos
              </span>
            )}
          </div>

          <div className="min-w-0 desktop:px-5 desktop:pt-4">
            <p className="truncate font-semibold text-ink">{line.product.title}</p>
            <p className="text-sm text-ink-muted">
              {detail}
              {assessment !== null && ` · ${conditionCopy[assessment.suggestedCondition].label}`}
            </p>
            <p className="mt-2 font-display text-xl font-extrabold tabular-nums text-ink">
              {price ?? (
                <span className="text-sm font-normal text-ink-subtle">Price after the quote</span>
              )}
            </p>
            <p className="mt-1 text-xs text-ink-subtle">You paid {formatInr(line.pricePaidInr)}</p>
          </div>
        </div>
        <p className="mt-3 hidden text-xs leading-relaxed text-ink-subtle desktop:block">
          {accountCopy.sell.disclosure}
        </p>
      </div>
    </aside>
  )
}

// ---------------------------------------------------------------------------

function Done({
  reference,
  line,
  cover,
  asking,
}: {
  reference: string
  line: OrderLine
  cover: string | undefined
  asking: number
}) {
  return (
    <div className="overflow-hidden rounded-2xl bg-brand text-brand-ink tablet:grid tablet:grid-cols-[18rem_1fr]">
      <div className="relative aspect-[4/3] bg-brand-forest tablet:aspect-auto">
        {cover !== undefined ? (
          // eslint-disable-next-line @next/next/no-img-element -- seller's photo, a data URL
          <img
            src={cover}
            alt={`${line.product.title}, your photo`}
            className="size-full object-cover"
          />
        ) : (
          <Image
            src={line.product.primaryImage.url}
            alt={line.product.title}
            fill
            sizes="18rem"
            className="object-cover"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink">
          Live · {formatInr(asking)}
        </span>
      </div>
      <div className="p-8 desktop:p-10">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-ink text-brand">
          <Check className="size-6" strokeWidth={2.5} aria-hidden />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink-muted">
          {accountCopy.sell.done.eyebrow}
        </p>
        <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-tight">
          {accountCopy.sell.done.title}
        </h2>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-brand-ink-muted">
          {accountCopy.sell.done.body}
        </p>
        <p className="mt-4 text-xs text-brand-ink-muted">
          {accountCopy.sell.done.reference}{' '}
          <span className="font-semibold tabular-nums text-brand-ink">{reference}</span>
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/pre-loved#your-listings"
            className="inline-flex h-12 items-center rounded-full bg-terracotta px-8 text-sm font-semibold uppercase tracking-[0.12em] text-terracotta-ink transition-colors hover:bg-rust"
          >
            {accountCopy.sell.done.viewAction}
          </Link>
          <Link
            href="/account/purchases"
            className="inline-flex h-12 items-center rounded-full border-2 border-brand-ink px-6 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-ink hover:text-brand"
          >
            {accountCopy.sell.done.backAction}
          </Link>
        </div>
      </div>
    </div>
  )
}

/**
 * Seller terms and buyer protection, folded. Also shown at the top of the
 * sell page (`SellingRules`), so they are seen before the photos, not only at
 * the end.
 */
export function SellerTerms({ className }: { className?: string }) {
  const rules = accountCopy.sell.rules
  return (
    <details className={cn('group/terms', className)}>
      <summary className="flex cursor-pointer list-none items-center gap-1 text-xs font-semibold text-ink underline underline-offset-2 [&::-webkit-details-marker]:hidden">
        {rules.termsSummary}
        <ChevronDown
          className="size-3.5 transition-transform group-open/terms:rotate-180"
          aria-hidden
        />
      </summary>
      <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-muted">
        {rules.terms.map((term) => (
          <li key={term}>{term}</li>
        ))}
      </ul>
    </details>
  )
}

/**
 * "How selling works", as a gate (user, Dec 10): four short rules, each with a
 * checkbox the seller ticks, before the photo step unlocks. Open until then, so
 * it cannot be missed; once all four are ticked it folds to one line that can
 * be opened again. Unticking one locks the photos again.
 */
export function SellingRules({ onAgreedChange }: { onAgreedChange?: (agreed: boolean) => void }) {
  const rules = accountCopy.sell.rules
  const items = rules.items(RESALE_COMMISSION_PERCENT, RESALE_PAYOUT_DAYS)
  const [ticked, setTicked] = useState<readonly string[]>([])
  const [open, setOpen] = useState(true)
  const agreed = ticked.length === items.length

  function toggle(item: string) {
    const next = ticked.includes(item) ? ticked.filter((x) => x !== item) : [...ticked, item]
    setTicked(next)
    const nowAgreed = next.length === items.length
    if (nowAgreed) setOpen(false)
    if (nowAgreed !== agreed) onAgreedChange?.(nowAgreed)
  }

  return (
    <section
      aria-label={rules.heading}
      className={cn(
        'rounded-xl border p-5',
        agreed ? 'border-line bg-background' : 'border-line-strong bg-surface',
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="selling-rules"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 text-left text-sm font-semibold text-ink"
      >
        {agreed ? (
          <Check className="size-4 shrink-0 text-positive" strokeWidth={2.5} aria-hidden />
        ) : (
          <Info className="size-4 shrink-0 text-ink-muted" aria-hidden />
        )}
        {agreed ? rules.agreed : rules.heading}
        <span className="ml-auto flex items-center gap-2 text-xs font-medium text-ink-muted">
          <span aria-live="polite">
            {agreed ? '' : rules.gateProgress(ticked.length, items.length)}
          </span>
          <ChevronDown
            className={cn('size-4 transition-transform', open && 'rotate-180')}
            aria-hidden
          />
        </span>
      </button>

      <div id="selling-rules" hidden={!open}>
        <p className="mt-2 text-sm text-ink-muted">{rules.gateLede}</p>
        <ul className="mt-4 grid gap-2 tablet:grid-cols-2">
          {items.map((item) => (
            <li key={item}>
              <label
                className={cn(
                  'flex h-full cursor-pointer gap-3 rounded-lg border bg-background p-3 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2',
                  ticked.includes(item)
                    ? 'border-positive text-ink'
                    : 'border-line text-ink-muted hover:border-ink',
                )}
              >
                <input
                  type="checkbox"
                  checked={ticked.includes(item)}
                  onChange={() => toggle(item)}
                  className="mt-0.5 size-4 shrink-0 accent-[hsl(var(--positive))]"
                />
                {item}
              </label>
            </li>
          ))}
        </ul>
        <SellerTerms className="mt-4" />
      </div>
    </section>
  )
}
