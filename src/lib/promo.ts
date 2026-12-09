/**
 * Promo codes at checkout.
 *
 * ⚠️ PLACEHOLDER. The UI is built (user, Dec 9); the rules (which codes, how
 * much, what they stack with, limits per customer) are for the backend team to
 * define and check server-side. This stub knows one demo code so the applied
 * state can be seen; replace `checkPromo` with a call to the promo endpoint.
 */
export type PromoResult =
  { ok: true; code: string; label: string; percentOff: number } | { ok: false; message: string }

const DEMO: Record<string, { label: string; percentOff: number }> = {
  VAAPSI10: { label: '10% off new pieces', percentOff: 10 },
}

export async function checkPromo(raw: string): Promise<PromoResult> {
  const code = raw.trim().toUpperCase()
  if (code === '') return { ok: false, message: 'Enter a code first.' }
  const found = DEMO[code]
  return found !== undefined
    ? { ok: true, code, ...found }
    : { ok: false, message: 'That code is not valid, or has expired.' }
}
