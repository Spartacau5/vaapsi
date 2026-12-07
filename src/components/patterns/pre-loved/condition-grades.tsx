import { Reveal } from '@/components/patterns/reveal'
import { conditionCopy } from '@/content/product'
import { CONDITIONS } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * The five condition grades, as cards from best to most worn. On the
 * pre-loved page (#condition); it used to be its own page, /condition.
 */
export function ConditionGrades() {
  return (
    <ol className="grid gap-4 tablet:grid-cols-2">
      {CONDITIONS.map((condition, i) => {
        const copy = conditionCopy[condition]
        return (
          <li key={condition}>
            <Reveal delay={i * 0.05} className="h-full">
              <div className="flex h-full flex-col rounded-xl border border-line bg-surface-raised p-6">
                <div className="flex items-center gap-1" aria-hidden>
                  {CONDITIONS.map((c, j) => (
                    <span
                      key={c}
                      className={cn(
                        'h-1.5 flex-1 rounded-full',
                        j <= CONDITIONS.length - 1 - i ? 'bg-brand' : 'bg-line',
                      )}
                    />
                  ))}
                </div>
                <p className="mt-5 font-display text-2xl font-extrabold uppercase text-ink">
                  {copy.label}
                </p>
                <p className="text-sm font-semibold text-rust">{copy.short}</p>
                <p className="mt-3 leading-relaxed text-ink-muted">{copy.definition}</p>
              </div>
            </Reveal>
          </li>
        )
      })}
    </ol>
  )
}
