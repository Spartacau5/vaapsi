import { Logo } from '@/components/patterns/logo'
import { states } from '@/content/states'

/**
 * Route-level loading state: the "aa" mark, breathing.
 *
 * Deliberately quiet: a full-page skeleton at route level guesses at a layout it
 * does not know. Segments that know their layout (the product grid) ship their
 * own skeletons. The pulse is CSS, so reduced motion stills it via globals.css.
 */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] items-center justify-center">
      <Logo variant="mark" decorative className="!h-8 animate-pulse text-brand" />
      <span className="sr-only">{states.loading.announce}</span>
    </div>
  )
}
