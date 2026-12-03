/**
 * Re-mounts on every navigation, so each page arrives with a short fade
 * (`page-in` in globals.css). Opacity only: a transform here would become the
 * containing block for any fixed-position child mid-animation.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>
}
