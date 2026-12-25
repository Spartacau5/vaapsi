/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    /*
     * Placeholder photography only. `picsum.photos` is here so the fixtures
     * render at real dimensions during design review.
     *
     * REMOVE THIS before launch and replace with the real image host. A
     * production storefront should not be able to load images from an arbitrary
     * third party — see PRD open question #10 on who supplies photography.
     */
    remotePatterns: [{ protocol: 'https', hostname: 'picsum.photos' }],
    /*
     * WebP only. AVIF is ~25% smaller but encoding it cold took 3–5 s per
     * image (vs 0.5–1 s for WebP), which every first visitor after a deploy
     * waits through, one image at a time.
     */
    formats: ['image/webp'],
    /*
     * Fewer widths than the defaults (16, up to 3840 px). No source here is
     * wider than 1670 px, so the big sizes only re-encoded the same pixels,
     * and every extra width is another cold encode for a first visitor.
     * Fewer widths, more cache hits.
     */
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [96, 128, 256, 384],
  },

  /**
   * Indexing is opt-in, and it is driven by one flag in three places:
   * robots.txt, the document meta tag, and this header.
   *
   * The header lives here rather than in `vercel.json` on purpose. A hardcoded
   * `X-Robots-Tag: noindex` in the platform config is a landmine — it is
   * invisible from the application, it survives every code change, and somebody
   * has to remember to delete it on launch day. Reading the same environment
   * variable the other two read means there is exactly one thing to set.
   */
  /**
   * Old addresses kept working. "/sell" opens Your purchases on "Ready to
   * sell": the same cards, only the pieces that can be sold.
   */
  async redirects() {
    return [
      { source: '/sell', destination: '/account/purchases?view=sell', permanent: false },
      { source: '/orders', destination: '/account/purchases', permanent: false },
      // Details, addresses and payment are sections of /account now, not pages.
      { source: '/account/details', destination: '/account#details', permanent: false },
      { source: '/account/addresses', destination: '/account#addresses', permanent: false },
      { source: '/account/payment', destination: '/account#payment', permanent: false },
      // Nav consolidation (Dec 2026): pages that became sections elsewhere.
      // (The five ways and Sensibility have their own pages again, Dec 9.)
      { source: '/careers', destination: '/story#work-with-us', permanent: false },
      { source: '/press', destination: '/story#work-with-us', permanent: false },
      { source: '/condition', destination: '/pre-loved#condition', permanent: false },
      { source: '/authentication', destination: '/pre-loved#authentication', permanent: false },
      { source: '/support', destination: '/help', permanent: false },
      { source: '/grievance', destination: '/help#grievance', permanent: false },
      { source: '/shipping', destination: '/delivery-returns#delivery', permanent: false },
      { source: '/returns', destination: '/delivery-returns#returns', permanent: false },
      { source: '/cookies', destination: '/privacy#cookies', permanent: false },
      { source: '/wishlist', destination: '/favourites', permanent: false },
    ]
  },

  async headers() {
    if (process.env.NEXT_PUBLIC_INDEXABLE === '1') return []
    return [
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
}

export default nextConfig
