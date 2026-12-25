# Brand redesign (December 2026)

The storefront now opens as a **brand landing that leads into the shop**, rather
than as a shop home page. It merges the brand team's style guide and Canva draft
("with Abhishake, 23 Nov") with the existing build. This page is the map for
anyone picking it up.

All copy lives in `src/content/brand.ts`. Anything marked `placeholder: true` is
ours, not the brand team's, and is waiting for final copy.

## The one navigation rule

> **Green (story) scrolls; natural (doing something) opens a page.**

| Element                                                                | Behaviour                                              |
| ---------------------------------------------------------------------- | ------------------------------------------------------ |
| Ring icons in the hero                                                 | Scroll to that pillar's green section on the home page |
| "Never in a hurry" tiles (Men / Women / New arrivals)                  | Scroll to the matching product rail                    |
| Every action button (Shop, Upload, Buy, Sell, Recycle please, See all) | Opens a page                                           |
| Story bands (Sensibility, Story)                                       | Arrow button, opens a page                             |
| Header nav                                                             | Always opens a page, so it behaves the same everywhere |

The Canva "+" buttons became arrows, because a "+" reads as "expand here".

## Site map

```
/                      Brand landing (ring hero + campaign sections + rails)
/shop, /shop/[cat]     Shop (unchanged)
/read-the-label        Pillar page
/think-first           Pillar page
/refurbish             Pillar page
  /refurbish/upload    Flow: pick a purchase, 3–4 photos, +100 points
/pre-loved             Its own flow, not a shop filter (existing page)
/sell                  Redirect to /account/purchases?view=sell ("Ready to sell")
/recycle               Pillar page
  /recycle/request     Flow: what's in the bag, points (cap 30), pickup address
/sensibility, /story   Story pages (placeholder copy)
/account               Now shows a Vaapsi Points card
/search                Search box; submits to /shop?q=
/wishlist              Saved pieces (on this device)
/orders                Redirect to /account/purchases
/support, /shipping, /returns, /size-guide, /condition,
/authentication, /careers, /press,
/terms, /privacy, /cookies, /grievance
                       Info pages: one route (app/[slug]), copy in
                       content/info-pages.ts. All placeholder; [brackets] =
                       unconfirmed values. Legal pages must be replaced.
Anything else          Branded 404 (green, large "aa" mark)
```

Header: **Shop** (New arrivals, Women, Men, Accessories) · **The Vaapsi way**
(Read the label, Think first, Refurbish, Pre-loved, Recycle, Sensibility) ·
**Story**. On the home page the header stays hidden until the hero has scrolled
away; the hero has its own bar, so the logo never appears twice.

## Home page order

1. Ring hero: she points at the pillar you hover; it auto-advances every 4s
2. NEW rail
3. Know your denim well (`#read-the-label`)
4. WOMEN rail (unisex pieces appear in both rails)
5. Never in a hurry (`#think-first`), with tiles
6. MEN rail
7. A little creativity (`#refurbish`)
8. Sensibility in action (band)
9. Buy and sell among peeps (`#pre-loved`), with Buy / Sell tiles
10. The Vaapsi story (band)
11. Gift your clothes (`#recycle`)
12. Stay in touch (newsletter; no backend yet)

## The ring hero

`src/components/patterns/brand/ring-hero.tsx` and `ring-hero.module.css`.

- Five cutouts of the model (`public/brand/hero/cut-*.webp`) on a backdrop with
  her removed, so poses crossfade without ghosting.
- The ring is drawn **behind** her and the icons **in front**: the ring passes
  behind her legs, which gives the 3D hoop.
- The ellipse is fitted through the five icon stations (art units 1670 × 941):
  centre (741, 455), radii 463 × 411, tilt −2.5°. **If a pose is reshot, refit
  it** and update `station` in `content/brand.ts` and `RING` in the component.
- Pause rules: no auto-advance under reduced motion, while hovered or focused,
  or while the hero is off screen.

## Theme

- Default preset is `vaapsi` (colours) + `brand` (Poppins). Tokens are in
  `src/styles/tokens.css`, under "1b. BRAND SPACE" and `[data-theme='vaapsi']`.
- Tailwind: `bg-brand`, `text-brand-ink`, `bg-natural`, `bg-terracotta`,
  `text-rust`.
- Terracotta on natural fails AA for small text, so small text uses Rust
  (the theme accent). Terracotta is kept for large and bold labels and icon discs.
- The logo is an inline SVG traced from the brand guide (`patterns/logo.tsx`)
  and takes `currentColor`.

## Trial catalogue

The eight trial pieces from the brand team's zip replace the old new-stock
fixtures (`src/lib/data/fixtures/trial-catalogue.ts`). Each keeps the old
product's id, so orders, passports and tests still resolve. Images are in
`public/products/<slug>/1-primary.jpg`.

## Points (mock)

The rules are in `POINTS` in `content/brand.ts`; no component hard-codes a number.

| Action           | Points                                                                                           | When credited                 |
| ---------------- | ------------------------------------------------------------------------------------------------ | ----------------------------- |
| Refurbish upload | 100                                                                                              | Instantly                     |
| Recycle pickup   | Per item by type, +2 per Vaapsi piece with zips and buttons removed; **capped at 30 per pickup** | Pending until the bag arrives |
| Redeem           | In blocks of 50                                                                                  | Not built                     |

The ledger is `src/lib/store/points.ts` (localStorage). **Backend needed:** a
points ledger on the account, and endpoints for refurbish submissions (with
photo upload) and recycle pickups. They map one to one onto
`usePointsStore().add`.

## Pre-loved: buy and sell among peeps

/pre-loved has a green intro with **Buy** (scrolls to the stock on the page)
and **Sell** (`/sell`, which opens Your purchases on "Ready to sell").

The sell journey:

1. **Your purchases.** One card design, two views. "All purchases" has every
   order and action; "Ready to sell" has only delivered pieces not already
   being sold, with only Sell on the card.
2. **Show us the piece** (`/account/sell/[lineId]`). The label and front
   photos are required; back, wear and additions are optional. Photos are real
   uploads: phones open the camera. They are shrunk to about 800px JPEG and kept
   on the device. "Use a sample photo" remains as a stand-in for demos.
3. **Anything we should know.** Declared flaws and customisations.
4. **What it is worth.** A suggested price range, from a mock assessment.
5. **Your price → List it on Pre-loved.** It goes live straight away.
6. It shows under **Your listings** on /pre-loved, with your photo as the
   cover, condition, price, days until the 30-day check-in, and a
   **Take it down** button. The purchase line shows "Live on Pre-loved for
   ₹X". Relisting the same purchase replaces the old listing.

**Backend needed:** photo upload to storage, and `createResaleRequest`
returning a live listing that the pre-loved grid reads like any other
product. On-device state today: `src/lib/store/listings.ts`.

## Unsold pre-loved listings

The default, agreed for now: **the seller holds the item** until it sells.

- At 30 days unsold, the listing pauses and the seller is asked to relist (they
  can lower the price), donate or recycle it.
- If they don't respond within 14 days, the listing ends. Nothing is shipped
  anywhere without the seller's say.

## Campaign sections (full-bleed)

- Every pillar section and both story bands use one frame
  (`patterns/brand/full-bleed-frame.tsx`):
  - **Desktop:** the photo fills the section edge to edge, about 46vw tall,
    with the model right of centre and the copy on the photo's own wall.
  - **Phone/tablet:** the photo stacks above the copy, cropped around each
    section's `focus` point.
- The frames are composed images in `public/brand/sections/wide/`, built by
  `scripts/compose-sections.py` (Pillow). Each photo is placed right of
  centre on a 2400 × 1100 canvas, with its own wall colour carried under the
  copy instead of a wash.
  - To change a frame or drop in the January shoot: replace the source and
    re-run the script.
  - Pillar pages still use the original `image`.
- **Sensibility in action** now uses the brand guide's hopscotch frame.
  **The Vaapsi story** uses the guide's full denim "aa" on cream. Both were
  taken from the guide PDF and saved in `scripts/section-sources/`.

## Make it your own (additions)

- **Product page:** each option is a card with a square visual on the left.
  - Sashiko, patch and embroidery use photos from `public/customise/`.
  - Initials and the brass charm have drawn tiles until photos exist.
  - The maker stays generic: "Our studio" or "Partner workshop" /
    "Partner embroiderers".
- **Saved per piece:** choices live beside the cart
  (`lib/store/customisations.ts`), so they reach checkout. Removing a piece
  from the bag hides its additions; placing the order clears them.
- **Checkout:**
  - Each piece lists its additions; an "Additions" row joins the total.
    The delivery-tier discount applies to garments, not hand work.
  - "How your piece gets made" draws the route: picked at Vaapsi → each
    maker → back to Vaapsi → to you, with work and transit days.
  - Making time (`makingDaysFor`): one pass per maker, makers in sequence,
    and a partner adds the trip there and back. It pushes the standard
    delivery date out; the wait-longer tiers absorb it.
- Partners, transit days, prices and lead times are placeholders
  (`content/customise.ts`).

## Selling back: declaring additions

- "I had something added to it" opens a checklist: embroidery, patches,
  charms, added fabric, something else.
- Each ticked item gets a "what and where" note and a photo slot.
- Pricing (`additionFactors` in `lib/data/resale.ts`):
  - itemised, as a share of the price paid;
  - a photographed addition counts in full, an unphotographed one at half;
  - all additions together are capped at 25% of the price paid.
    The shares are placeholders.
- Addition photos join the listing photos.
- **For the backend:** the assessment receives
  `additions: { kind, note, photographed }[]`. A real service should take
  the images themselves and judge the work, replacing the flat shares.

## Polish layer

- **Buttons:** one family in `globals.css`: `btn-primary` (Rust pill),
  `btn-secondary` (outlined pill), sizes `btn-sm` / `btn-block`. Shop, product,
  cart, checkout, filters and the error pages all use it. Size and option
  choices are pills too.
- **Splash:** the wordmark draws itself, fills, and the green lifts away
  (about 2s). Pure CSS, so it plays before JavaScript loads. Shown once per
  browser tab (sessionStorage), never under reduced motion. Code:
  `patterns/brand/splash.tsx`; keyframes in `globals.css`.
- **Motion:**
  - The hero copy rises in line by line, and the ring icons pop in after it.
    On a first visit this waits for the splash to lift.
  - Brand sections, story bands, rails and the newsletter fade up on scroll
    (`Reveal`, framer-motion).
  - Pages fade on route change (`app/template.tsx`).
  - Product photos blur-to-sharp as they load (`primitives/fade-image.tsx`).
  - Cards zoom slightly on hover; buttons nudge when pressed.
  - Reduced motion turns all of this off: everything renders settled.
- **Icons:**
  - `app/icon.svg` is the "aa" mark on green.
  - `app/apple-icon.png`, `app/opengraph-image.png` and `twitter-image.png`
    are the link previews.
  - Regenerate them if the tagline or the colours change.
- **Hero on phone/tablet:** sized to its content, with no empty band under
  the Shop button.

## Open items

- **Icons:** the "Think now" bag icon looks like a shopping bag. To swap later
  (`patterns/brand/pillar-icon.tsx`).
- **Delayed delivery:** checkout already offers 30 days / 10% and
  40 days / 15%. The brand copy only mentions 10%; confirm the 15% tier.
- **Pre-loved fixtures** still list other brands' pieces. Confirm whether
  pre-loved is Vaapsi-only.
- **Trial products:** the zip has denim only; the sweatshirt from the style
  guide is not in the trial.
- **Logo:** confirm the minimum size on mobile (currently 36px tall in the hero).
- **Newsletter:** wire it to the mailing list provider.
- **Wishlist:** a simple device-only page exists; sync it to the account
  once auth exists.
- **Additions:** real photos for initials and the brass charm; confirm
  partners, transit days, prices and lead times; decide whether
  customisations travel with the cart line in the order API.
- **Info pages:** every value in [square brackets] in
  `content/info-pages.ts` (emails, phone, return window, grievance officer),
  and real legal text.
- **All `placeholder: true` copy** in `content/brand.ts`.
