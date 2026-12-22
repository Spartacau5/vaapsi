import { LOGO_PATHS } from '@/components/patterns/logo-paths'
import { hero } from '@/content/brand'

/**
 * The opening splash: the wordmark draws itself in Forest on Natural, fills,
 * then the Natural lifts away to the page.
 *
 * - **Pure CSS.** It plays from first paint, before any JavaScript has loaded,
 *   so it covers hydration rather than delaying it. Keyframes are in
 *   globals.css (`splash-*`).
 * - **Once per session, and only on the home page.** `SPLASH_SCRIPT` runs in
 *   <head> before paint: if this tab has seen it, the visitor prefers reduced
 *   motion, or the visit starts anywhere but `/`, it sets `data-splash="seen"`
 *   on <html> and the overlay is never displayed. Someone opening a shared
 *   product link should see the product, not two seconds of logo; and having
 *   started elsewhere, they are not shown it later in the visit either.
 * - **Never blocks.** It ignores pointer events and is hidden from assistive
 *   tech; a click during the animation lands on the page beneath.
 */
export function Splash() {
  const art = LOGO_PATHS.word
  return (
    <div aria-hidden className="splash">
      <div className="splash-mark">
        <svg viewBox={art.viewBox} className="splash-logo" focusable="false">
          <path d={art.d} pathLength={1} fillRule="evenodd" />
        </svg>
        {/* The tagline belongs under the name, here (branding team, Dec 9),
            not on the hero beside the headline. */}
        <p className="splash-tagline">{hero.tagline}</p>
      </div>
    </div>
  )
}

/** Runs before paint. Kept tiny and dependency-free on purpose. */
export const SPLASH_SCRIPT = `(function(){try{var d=document.documentElement,k='vaapsi.splash';if(location.pathname!=='/'){sessionStorage.setItem(k,'1')}if(sessionStorage.getItem(k)||matchMedia('(prefers-reduced-motion: reduce)').matches){d.setAttribute('data-splash','seen')}else{sessionStorage.setItem(k,'1')}}catch(e){document.documentElement.setAttribute('data-splash','seen')}})()`
