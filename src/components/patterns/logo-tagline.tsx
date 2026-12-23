import { hero } from '@/content/brand'

/**
 * "Sense in style", small, under the wordmark: "Sense" to the left of the p's
 * tail and "in style" to its right, so the tail runs between (user, Dec 10).
 * Desktop only: phones and tablets show the wordmark alone (user, Dec 22).
 *
 * Positions are percentages of the wordmark, whose p stem spans about 59–62.5% of
 * its width and drops below the baseline at 76% of its height. Decorative: the
 * link around it already says "Vaapsi home".
 */
export function LogoTagline() {
  const [sense, ...rest] = hero.tagline.split(' ')
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden select-none whitespace-nowrap text-[0.625rem] font-semibold uppercase leading-none tracking-[0.06em] desktop:block"
    >
      <span className="absolute right-[44%] top-[86%]">{sense}</span>
      <span className="absolute left-[65%] top-[86%]">{rest.join(' ')}</span>
    </span>
  )
}
